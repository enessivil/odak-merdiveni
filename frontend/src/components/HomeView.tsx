import { useEffect } from "react";
import { UI_COPY } from "../data/i18n";
import { LadderStep, LangCode, TodayLadder } from "../types/ladder";
import { Logo } from "./Logo";

interface HomeViewProps {
  ladder: TodayLadder;
  lang: LangCode;
  previewMode: boolean;
  shortcutsDisabled: boolean;
  onStartStep: (step: LadderStep) => void;
  onResetToday: () => void;
}

function formatDuration(sec: number, lang: LangCode): string {
  const t = UI_COPY[lang];
  if (sec < 60) return `${sec} ${t.sec.toLowerCase()}`;
  return `${Math.round(sec / 60)} ${t.min.toLowerCase()}`;
}

export function HomeView({
  ladder,
  lang,
  previewMode,
  shortcutsDisabled,
  onStartStep,
  onResetToday,
}: HomeViewProps) {
  const t = UI_COPY[lang];
  const activeStep = ladder.steps.find((s) => s.status === "active") ?? null;
  const allDone = ladder.completed_count >= ladder.total_steps;
  const dailyPct = Math.min(100, Math.round((ladder.completed_count / ladder.total_steps) * 100));

  // Count contiguous completed rungs from rung 01 so the verdigris rail stays geometrically honest
  let contiguousDone = 0;
  for (const s of ladder.steps) {
    if (s.status === "completed") contiguousDone += 1;
    else break;
  }

  useEffect(() => {
    if (shortcutsDisabled) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;
      if (e.key === "Enter" && activeStep) {
        e.preventDefault();
        onStartStep(activeStep);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeStep, onStartStep, shortcutsDisabled]);

  return (
    <div className="flex-1 flex flex-col view-enter">
      {/* Razor-thin 2px daily completion hairline */}
      <div className="w-full h-[2px] bg-hairline">
        <div
          className="h-full bg-sage transition-all duration-300"
          style={{ width: `${dailyPct}%` }}
        />
      </div>

      <div className="max-w-[1160px] w-full mx-auto px-5 md:px-10 py-8 md:py-12 flex-1 flex items-center">
        <div className="relative w-full grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-0 items-center">
          {/* LEFT COLUMN (55% — Focal Action Sanctuary) */}
          <section className="md:col-span-7 md:pr-10 lg:pr-14 flex flex-col justify-center">
            {allDone ? (
              <>
                <div className="inline-flex items-center gap-3 w-fit px-3.5 py-2 rounded-xl bg-surface border border-hairline mb-7">
                  <Logo className="w-5 h-5 text-ink" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-sage tabular-nums">
                    07 / 07 · {t.completed.toUpperCase()}
                  </span>
                </div>

                <h1 className="font-display text-[46px] md:text-[58px] leading-[1.05] tracking-[-0.02em] text-ink mb-4">
                  {t.allDoneTitle}
                </h1>

                <p className="font-serif text-[18px] leading-[1.7] text-pewter max-w-[44ch] mb-9">
                  {t.allDoneDesc}
                </p>

                <button
                  type="button"
                  onClick={onResetToday}
                  className="w-fit h-[52px] px-7 rounded-[14px] border border-hairline-strong bg-surface hover:bg-plate text-ink font-medium text-[15px] transition-colors duration-100"
                >
                  {t.restartToday}
                </button>
              </>
            ) : (
              activeStep && (
                <>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-pewter mb-4 tabular-nums">
                    {t.nextStep} · 0{activeStep.step_index} / 07 ·{" "}
                    {formatDuration(activeStep.duration_sec, lang)}
                  </div>

                  <h1 className="font-display text-[48px] md:text-[62px] leading-[1.03] tracking-[-0.02em] text-ink mb-4">
                    {activeStep.title}
                  </h1>

                  <p className="font-serif text-[18px] leading-[1.7] text-pewter max-w-[42ch] mb-9">
                    {activeStep.subtitle}.
                  </p>

                  {/* Recessed Telemetry Strip */}
                  <div className="w-fit bg-surface border border-hairline rounded-xl px-5 py-3.5 mb-10 flex flex-wrap items-center gap-5 sm:gap-6">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                      <div className="flex flex-col">
                        <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
                          {t.streak}
                        </span>
                        <span className="font-mono text-[12px] text-ink tabular-nums">
                          {String(ladder.streak_count).padStart(2, "0")} {t.days}
                        </span>
                      </div>
                    </div>
                    <div className="h-5 w-px bg-hairline" />
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
                        {t.today}
                      </span>
                      <span className="font-mono text-[12px] text-ink tabular-nums">
                        {ladder.completed_count} / {ladder.total_steps}
                      </span>
                    </div>
                    <div className="h-5 w-px bg-hairline" />
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
                        {t.tier}
                      </span>
                      <span className="font-mono text-[12px] text-pewter tabular-nums">
                        0{ladder.current_level}
                      </span>
                    </div>
                    {ladder.avg_wpm && (
                      <>
                        <div className="h-5 w-px bg-hairline" />
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
                            {t.avgPace}
                          </span>
                          <span className="font-mono text-[12px] text-pewter tabular-nums">
                            {ladder.avg_wpm} {t.wpmUnit}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Single Isolated Primary CTA (Von Restorff) */}
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onStartStep(activeStep)}
                      className="w-full sm:w-auto h-[54px] px-8 rounded-[14px] bg-cobalt hover:bg-cobalt-hover active:scale-[0.99] text-white font-medium text-[15px] flex items-center justify-center gap-3 transition-all duration-100"
                    >
                      <span>{t.startSession}</span>
                      <span className="font-mono text-[14px]">→</span>
                    </button>
                    <span className="hidden sm:inline-flex items-center h-[54px] px-3.5 rounded-[14px] border border-hairline bg-surface font-mono text-[11px] text-muted">
                      [ Enter ]
                    </span>
                  </div>
                </>
              )
            )}
          </section>

          {/* VERTICAL 1PX ARCHITECTURAL DIVIDER */}
          <div className="hidden md:block absolute left-[58.33%] top-0 bottom-0 w-px bg-hairline" />

          {/* RIGHT COLUMN (45% — Sculptural 7-Rung Elevation Ladder) */}
          <section className="md:col-span-5 md:pl-8 lg:pl-12 flex flex-col justify-center">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-hairline font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <span>{t.ladderHeader}</span>
              <span>{t.ladderScale}</span>
            </div>

            <div className="relative flex flex-col">
              {/* Base 1px continuous elevation rail */}
              <div
                className="absolute left-[7px] top-5 bottom-5 w-px bg-hairline"
                aria-hidden="true"
              />
              {/* Completed verdigris rail segment (contiguous prefix only) */}
              {contiguousDone > 0 && (
                <div
                  className="absolute left-[7px] top-5 w-px bg-sage transition-all duration-300"
                  style={{
                    height: `calc(${Math.min(100, (contiguousDone / 7) * 100)}% - 20px)`,
                  }}
                  aria-hidden="true"
                />
              )}

              {ladder.steps.map((step) => {
                const isActive = step.status === "active";
                const isDone = step.status === "completed";
                const isLocked = step.status === "locked";
                const clickable = !isLocked || previewMode;

                return (
                  <button
                    key={step.step_index}
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && onStartStep(step)}
                    className={[
                      "group relative z-10 w-full min-h-[48px] text-left flex items-center justify-between py-3.5 pl-6 pr-3 transition-colors duration-100",
                      isActive
                        ? "my-1 rounded-xl bg-surface border border-hairline-strong"
                        : "border-b border-hairline last:border-b-0",
                      clickable
                        ? "cursor-pointer hover:bg-surface/70"
                        : "cursor-not-allowed opacity-45",
                      isLocked && previewMode ? "opacity-75 hover:opacity-100" : "",
                    ].join(" ")}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-[2.5px] bg-cobalt rounded-r" />
                    )}
                    <span
                      className={[
                        "absolute top-1/2 -translate-y-1/2 rounded-full",
                        isDone
                          ? "left-[4px] w-[7px] h-[7px] bg-sage"
                          : isActive
                            ? "left-[4px] w-[7px] h-[7px] bg-cobalt"
                            : "left-[5px] w-[5px] h-[5px] bg-hairline-strong",
                      ].join(" ")}
                    />

                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className={[
                          "font-mono text-[12px] tabular-nums",
                          isDone
                            ? "text-sage"
                            : isActive
                              ? "text-cobalt font-medium"
                              : "text-muted",
                        ].join(" ")}
                      >
                        0{step.step_index}
                      </span>
                      <span
                        className={[
                          "font-serif text-[16px] truncate",
                          isActive ? "text-ink font-medium" : "text-pewter",
                        ].join(" ")}
                      >
                        {step.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                      <span className="text-muted tabular-nums">
                        {formatDuration(step.duration_sec, lang)}
                      </span>
                      {isDone && <span className="text-sage">✓</span>}
                      {isActive && <span className="text-cobalt tracking-widest">{t.active}</span>}
                      {isLocked && previewMode && (
                        <span className="text-[10px] text-muted group-hover:text-pewter tracking-wider">
                          {t.previewTag}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
