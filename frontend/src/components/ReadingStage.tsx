import { useEffect, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { minReadingSeconds } from "../services/repository";
import { FontScale, LadderStep, LangCode } from "../types/ladder";

interface ReadingStageProps {
  step: LadderStep;
  lang: LangCode;
  fontScale: FontScale;
  initialElapsed: number;
  previewMode: boolean;
  shortcutsDisabled: boolean;
  onBack: () => void;
  onProceedToRecall: (elapsedSec: number) => void;
}

export function ReadingStage({
  step,
  lang,
  fontScale,
  initialElapsed,
  previewMode,
  shortcutsDisabled,
  onBack,
  onProceedToRecall,
}: ReadingStageProps) {
  const t = UI_COPY[lang];
  const [elapsed, setElapsed] = useState(initialElapsed);
  const paragraphs = (step.content?.body ?? "").split("\n\n");
  const isMultiParagraph = paragraphs.length > 1;
  const [focusMode, setFocusMode] = useState(false);
  const [activePara, setActivePara] = useState(0);

  const wordCount = step.content?.word_count ?? 0;
  const minSec = previewMode ? 0 : minReadingSeconds(wordCount);
  const canProceed = elapsed >= minSec;
  const waitLeft = Math.max(0, minSec - elapsed);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (shortcutsDisabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onBack();
        return;
      }
      if (focusMode && isMultiParagraph) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActivePara((p) => Math.min(paragraphs.length - 1, p + 1));
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setActivePara((p) => Math.max(0, p - 1));
          return;
        }
      }
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      if (e.code === "Space" && canProceed) {
        e.preventDefault();
        onProceedToRecall(Math.max(1, elapsed));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    canProceed,
    elapsed,
    focusMode,
    isMultiParagraph,
    onBack,
    onProceedToRecall,
    paragraphs.length,
    shortcutsDisabled,
  ]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");
  const progressPct = Math.min(100, Math.round((elapsed / Math.max(1, step.duration_sec)) * 100));

  return (
    <div className="flex-1 flex flex-col view-enter">
      {/* Razor-thin 2px live reading pacing hairline */}
      <div className="w-full h-[2px] bg-hairline">
        <div
          className="h-full bg-cobalt transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="max-w-[920px] w-full mx-auto px-5 md:px-10 py-8 flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3 pb-6 border-b border-hairline">
          <button
            type="button"
            onClick={onBack}
            className="font-mono text-[11px] uppercase tracking-[0.1em] text-pewter hover:text-ink transition-colors py-1"
          >
            ← {t.backToLadder}
          </button>

          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-pewter tabular-nums hidden sm:inline">
            0{step.step_index} / 07 · {step.title}
          </span>

          <div className="flex items-center gap-4">
            {isMultiParagraph && (
              <button
                type="button"
                onClick={() => {
                  setFocusMode((f) => !f);
                  setActivePara(0);
                }}
                aria-pressed={focusMode}
                className={[
                  "font-mono text-[10px] uppercase tracking-[0.1em] px-2.5 py-1.5 rounded-lg border transition-colors",
                  focusMode
                    ? "border-cobalt bg-surface text-cobalt"
                    : "border-hairline text-muted hover:text-ink",
                ].join(" ")}
              >
                {t.paragraphFocus}
              </button>
            )}
            <span className="font-mono text-[13px] text-ink tabular-nums">
              {mins}:{secs}
            </span>
          </div>
        </div>

        <article className="w-full max-w-[60ch] mx-auto py-10 md:py-16">
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              {t.readingEyebrow}
            </p>
            {focusMode && isMultiParagraph && (
              <span className="font-mono text-[10px] text-muted">{t.paragraphFocusHint}</span>
            )}
          </div>

          <div className="space-y-5">
            {paragraphs.map((para, idx) => {
              const highlighted = !focusMode || activePara === idx;
              return (
                <p
                  key={idx}
                  onClick={() => focusMode && setActivePara(idx)}
                  className={[
                    "font-serif text-ink text-left leading-[1.85] pl-5 md:pl-7 border-l-2 transition-all duration-200",
                    fontScale === "large"
                      ? "text-[22px] md:text-[24px]"
                      : "text-[19px] md:text-[21px]",
                    highlighted
                      ? "border-cobalt opacity-100"
                      : "border-hairline opacity-30 hover:opacity-60 cursor-pointer",
                  ].join(" ")}
                >
                  {para}
                </p>
              );
            })}
          </div>

          {step.content?.source_citation && (
            <p className="mt-7 pl-5 md:pl-7 font-sans text-[13px] text-muted">
              {step.content.source_citation}
            </p>
          )}
        </article>

        <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <span className="font-mono text-[11px] text-muted uppercase tracking-wider tabular-nums">
            {wordCount} {lang === "tr" ? "KELİME" : "WORDS"}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => onProceedToRecall(Math.max(1, elapsed))}
              className={[
                "w-full sm:w-auto h-[52px] px-7 rounded-[14px] font-medium text-[15px] flex items-center justify-center gap-2.5 transition-colors duration-100",
                canProceed
                  ? "bg-cobalt hover:bg-cobalt-hover text-white cursor-pointer"
                  : "bg-surface border border-hairline text-muted cursor-not-allowed",
              ].join(" ")}
            >
              {canProceed ? (
                <>
                  <span>{t.doneReading}</span>
                  <span className="font-mono">→</span>
                </>
              ) : (
                <span className="font-mono text-[12px] tabular-nums">
                  {t.calmPaceWait} · {waitLeft} {t.sec.toLowerCase()}
                </span>
              )}
            </button>
            {canProceed && (
              <span className="hidden md:inline-flex items-center h-[52px] px-3 rounded-[14px] border border-hairline bg-surface font-mono text-[11px] text-muted">
                [ Space ]
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
