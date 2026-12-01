import React, { useCallback, useEffect, useState } from "react";
import { BreathingStage } from "./components/BreathingStage";
import { EyeFocusStage } from "./components/EyeFocusStage";
import { Header } from "./components/Header";
import { HomeView } from "./components/HomeView";
import { ReadingStage } from "./components/ReadingStage";
import { RecallStage } from "./components/RecallStage";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { UI_COPY } from "./data/i18n";
import { ladderRepo, loadPreferences, savePreferences } from "./services/repository";
import { AnalyticsSummary, LadderStep, TodayLadder, UserPreferences } from "./types/ladder";

type ActiveView =
  | { kind: "home" }
  | { kind: "read"; step: LadderStep }
  | { kind: "recall"; step: LadderStep; elapsedSec: number }
  | { kind: "med"; step: LadderStep }
  | { kind: "eye"; step: LadderStep };

export function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [ladder, setLadder] = useState<TodayLadder | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [view, setView] = useState<ActiveView>({ kind: "home" });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ripple, setRipple] = useState<{ x: number; y: number; color: string } | null>(null);

  const refreshLadder = useCallback(async () => {
    const data = await ladderRepo.getTodayLadder(prefs.lang, prefs.preview_mode);
    setLadder(data);
    const summary = await ladderRepo.getAnalyticsSummary(7);
    setAnalytics(summary);
  }, [prefs.lang, prefs.preview_mode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document.documentElement.setAttribute("lang", prefs.lang);
    document.documentElement.setAttribute(
      "data-reduced-motion",
      prefs.reduced_motion ? "true" : "false"
    );
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", prefs.theme === "obsidian" ? "#000000" : "#F5F3EE");
    savePreferences(prefs);
    ladderRepo.syncSettings(prefs);
  }, [prefs]);

  useEffect(() => {
    refreshLadder();
  }, [refreshLadder]);

  const updatePrefs = (patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleTheme = (e: React.MouseEvent) => {
    const nextTheme = prefs.theme === "obsidian" ? "paper" : "obsidian";
    if (!prefs.reduced_motion) {
      const rect = e.currentTarget.getBoundingClientRect();
      setRipple({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        color: nextTheme === "obsidian" ? "#000000" : "#F5F3EE",
      });
      window.setTimeout(() => setRipple(null), 340);
    }
    updatePrefs({ theme: nextTheme });
  };

  const startStep = useCallback((step: LadderStep) => {
    if (step.step_type === "read") setView({ kind: "read", step });
    else if (step.step_type === "med") setView({ kind: "med", step });
    else setView({ kind: "eye", step });
  }, []);

  const finishStep = useCallback(
    async (step: LadderStep, durationSec: number, recallCorrect?: boolean) => {
      await ladderRepo.submitSession({
        step_index: step.step_index,
        step_type: step.step_type,
        content_id: step.content?.id ?? null,
        duration_sec: durationSec,
        word_count: step.content?.word_count,
        recall_correct: recallCorrect,
        completed: true,
      });
      await refreshLadder();
      setView({ kind: "home" });
    },
    [refreshLadder]
  );

  const handleExport = async () => {
    const content = await ladderRepo.exportAllData();
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `odak-merdiveni-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = async () => {
    await ladderRepo.clearAllData();
    await refreshLadder();
    setView({ kind: "home" });
    setSettingsOpen(false);
  };

  const t = UI_COPY[prefs.lang];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {ripple && (
        <div
          className="theme-ripple"
          style={
            {
              "--rx": `${ripple.x}px`,
              "--ry": `${ripple.y}px`,
              backgroundColor: ripple.color,
            } as React.CSSProperties
          }
        />
      )}

      <Header
        lang={prefs.lang}
        theme={prefs.theme}
        onHome={() => setView({ kind: "home" })}
        onToggleLang={() => updatePrefs({ lang: prefs.lang === "tr" ? "en" : "tr" })}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => {
          ladderRepo.getAnalyticsSummary(7).then(setAnalytics);
          setSettingsOpen(true);
        }}
      />

      <main className="flex-1 flex flex-col">
        {view.kind === "home" && ladder && (
          <HomeView
            ladder={ladder}
            lang={prefs.lang}
            onStartStep={startStep}
            onResetToday={() => {
              ladderRepo.resetTodayLocal();
              refreshLadder();
            }}
          />
        )}

        {view.kind === "read" && (
          <ReadingStage
            key={`read-${view.step.step_index}`}
            step={view.step}
            lang={prefs.lang}
            fontScale={prefs.font_scale}
            onBack={() => setView({ kind: "home" })}
            onProceedToRecall={(elapsedSec) =>
              setView({ kind: "recall", step: view.step, elapsedSec })
            }
          />
        )}

        {view.kind === "recall" && (
          <RecallStage
            key={`recall-${view.step.step_index}`}
            step={view.step}
            lang={prefs.lang}
            elapsedSec={view.elapsedSec}
            onReread={() => setView({ kind: "read", step: view.step })}
            onComplete={(correct) => finishStep(view.step, view.elapsedSec, correct)}
          />
        )}

        {view.kind === "med" && (
          <BreathingStage
            key={`med-${view.step.step_index}`}
            step={view.step}
            lang={prefs.lang}
            initialAmbient={prefs.ambient_sound}
            reducedMotion={prefs.reduced_motion}
            onAmbientChange={(ambient_sound) => updatePrefs({ ambient_sound })}
            onBack={() => setView({ kind: "home" })}
            onComplete={(dur) => finishStep(view.step, dur)}
          />
        )}

        {view.kind === "eye" && (
          <EyeFocusStage
            key={`eye-${view.step.step_index}`}
            step={view.step}
            lang={prefs.lang}
            reducedMotion={prefs.reduced_motion}
            onBack={() => setView({ kind: "home" })}
            onComplete={(dur) => finishStep(view.step, dur)}
          />
        )}
      </main>

      <footer className="border-t border-hairline py-4">
        <div className="max-w-[1160px] mx-auto px-5 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-muted">
          <span>{t.footerDisclaimer}</span>
          <span className="tracking-wider">
            {ladderRepo.isOnlineBackend ? t.modeCloud : t.modeOffline}
          </span>
        </div>
      </footer>

      <SettingsDrawer
        open={settingsOpen}
        prefs={prefs}
        isOnlineBackend={ladderRepo.isOnlineBackend}
        analytics={analytics}
        onUpdate={updatePrefs}
        onUpgradeAccount={async (email, password) => {
          const ok = await ladderRepo.upgradeAccount(email, password);
          if (ok) await refreshLadder();
          return ok;
        }}
        onLoginAccount={async (email, password) => {
          const ok = await ladderRepo.loginAccount(email, password);
          if (ok) await refreshLadder();
          return ok;
        }}
        onExport={handleExport}
        onClear={handleClear}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
