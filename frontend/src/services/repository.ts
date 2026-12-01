import { OFFLINE_CONTENTS } from "../data/contentSeed";
import {
  AnalyticsSummary,
  LadderStep,
  LangCode,
  ReadingContent,
  SessionSubmission,
  TodayLadder,
  UserPreferences,
} from "../types/ladder";

const STORAGE_KEY = "odak_merdiveni_state_v1";
const PREFS_KEY = "odak_merdiveni_prefs_v1";
const TOKEN_KEY = "odak_merdiveni_jwt";
const DEVICE_KEY = "odak_merdiveni_device_id";

interface LocalState {
  doneByDate: Record<string, number[]>;
  streakCount: number;
  streakFreezeLeft: number;
  lastActiveDate: string | null;
  wpms: number[];
  sessions: Array<SessionSubmission & { created_at: string; wpm: number | null }>;
}

function detectInitialLang(): LangCode {
  if (typeof navigator !== "undefined" && navigator.language) {
    return navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en";
  }
  return "tr";
}

function getDefaultPrefs(): UserPreferences {
  return {
    theme: "obsidian",
    lang: detectInitialLang(),
    reduced_motion: false,
    ambient_sound: "silent",
    ambient_volume: 0.35,
    font_scale: "normal",
    preview_mode: false,
  };
}

/** Local calendar date YYYY-MM-DD (avoids UTC midnight drift in UTC+3 Turkey). */
export function todayLocalISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Calendar day difference between two YYYY-MM-DD local dates. */
function diffCalendarDays(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86_400_000);
}

/** Minimum realistic reading duration (at ~380 WPM ceiling) to prevent accidental 1s skips. */
export function minReadingSeconds(wordCount: number): number {
  return Math.max(3, Math.ceil((wordCount / 380) * 60));
}

function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

function readLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalState>;
      return {
        doneByDate: parsed.doneByDate ?? {},
        streakCount: parsed.streakCount ?? 0,
        streakFreezeLeft: parsed.streakFreezeLeft ?? 1,
        lastActiveDate: parsed.lastActiveDate ?? null,
        wpms: parsed.wpms ?? [],
        sessions: parsed.sessions ?? [],
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    doneByDate: {},
    streakCount: 0,
    streakFreezeLeft: 1,
    lastActiveDate: null,
    wpms: [],
    sessions: [],
  };
}

function writeLocalState(state: LocalState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadPreferences(): UserPreferences {
  const defaults = getDefaultPrefs();
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return { ...defaults, ...(JSON.parse(raw) as Partial<UserPreferences>) };
  } catch {
    // ignore corrupted storage
  }
  return defaults;
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

function buildRecentDaysStrip(doneByDate: Record<string, number[]>): Array<{
  date: string;
  label: string;
  done_count: number;
}> {
  const out: Array<{ date: string; label: string; done_count: number }> = [];
  const now = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const iso = todayLocalISO(d);
    const label = iso.slice(8, 10);
    out.push({
      date: iso,
      label,
      done_count: (doneByDate[iso] ?? []).length,
    });
  }
  return out;
}

function computeLocalAnalytics(days = 7): AnalyticsSummary {
  const state = readLocalState();
  const cutoff = Date.now() - days * 86_400_000;
  const recent = state.sessions.filter((s) => new Date(s.created_at).getTime() >= cutoff);
  const totalSec = recent.reduce((sum, s) => sum + s.duration_sec, 0);
  const wpms = recent.map((s) => s.wpm).filter((v): v is number => typeof v === "number");
  const recalls = recent
    .map((s) => s.recall_correct)
    .filter((v): v is boolean => typeof v === "boolean");

  const recallPct =
    recalls.length > 0
      ? Math.round((recalls.filter(Boolean).length / recalls.length) * 1000) / 10
      : null;

  const level = recalls.length >= 4 && recallPct !== null && recallPct >= 85 ? 2 : 1;

  return {
    days_analyzed: days,
    total_sessions: recent.length,
    total_focus_minutes: Math.round((totalSec / 60) * 10) / 10,
    avg_wpm: wpms.length > 0 ? Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length) : null,
    recall_accuracy_pct: recallPct,
    streak_count: state.streakCount,
    current_level: level,
    recent_days: buildRecentDaysStrip(state.doneByDate),
  };
}

function pickContentForLevel(
  contents: ReadingContent[],
  stepLevel: number,
  userTier: number
): ReadingContent {
  const eligible = contents
    .filter((c) => c.step_level === stepLevel && (c.difficulty_tier ?? 1) <= userTier)
    .sort((a, b) => (b.difficulty_tier ?? 1) - (a.difficulty_tier ?? 1));
  return eligible[0] ?? contents.find((c) => c.step_level === stepLevel) ?? contents[0];
}

function buildOfflineLadder(lang: LangCode): TodayLadder {
  const state = readLocalState();
  const today = todayLocalISO();
  const doneSet = new Set(state.doneByDate[today] ?? []);
  const firstOpen = [1, 2, 3, 4, 5, 6, 7].find((i) => !doneSet.has(i)) ?? 8;
  const contents = OFFLINE_CONTENTS[lang];
  const durations = [15, 60, 180, 300, 180, 360, 120];
  const analytics = computeLocalAnalytics(7);

  const nonRead: Record<number, { title: string; subtitle: string; type: "med" | "eye" }> =
    lang === "tr"
      ? {
          5: { title: "Nefes Meditasyonu", subtitle: "4-4-6 diyafram dengesi", type: "med" },
          6: { title: "Derin Meditasyon", subtitle: "Uzun zihinsel durulma", type: "med" },
          7: { title: "Göz Odağı", subtitle: "Görsel takip ve 20-20-20", type: "eye" },
        }
      : {
          5: { title: "Breath Meditation", subtitle: "4-4-6 diaphragmatic cadence", type: "med" },
          6: { title: "Deep Meditation", subtitle: "Extended mental stillness", type: "med" },
          7: { title: "Gaze Focus", subtitle: "Smooth pursuit & 20-20-20", type: "eye" },
        };

  // Preserve Von Restorff isolation: ONLY the single next sequential step is "active"
  const steps: LadderStep[] = [1, 2, 3, 4, 5, 6, 7].map((idx) => {
    const status = doneSet.has(idx) ? "completed" : idx === firstOpen ? "active" : "locked";

    if (idx <= 4) {
      const c = pickContentForLevel(contents, idx, analytics.current_level);
      return {
        step_index: idx,
        step_type: "read",
        title: c.title,
        subtitle: c.subtitle,
        duration_sec: durations[idx - 1],
        status,
        content: c,
      };
    }

    const meta = nonRead[idx];
    return {
      step_index: idx,
      step_type: meta.type,
      title: meta.title,
      subtitle: meta.subtitle,
      duration_sec: durations[idx - 1],
      status,
      content: null,
    };
  });

  const avgWpm =
    state.wpms.length > 0
      ? Math.round(state.wpms.reduce((a, b) => a + b, 0) / state.wpms.length)
      : null;

  return {
    today,
    streak_count: state.streakCount,
    streak_freeze_left: state.streakFreezeLeft,
    current_level: analytics.current_level,
    completed_count: doneSet.size,
    total_steps: 7,
    avg_wpm: avgWpm,
    steps,
  };
}

export class LadderAdapter {
  private readonly apiBase: string;
  public isOnlineBackend = false;

  constructor(apiBaseOverride?: string) {
    const base = apiBaseOverride ?? import.meta.env.VITE_API_URL ?? "";
    this.apiBase = base.replace(/\/$/, "");
  }

  private async ensureToken(): Promise<string | null> {
    if (!this.apiBase) return null;
    const existing = localStorage.getItem(TOKEN_KEY);
    if (existing) return existing;

    try {
      const res = await fetch(`${this.apiBase}/auth/anonymous`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          device_id: getOrCreateDeviceId(),
          timezone_name: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Istanbul",
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { access_token: string };
      localStorage.setItem(TOKEN_KEY, data.access_token);
      return data.access_token;
    } catch {
      return null;
    }
  }

  async getTodayLadder(lang: LangCode): Promise<TodayLadder> {
    if (this.apiBase) {
      const token = await this.ensureToken();
      if (token) {
        try {
          const res = await fetch(`${this.apiBase}/ladder/today?lang=${lang}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            this.isOnlineBackend = true;
            return (await res.json()) as TodayLadder;
          }
        } catch {
          // Graceful fallback to offline mode
        }
      }
    }
    this.isOnlineBackend = false;
    return buildOfflineLadder(lang);
  }

  async getAnalyticsSummary(days = 7): Promise<AnalyticsSummary> {
    if (this.apiBase && this.isOnlineBackend) {
      const token = await this.ensureToken();
      if (token) {
        try {
          const res = await fetch(`${this.apiBase}/analytics/summary?days=${days}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            return (await res.json()) as AnalyticsSummary;
          }
        } catch {
          // fallback to local calculation
        }
      }
    }
    return computeLocalAnalytics(days);
  }

  async submitSession(payload: SessionSubmission, todayOverride?: string): Promise<void> {
    // Always mirror locally for instant offline resilience
    const state = readLocalState();
    const today = todayOverride ?? todayLocalISO();
    const done = new Set(state.doneByDate[today] ?? []);

    if (payload.completed) {
      done.add(payload.step_index);
      state.doneByDate[today] = Array.from(done).sort((a, b) => a - b);

      if (state.lastActiveDate === null) {
        state.streakCount = 1;
        state.lastActiveDate = today;
      } else {
        const gap = diffCalendarDays(state.lastActiveDate, today);
        if (gap === 0) {
          // Same day: streak already counted
        } else if (gap === 1) {
          state.streakCount += 1;
          state.lastActiveDate = today;
        } else if (gap === 2 && state.streakFreezeLeft > 0) {
          state.streakFreezeLeft -= 1;
          state.streakCount += 1;
          state.lastActiveDate = today;
        } else if (gap > 0) {
          state.streakCount = 1;
          state.lastActiveDate = today;
        }
      }
    }

    // Record realistic WPM only when duration meets minimum reading threshold
    const minSec = payload.word_count ? minReadingSeconds(payload.word_count) : 3;
    const wpm =
      payload.step_type === "read" && payload.word_count && payload.duration_sec >= minSec
        ? Math.min(420, Math.max(30, Math.round((payload.word_count / payload.duration_sec) * 60)))
        : null;
    if (wpm) state.wpms.push(wpm);
    state.sessions.push({ ...payload, created_at: new Date().toISOString(), wpm });
    writeLocalState(state);

    if (this.apiBase) {
      const token = await this.ensureToken();
      if (token) {
        try {
          await fetch(`${this.apiBase}/sessions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
          this.isOnlineBackend = true;
        } catch {
          this.isOnlineBackend = false;
        }
      }
    }
  }

  async syncSettings(prefs: UserPreferences): Promise<void> {
    if (!this.apiBase || !this.isOnlineBackend) return;
    const token = await this.ensureToken();
    if (!token) return;
    try {
      await fetch(`${this.apiBase}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          theme: prefs.theme,
          lang: prefs.lang,
          reduced_motion: prefs.reduced_motion,
          ambient_sound: prefs.ambient_sound,
          font_scale: prefs.font_scale,
        }),
      });
    } catch {
      // ignore offline
    }
  }

  async upgradeAccount(email: string, password: string): Promise<boolean> {
    if (!this.apiBase) return false;
    const token = await this.ensureToken();
    if (!token) return false;
    try {
      const res = await fetch(`${this.apiBase}/auth/upgrade`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { access_token: string };
      localStorage.setItem(TOKEN_KEY, data.access_token);
      return true;
    } catch {
      return false;
    }
  }

  async loginAccount(email: string, password: string): Promise<boolean> {
    if (!this.apiBase) return false;
    try {
      const res = await fetch(`${this.apiBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { access_token: string };
      localStorage.setItem(TOKEN_KEY, data.access_token);
      this.isOnlineBackend = true;
      return true;
    } catch {
      return false;
    }
  }

  async exportAllData(): Promise<string> {
    if (this.apiBase && this.isOnlineBackend) {
      const token = await this.ensureToken();
      if (token) {
        try {
          const res = await fetch(`${this.apiBase}/privacy/export`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            return JSON.stringify(await res.json(), null, 2);
          }
        } catch {
          // fallback to local export
        }
      }
    }
    return JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        mode: "offline-local",
        preferences: loadPreferences(),
        analytics: computeLocalAnalytics(7),
        state: readLocalState(),
      },
      null,
      2
    );
  }

  async clearAllData(): Promise<void> {
    if (this.apiBase && this.isOnlineBackend) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        try {
          await fetch(`${this.apiBase}/privacy/account`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch {
          // ignore
        }
      }
    }
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  resetTodayLocal(): void {
    const state = readLocalState();
    delete state.doneByDate[todayLocalISO()];
    writeLocalState(state);
  }
}

export const ladderRepo = new LadderAdapter();
