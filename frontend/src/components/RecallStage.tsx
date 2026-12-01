import { useEffect, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { minReadingSeconds } from "../services/repository";
import { LadderStep, LangCode } from "../types/ladder";

interface RecallStageProps {
  step: LadderStep;
  lang: LangCode;
  elapsedSec: number;
  hadWrongAttempt: boolean;
  shortcutsDisabled: boolean;
  onWrongAttempt: () => void;
  onReread: () => void;
  onComplete: (firstTryCorrect: boolean) => void;
}

export function RecallStage({
  step,
  lang,
  elapsedSec,
  hadWrongAttempt,
  shortcutsDisabled,
  onWrongAttempt,
  onReread,
  onComplete,
}: RecallStageProps) {
  const t = UI_COPY[lang];
  const [selected, setSelected] = useState<number | null>(null);
  const content = step.content;

  const isAnswered = selected !== null;
  const isCorrect = content ? selected === content.correct_index : false;

  const choose = (idx: number) => {
    if (isAnswered || !content) return;
    setSelected(idx);
    if (idx !== content.correct_index) {
      onWrongAttempt();
    }
  };

  useEffect(() => {
    if (!content || shortcutsDisabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isAnswered && ["1", "2", "3"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < content.options_json.length) choose(idx);
      } else if (isAnswered && isCorrect && e.key === "Enter") {
        onComplete(!hadWrongAttempt);
      } else if (isAnswered && !isCorrect && e.key === "Enter") {
        onReread();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!content) return null;

  const minSec = minReadingSeconds(content.word_count);
  const wpm =
    elapsedSec >= minSec
      ? Math.min(420, Math.max(30, Math.round((content.word_count / elapsedSec) * 60)))
      : null;

  return (
    <div className="max-w-[580px] w-full mx-auto px-5 py-12 md:py-16 flex-1 flex flex-col justify-center view-enter">
      {/* Top Hairline Telemetry Pill */}
      <div className="w-fit px-3.5 py-2 rounded-lg border border-hairline bg-surface font-mono text-[11px] uppercase tracking-[0.12em] text-pewter tabular-nums mb-7">
        {t.focusDuration}: {elapsedSec} {t.sec}
        {wpm ? ` · ${wpm} ${t.wpmUnit}` : ""}
      </div>

      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-3">
        {t.recallEyebrow} · 0{step.step_index} / 07
      </span>

      <h1 className="font-display text-[30px] md:text-[38px] leading-[1.2] tracking-[-0.02em] text-ink mb-8">
        {content.question}
      </h1>

      <div className="flex flex-col gap-3 mb-8" role="radiogroup">
        {content.options_json.map((opt, idx) => {
          const picked = selected === idx;
          let style =
            "bg-surface border-hairline text-pewter hover:border-hairline-strong hover:text-ink";
          if (isAnswered && picked && isCorrect) {
            style = "bg-sage-soft border-sage text-ink";
          } else if (isAnswered && picked && !isCorrect) {
            style = "bg-surface border-terra text-ink";
          }

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={picked}
              onClick={() => choose(idx)}
              className={`w-full min-h-[62px] px-4 py-3.5 rounded-[14px] border text-left flex items-center justify-between gap-4 transition-colors duration-100 ${style}`}
            >
              <div className="flex items-center gap-3.5">
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-plate border border-hairline text-muted shrink-0">
                  [ {idx + 1} ]
                </span>
                <span className="text-[15px] leading-snug">{opt}</span>
              </div>
              {isAnswered && picked && (
                <span className={`font-mono text-[13px] ${isCorrect ? "text-sage" : "text-terra"}`}>
                  {isCorrect ? "✓" : "×"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div
          className={`p-5 rounded-xl bg-surface border border-hairline border-l-2 mb-8 ${
            isCorrect ? "border-l-sage" : "border-l-terra"
          }`}
        >
          <p className="font-serif text-[19px] text-ink leading-relaxed">
            {isCorrect ? t.correctMsg : t.wrongMsg}
          </p>
        </div>
      )}

      {isAnswered && (
        <div>
          {isCorrect ? (
            <button
              type="button"
              onClick={() => onComplete(!hadWrongAttempt)}
              className="w-full h-[52px] rounded-[14px] bg-cobalt hover:bg-cobalt-hover text-white font-medium text-[15px] flex items-center justify-between px-6 transition-colors duration-100"
            >
              <span>{t.nextStepCta} →</span>
              <span className="font-mono text-[11px] opacity-80">[ Enter ]</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onReread}
              className="w-full h-[52px] rounded-[14px] bg-cobalt hover:bg-cobalt-hover text-white font-medium text-[15px] transition-colors duration-100"
            >
              {t.reread}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
