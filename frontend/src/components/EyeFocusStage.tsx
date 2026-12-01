import { useEffect, useRef, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { LadderStep, LangCode } from "../types/ladder";

interface EyeFocusStageProps {
  step: LadderStep;
  lang: LangCode;
  reducedMotion: boolean;
  previewMode: boolean;
  shortcutsDisabled: boolean;
  onBack: () => void;
  onComplete: (durationSec: number) => void;
}

const MIN_EYE_SEC = 15;

export function EyeFocusStage({
  step,
  lang,
  reducedMotion,
  previewMode,
  shortcutsDisabled,
  onBack,
  onComplete,
}: EyeFocusStageProps) {
  const t = UI_COPY[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const lastWholeSecRef = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);

  const canFinishEarly = previewMode || elapsed >= MIN_EYE_SEC;

  useEffect(() => {
    if (shortcutsDisabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onBack();
        return;
      }
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (tag === "INPUT" || tag === "BUTTON") return;
      if (e.code === "Space" && !done) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, onBack, shortcutsDisabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (!paused && !done) {
        elapsedRef.current = Math.min(120, elapsedRef.current + dt);
      }
      const sec = elapsedRef.current;
      const wholeSec = Math.floor(sec);
      if (wholeSec !== lastWholeSecRef.current) {
        lastWholeSecRef.current = wholeSec;
        setElapsed(wholeSec);
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      if (
        canvas.width !== Math.round(rect.width * dpr) ||
        canvas.height !== Math.round(rect.height * dpr)
      ) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      const styles = getComputedStyle(document.documentElement);
      const bg = styles.getPropertyValue("--bg-surface").trim() || "#0b0b0d";
      const line = styles.getPropertyValue("--hairline").trim() || "#1d1d22";
      const strong = styles.getPropertyValue("--hairline-strong").trim() || "#2b2b33";
      const cobalt = styles.getPropertyValue("--accent-cobalt").trim() || "#2563eb";
      const sage = styles.getPropertyValue("--accent-sage").trim() || "#2e8b63";
      const ink = styles.getPropertyValue("--ink-primary").trim() || "#ece9e2";

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Precision optical crosshair hairlines
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2, 16);
      ctx.lineTo(w / 2, h - 16);
      ctx.moveTo(16, h / 2);
      ctx.lineTo(w - 16, h / 2);
      ctx.stroke();

      let x = w / 2;
      let y = h / 2;
      let radius = 10;

      if (sec < 60) {
        // 1px dashed Bernoulli lemniscate (infinity curve) calibration path
        ctx.save();
        ctx.strokeStyle = strong;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const theta = (i / 120) * Math.PI * 2;
          const px = w / 2 + Math.sin(theta) * (w * 0.36);
          const py = h / 2 + Math.sin(2 * theta) * (h * 0.3);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        if (!reducedMotion) {
          const a = sec * 1.05;
          x = w / 2 + Math.sin(a) * (w * 0.36);
          y = h / 2 + Math.sin(2 * a) * (h * 0.3);
        }
      } else if (sec < 120) {
        // Stage 2 concentric depth reference rings
        ctx.save();
        ctx.strokeStyle = strong;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        for (const rRef of [22, 46, 72]) {
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, rRef, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        radius = reducedMotion ? 16 : 8 + 18 * (0.5 + 0.5 * Math.sin(sec * 1.2));
      } else {
        setDone(true);
        ctx.strokeStyle = sage;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Outer razor-sharp cobalt focal ring
      ctx.strokeStyle = cobalt;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
      ctx.stroke();

      // Primary focal circle
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // 2px center foveal dot
      ctx.fillStyle = cobalt;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [paused, done, reducedMotion]);

  const remaining = Math.max(0, 120 - elapsed);
  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const activeStage = elapsed < 60 ? 0 : 1;

  return (
    <div className="max-w-[920px] w-full mx-auto px-5 md:px-10 py-8 flex-1 flex flex-col justify-between view-enter">
      <div className="flex items-center justify-between pb-6 border-b border-hairline">
        <button
          type="button"
          onClick={onBack}
          className="font-mono text-[11px] uppercase tracking-[0.1em] text-pewter hover:text-ink transition-colors"
        >
          ← {t.backToLadder}
        </button>

        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-pewter tabular-nums">
          0{step.step_index} / 07 · {step.title}
        </span>

        <span className="font-mono text-[13px] text-ink tabular-nums">
          {mins}:{secs}
        </span>
      </div>

      <div className="my-6 sm:my-8 flex flex-col gap-5">
        <canvas
          ref={canvasRef}
          className="w-full h-[290px] md:h-[360px] rounded-xl border border-hairline block"
        />

        {/* 2-Stage Optical Timeline Bar */}
        <div className="w-full max-w-[480px] mx-auto grid grid-cols-2 border border-hairline rounded-xl overflow-hidden bg-surface font-mono text-[11px]">
          <div
            className={`py-2.5 text-center border-r border-hairline transition-colors ${
              !done && activeStage === 0 ? "bg-plate text-cobalt font-medium" : "text-muted"
            }`}
          >
            {t.eyeStage1Label}
          </div>
          <div
            className={`py-2.5 text-center transition-colors ${
              !done && activeStage === 1 ? "bg-plate text-cobalt font-medium" : "text-muted"
            }`}
          >
            {t.eyeStage2Label}
          </div>
        </div>

        <p className="font-serif text-[18px] text-ink text-center">
          {done ? t.eyeDone : elapsed < 60 ? t.eyeStage1 : t.eyeStage2}
        </p>
        <p className="font-mono text-[11px] text-muted text-center tracking-wide">{t.eyeRule}</p>
      </div>

      <div className="pt-5 border-t border-hairline flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
        {done ? (
          <button
            type="button"
            onClick={() => onComplete(120)}
            className="h-[52px] px-7 rounded-[14px] bg-cobalt hover:bg-cobalt-hover text-white font-medium text-[15px] transition-colors"
          >
            {t.saveCompletedStep} →
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="h-[48px] px-6 rounded-xl border border-hairline-strong bg-surface text-ink hover:bg-plate font-medium text-[14px] transition-colors"
            >
              {paused ? t.resume : t.pause}
            </button>
            <button
              type="button"
              disabled={!canFinishEarly}
              onClick={() => onComplete(Math.max(1, elapsed))}
              className={[
                "h-[48px] px-6 rounded-xl font-medium text-[13px] transition-colors",
                canFinishEarly
                  ? "border border-cobalt bg-surface text-cobalt hover:bg-plate cursor-pointer"
                  : "border border-hairline bg-surface text-muted cursor-not-allowed",
              ].join(" ")}
            >
              {canFinishEarly ? t.finishStep : t.minEyeHint}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
