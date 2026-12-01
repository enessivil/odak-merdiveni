import { beforeEach, describe, expect, it } from "vitest";
import {
  LadderAdapter,
  loadPreferences,
  minReadingSeconds,
  savePreferences,
} from "../services/repository";

describe("LadderAdapter (Offline-First Mode)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("builds a 7-step ladder with step 1 active and steps 2..7 locked (Von Restorff preserved)", async () => {
    const adapter = new LadderAdapter("");
    const ladder = await adapter.getTodayLadder("tr");

    expect(adapter.isOnlineBackend).toBe(false);
    expect(ladder.total_steps).toBe(7);
    expect(ladder.completed_count).toBe(0);
    expect(ladder.steps[0].status).toBe("active");
    expect(ladder.steps.slice(1).every((s) => s.status === "locked")).toBe(true);
    expect(ladder.steps[0].content?.slug).toBe("attention-muscle-01");
  });

  it("enforces realistic streak continuity, 1-day freeze protection, and resets after 3+ day gap", async () => {
    const adapter = new LadderAdapter("");

    // Day 1 -> streak 1
    await adapter.submitSession(
      { step_index: 1, step_type: "read", content_id: 1, duration_sec: 16, word_count: 16, recall_correct: true, completed: true },
      "2026-11-25"
    );
    expect((await adapter.getTodayLadder("tr")).streak_count).toBe(1);

    // Day 2 (consecutive) -> streak 2
    await adapter.submitSession(
      { step_index: 1, step_type: "read", content_id: 1, duration_sec: 16, word_count: 16, recall_correct: true, completed: true },
      "2026-11-26"
    );
    expect((await adapter.getTodayLadder("tr")).streak_count).toBe(2);

    // Day 4 (2-day gap) -> consumes freeze, streak 3
    await adapter.submitSession(
      { step_index: 1, step_type: "read", content_id: 1, duration_sec: 16, word_count: 16, recall_correct: true, completed: true },
      "2026-11-28"
    );
    const afterFreeze = await adapter.getTodayLadder("tr");
    expect(afterFreeze.streak_count).toBe(3);
    expect(afterFreeze.streak_freeze_left).toBe(0);

    // Day 10 (6-day gap) -> resets streak to 1
    await adapter.submitSession(
      { step_index: 1, step_type: "read", content_id: 1, duration_sec: 16, word_count: 16, recall_correct: true, completed: true },
      "2026-12-04"
    );
    expect((await adapter.getTodayLadder("tr")).streak_count).toBe(1);
  });

  it("upgrades offline content to Tier 2 after 4 high-accuracy reading sessions", async () => {
    const adapter = new LadderAdapter("");
    for (let stepIdx = 1; stepIdx <= 4; stepIdx++) {
      await adapter.submitSession({
        step_index: stepIdx,
        step_type: "read",
        content_id: stepIdx,
        duration_sec: 35,
        word_count: 60,
        recall_correct: true,
        completed: true,
      });
    }

    const ladder = await adapter.getTodayLadder("tr");
    expect(ladder.current_level).toBe(2);
    expect(ladder.steps[0].content?.slug).toBe("cognitive-fluency-01-t2");
  });

  it("rejects unrealistic WPM below minReadingSeconds and exports KVKK JSON cleanly", async () => {
    const adapter = new LadderAdapter("");
    expect(minReadingSeconds(16)).toBe(3);
    expect(minReadingSeconds(109)).toBeGreaterThanOrEqual(17);

    await adapter.submitSession({
      step_index: 1,
      step_type: "read",
      content_id: 1,
      duration_sec: 16,
      word_count: 16,
      recall_correct: false,
      completed: true,
    });

    const analytics = await adapter.getAnalyticsSummary(7);
    expect(analytics.total_sessions).toBe(1);
    expect(analytics.avg_wpm).toBe(60);
    expect(analytics.recall_accuracy_pct).toBe(0);

    const exported = JSON.parse(await adapter.exportAllData());
    expect(exported.mode).toBe("offline-local");
    expect(exported.state.sessions).toHaveLength(1);

    adapter.resetTodayLocal();
    expect((await adapter.getTodayLadder("tr")).completed_count).toBe(0);

    await adapter.clearAllData();
    expect((await adapter.getAnalyticsSummary(7)).total_sessions).toBe(0);
  });

  it("loads and saves user preferences cleanly", () => {
    const defaults = loadPreferences();
    expect(defaults.theme).toBe("obsidian");
    savePreferences({ ...defaults, theme: "paper", lang: "en", ambient_volume: 0.5 });
    const reloaded = loadPreferences();
    expect(reloaded.theme).toBe("paper");
    expect(reloaded.lang).toBe("en");
    expect(reloaded.ambient_volume).toBe(0.5);
  });
});
