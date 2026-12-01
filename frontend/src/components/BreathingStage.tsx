import { useEffect, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { audioEngine } from "../services/audioEngine";
import { AmbientMode, LadderStep, LangCode } from "../types/ladder";

interface BreathingStageProps {
  step: LadderStep;
  lang: LangCode;
  initialAmbient: AmbientMode;
  reducedMotion: boolean;
  onAmbientChange: (mode: AmbientMode) => void;
  onBack: () => void;
  onComplete: (durationSec: number) => void;
}

const CYCLE = [
  { key: "inhale" as const, dur: 4, scale: 1.14, rot: 12 },
  { key: "hold" as const, dur: 4, scale: 1.14, rot: 22.5 },
  { key: "exhale" as const, dur: 6, scale: 0.88, rot: 0 },
];

const DIAL_RADIUS = 184;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

export function BreathingStage({
  step,
  lang,
  initialAmbient,
  reducedMotion,
  onAmbientChange,
  onBack,
  onComplete,
}: BreathingStageProps) {
  const t = UI_COPY[lang];
  const [remaining, setRemaining] = useState(step.duration_sec);
  const [cadence, setCadence] = useState({ phaseIdx: 0, phaseLeft: CYCLE[0].dur });
  const [paused, setPaused] = useState(false);
  const [ambient, setAmbient] = useState(initialAmbient);

  useEffect(() => {
    if (!paused) {
      audioEngine.start(ambient);
    } else {
      audioEngine.stop();
    }
    return () => audioEngine.stop();
  }, [ambient, paused]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
      setCadence((prev) => {
        if (prev.phaseLeft <= 1) {
          const nextIdx = (prev.phaseIdx + 1) % CYCLE.length;
          return { phaseIdx: nextIdx, phaseLeft: CYCLE[nextIdx].dur };
        }
        return { phaseIdx: prev.phaseIdx, phaseLeft: prev.phaseLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (remaining === 0) {
      audioEngine.stop();
      onComplete(step.duration_sec);
    }
  }, [remaining, onComplete, step.duration_sec]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.stop();
        onBack();
        return;
      }
      if (e.code === "Space" && document.activeElement === document.body) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  const phase = CYCLE[cadence.phaseIdx];
  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  const phaseProgress = (phase.dur - cadence.phaseLeft + 1) / phase.dur;
  const arcOffset = DIAL_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, phaseProgress)));

  const selectNoise = (mode: AmbientMode) => {
    setAmbient(mode);
    onAmbientChange(mode);
  };

  return (
    <div className="max-w-[920px] w-full mx-auto px-5 md:px-10 py-8 flex-1 flex flex-col justify-between view-enter">
      <div className="flex items-center justify-between pb-6 border-b border-hairline">
        <button
          type="button"
          onClick={() => {
            audioEngine.stop();
            onBack();
          }}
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

      {/* Swiss 72-Tick Chronometer + Cobalt Phase Arc + Interlocking Kündekari 8-Point Hairline Stars */}
      <div className="flex flex-col items-center justify-center my-8">
        <div className="relative w-[300px] h-[300px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 380 380" fill="none">
            <circle cx="190" cy="190" r={DIAL_RADIUS} stroke="var(--hairline)" strokeWidth="1" />
            {/* Crisp 1.5px cobalt phase progress arc */}
            <circle
              cx="190"
              cy="190"
              r={DIAL_RADIUS}
              stroke="var(--accent-cobalt)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={DIAL_CIRCUMFERENCE}
              strokeDashoffset={arcOffset}
              transform="rotate(-90 190 190)"
              style={{
                transition: reducedMotion ? "none" : "stroke-dashoffset 850ms linear",
              }}
            />
            <g>
              {ticks.map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const major = deg % 30 === 0;
                const r1 = major ? 171 : 177;
                const r2 = 183;
                return (
                  <line
                    key={deg}
                    x1={190 + Math.cos(rad) * r1}
                    y1={190 + Math.sin(rad) * r1}
                    x2={190 + Math.cos(rad) * r2}
                    y2={190 + Math.sin(rad) * r2}
                    stroke={major ? "var(--ink-secondary)" : "var(--hairline-strong)"}
                    strokeWidth={major ? "1.25" : "0.75"}
                  />
                );
              })}
            </g>
            <g
              style={
                reducedMotion
                  ? { transformOrigin: "190px 190px" }
                  : {
                      transformOrigin: "190px 190px",
                      transform: `scale(${phase.scale}) rotate(${phase.rot}deg)`,
                      transition: `transform ${phase.dur === 6 ? 1200 : 900}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                    }
              }
            >
              <rect
                x="110"
                y="110"
                width="160"
                height="160"
                stroke="var(--ink-primary)"
                strokeWidth="1.2"
                strokeOpacity="0.8"
              />
              <rect
                x="110"
                y="110"
                width="160"
                height="160"
                transform="rotate(45 190 190)"
                stroke="var(--accent-cobalt)"
                strokeWidth="1.25"
              />
            </g>
            <circle
              cx="190"
              cy="190"
              r="84"
              fill="var(--bg-surface)"
              stroke="var(--hairline)"
              strokeWidth="1"
            />
          </svg>

          <div className="relative z-10 text-center">
            <div className="font-mono text-[44px] leading-none text-ink tabular-nums">
              0{cadence.phaseLeft}
            </div>
            <div className="font-serif italic text-[21px] text-ink mt-1.5">{t[phase.key]}</div>
          </div>
        </div>

        {/* 4-4-6 Rhythm Segments */}
        <div className="w-full max-w-[440px] grid grid-cols-3 border border-hairline rounded-xl overflow-hidden bg-surface mt-6 font-mono text-[11px]">
          {CYCLE.map((c, idx) => {
            const active = idx === cadence.phaseIdx;
            return (
              <div
                key={c.key}
                className={`py-2.5 text-center border-r last:border-r-0 border-hairline transition-colors ${
                  active ? "bg-plate text-ink" : "text-muted"
                }`}
              >
                <div className={active ? "text-cobalt font-medium" : ""}>{t[c.key]}</div>
                <div className="tabular-nums mt-0.5">
                  {c.dur} {t.sec.toLowerCase()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Acoustic & Playback Control Dock */}
      <div className="pt-5 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-xl border border-hairline bg-surface font-mono text-[11px]">
          {(["silent", "pink", "brown"] as AmbientMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectNoise(m)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                ambient === m
                  ? "bg-plate text-ink border border-hairline-strong"
                  : "text-pewter hover:text-ink"
              }`}
            >
              {m === "silent" ? t.silent : m === "pink" ? t.pinkNoise : t.brownNoise}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex-1 sm:flex-none h-[48px] px-5 rounded-xl border border-hairline-strong bg-surface text-ink hover:bg-plate text-[14px] font-medium transition-colors"
          >
            {paused ? t.resume : t.pause}
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.stop();
              onComplete(Math.max(1, step.duration_sec - remaining));
            }}
            className="flex-1 sm:flex-none h-[48px] px-5 rounded-xl bg-cobalt hover:bg-cobalt-hover text-white text-[14px] font-medium transition-colors"
          >
            {t.finishStep}
          </button>
        </div>
      </div>
    </div>
  );
}
