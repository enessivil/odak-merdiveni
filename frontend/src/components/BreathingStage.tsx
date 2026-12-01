import { useEffect, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { audioEngine } from "../services/audioEngine";
import { AmbientMode, LadderStep, LangCode } from "../types/ladder";

interface BreathingStageProps {
  step: LadderStep;
  lang: LangCode;
  initialAmbient: AmbientMode;
  initialVolume: number;
  reducedMotion: boolean;
  previewMode: boolean;
  shortcutsDisabled: boolean;
  onAmbientChange: (mode: AmbientMode) => void;
  onVolumeChange: (volume: number) => void;
  onBack: () => void;
  onComplete: (durationSec: number) => void;
}

const CYCLE = [
  { key: "inhale" as const, dur: 4, scale: 1.14, rot: 12 },
  { key: "hold" as const, dur: 4, scale: 1.14, rot: 22.5 },
  { key: "exhale" as const, dur: 6, scale: 0.88, rot: 0 },
];

const CYCLE_TOTAL_SEC = 14;
const DIAL_RADIUS = 184;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

export function BreathingStage({
  step,
  lang,
  initialAmbient,
  initialVolume,
  reducedMotion,
  previewMode,
  shortcutsDisabled,
  onAmbientChange,
  onVolumeChange,
  onBack,
  onComplete,
}: BreathingStageProps) {
  const t = UI_COPY[lang];
  const [remaining, setRemaining] = useState(step.duration_sec);
  const [cadence, setCadence] = useState({ phaseIdx: 0, phaseLeft: CYCLE[0].dur });
  const [paused, setPaused] = useState(false);
  const [ambient, setAmbient] = useState(initialAmbient);
  const [volume, setVolume] = useState(initialVolume);

  const elapsed = step.duration_sec - remaining;
  const completedCycles = Math.floor(elapsed / CYCLE_TOTAL_SEC);
  const isFinished = remaining === 0;
  const canFinishEarly = previewMode || elapsed >= CYCLE_TOTAL_SEC;

  useEffect(() => {
    if (!paused && !isFinished) {
      audioEngine.start(ambient, volume);
    } else {
      audioEngine.stop();
    }
    return () => audioEngine.stop();
  }, [ambient, paused, isFinished]);

  useEffect(() => {
    if (paused || isFinished) return;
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
  }, [paused, isFinished]);

  useEffect(() => {
    if (shortcutsDisabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.stop();
        onBack();
        return;
      }
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (tag === "INPUT" || tag === "BUTTON") return;
      if (e.code === "Space" && !isFinished) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFinished, onBack, shortcutsDisabled]);

  const phase = CYCLE[cadence.phaseIdx];
  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  const phaseProgress = isFinished ? 1 : (phase.dur - cadence.phaseLeft) / phase.dur;
  const arcOffset = DIAL_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, phaseProgress)));

  const selectNoise = (mode: AmbientMode) => {
    setAmbient(mode);
    onAmbientChange(mode);
  };

  const handleVolume = (nextVol: number) => {
    setVolume(nextVol);
    audioEngine.setVolume(nextVol);
    onVolumeChange(nextVol);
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

        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span className="hidden sm:inline text-[11px] text-muted">
            {String(completedCycles).padStart(2, "0")} {t.cyclesDone}
          </span>
          <span className="text-[13px] text-ink">
            {mins}:{secs}
          </span>
        </div>
      </div>

      {/* Swiss 72-Tick Chronometer + Cobalt Phase Arc + Interlocking Kündekari 8-Point Hairline Stars */}
      <div className="flex flex-col items-center justify-center my-6 sm:my-8">
        <div className="relative w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 380 380" fill="none">
            <circle cx="190" cy="190" r={DIAL_RADIUS} stroke="var(--hairline)" strokeWidth="1" />
            {/* Crisp 1.5px cobalt / sage phase progress arc */}
            <circle
              cx="190"
              cy="190"
              r={DIAL_RADIUS}
              stroke={isFinished ? "var(--accent-sage)" : "var(--accent-cobalt)"}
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
                reducedMotion || isFinished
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
                stroke={isFinished ? "var(--accent-sage)" : "var(--accent-cobalt)"}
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
            {isFinished ? (
              <>
                <div className="font-mono text-[34px] leading-none text-sage">✓</div>
                <div className="font-serif italic text-[20px] text-ink mt-1.5">{t.completed}</div>
              </>
            ) : (
              <>
                <div className="font-mono text-[44px] leading-none text-ink tabular-nums">
                  0{cadence.phaseLeft}
                </div>
                <div className="font-serif italic text-[21px] text-ink mt-1.5">
                  {t[phase.key]}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Calm completion message OR 4-4-6 Rhythm Segments */}
        {isFinished ? (
          <p className="font-serif text-[19px] text-ink text-center max-w-[44ch] mt-6">
            {t.breathingDone}
          </p>
        ) : (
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
        )}
      </div>

      {/* Acoustic & Playback Control Dock */}
      <div className="pt-5 border-t border-hairline flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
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

          {ambient !== "silent" && !isFinished && (
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-hairline bg-surface font-mono text-[10px] text-muted">
              <span>{t.noiseVolume}</span>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => handleVolume(Number(e.target.value) / 100)}
                className="w-20 accent-cobalt cursor-pointer"
                aria-label={t.noiseVolume}
              />
              <span className="tabular-nums text-pewter w-7 text-right">
                {Math.round(volume * 100)}%
              </span>
            </label>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          {isFinished ? (
            <button
              type="button"
              onClick={() => onComplete(step.duration_sec)}
              className="w-full md:w-auto h-[52px] px-7 rounded-[14px] bg-cobalt hover:bg-cobalt-hover text-white text-[15px] font-medium transition-colors"
            >
              {t.saveCompletedStep} →
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="flex-1 md:flex-none h-[48px] px-5 rounded-xl border border-hairline-strong bg-surface text-ink hover:bg-plate text-[14px] font-medium transition-colors"
              >
                {paused ? t.resume : t.pause}
              </button>
              <button
                type="button"
                disabled={!canFinishEarly}
                onClick={() => {
                  audioEngine.stop();
                  onComplete(Math.max(1, elapsed));
                }}
                className={[
                  "flex-1 md:flex-none h-[48px] px-5 rounded-xl text-[13px] font-medium transition-colors",
                  canFinishEarly
                    ? "border border-cobalt bg-surface text-cobalt hover:bg-plate cursor-pointer"
                    : "border border-hairline bg-surface text-muted cursor-not-allowed",
                ].join(" ")}
              >
                {canFinishEarly ? t.finishStep : t.minCycleHint}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
