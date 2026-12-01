import React, { useEffect, useState } from "react";
import { UI_COPY } from "../data/i18n";
import { AnalyticsSummary, UserPreferences } from "../types/ladder";
import { Logo } from "./Logo";

interface SettingsDrawerProps {
  open: boolean;
  prefs: UserPreferences;
  isOnlineBackend: boolean;
  analytics: AnalyticsSummary | null;
  onUpdate: (patch: Partial<UserPreferences>) => void;
  onUpgradeAccount: (email: string, password: string) => Promise<boolean>;
  onLoginAccount: (email: string, password: string) => Promise<boolean>;
  onExport: () => void;
  onClear: () => void;
  onClose: () => void;
}

export function SettingsDrawer({
  open,
  prefs,
  isOnlineBackend,
  analytics,
  onUpdate,
  onUpgradeAccount,
  onLoginAccount,
  onExport,
  onClear,
  onClose,
}: SettingsDrawerProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountMsg, setAccountMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setAccountMsg(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const t = UI_COPY[prefs.lang];

  const handleAccountAction = async (mode: "upgrade" | "login", e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 8) {
      setAccountMsg({ ok: false, text: t.accountError });
      return;
    }
    setSubmitting(true);
    setAccountMsg(null);
    const ok =
      mode === "upgrade"
        ? await onUpgradeAccount(email.trim(), password)
        : await onLoginAccount(email.trim(), password);
    setSubmitting(false);
    setAccountMsg({ ok, text: ok ? t.accountSuccess : t.accountError });
    if (ok) {
      setPassword("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[410px] h-full bg-canvas border-l border-hairline p-6 md:p-7 flex flex-col justify-between overflow-y-auto gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-hairline">
            <div className="flex items-center gap-2.5">
              <Logo className="w-5 h-5 text-ink" />
              <h2 className="font-serif text-[20px] text-ink">{t.settingsTitle}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-pewter hover:text-ink py-1 px-2"
            >
              {t.close} ×
            </button>
          </div>

          <div className="px-3.5 py-2.5 rounded-xl bg-surface border border-hairline font-mono text-[11px] flex items-center gap-2 text-pewter">
            <span
              className={`w-2 h-2 rounded-full ${isOnlineBackend ? "bg-sage" : "bg-cobalt"}`}
            />
            <span>{isOnlineBackend ? t.modeCloud : t.modeOffline}</span>
          </div>

          {/* 7-Day Real Telemetry Card + Daily Activity Strip */}
          {analytics && (
            <div className="rounded-xl bg-surface border border-hairline p-4 space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {t.analyticsHeading}
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="border-r border-hairline pr-2">
                  <div className="text-[10px] text-muted">{t.totalSessions}</div>
                  <div className="text-[16px] text-ink tabular-nums mt-0.5">
                    {analytics.total_sessions}
                  </div>
                </div>
                <div className="pl-1">
                  <div className="text-[10px] text-muted">{t.focusMinutes}</div>
                  <div className="text-[16px] text-ink tabular-nums mt-0.5">
                    {analytics.total_focus_minutes.toFixed(1)}
                  </div>
                </div>
                <div className="border-r border-t border-hairline pt-2.5 pr-2">
                  <div className="text-[10px] text-muted">{t.avgPace}</div>
                  <div className="text-[15px] text-pewter tabular-nums mt-0.5">
                    {analytics.avg_wpm ? `${analytics.avg_wpm} ${t.wpmUnit}` : "—"}
                  </div>
                </div>
                <div className="border-t border-hairline pt-2.5 pl-1">
                  <div className="text-[10px] text-muted">{t.recallAccuracy}</div>
                  <div className="text-[15px] text-sage tabular-nums mt-0.5">
                    {analytics.recall_accuracy_pct !== null
                      ? `${analytics.recall_accuracy_pct}%`
                      : "—"}
                  </div>
                </div>
              </div>

              {analytics.recent_days && analytics.recent_days.length === 7 && (
                <div className="pt-3 border-t border-hairline">
                  <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted mb-2">
                    {t.last7Days}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 font-mono text-[10px]">
                    {analytics.recent_days.map((d) => {
                      const active = d.done_count > 0;
                      return (
                        <div
                          key={d.date}
                          title={`${d.date}: ${d.done_count}/7`}
                          className={[
                            "h-10 rounded-lg border flex flex-col items-center justify-center tabular-nums",
                            active
                              ? "border-sage bg-sage-soft text-sage font-medium"
                              : "border-hairline bg-canvas text-muted",
                          ].join(" ")}
                        >
                          <span>{d.label}</span>
                          <span className="text-[9px] opacity-80">{d.done_count}/7</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Preferences */}
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-[14px] text-ink">{t.previewLabel}</span>
              <input
                type="checkbox"
                checked={prefs.preview_mode}
                onChange={(e) => onUpdate({ preview_mode: e.target.checked })}
                className="w-4 h-4 accent-cobalt"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-[14px] text-ink">{t.reducedMotionLabel}</span>
              <input
                type="checkbox"
                checked={prefs.reduced_motion}
                onChange={(e) => onUpdate({ reduced_motion: e.target.checked })}
                className="w-4 h-4 accent-cobalt"
              />
            </label>

            <div className="pt-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted mb-2">
                {t.fontSizeLabel}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(["normal", "large"] as const).map((scale) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onUpdate({ font_scale: scale })}
                    className={`h-11 rounded-xl border text-[14px] transition-colors ${
                      prefs.font_scale === scale
                        ? "border-cobalt bg-surface text-ink font-medium"
                        : "border-hairline text-pewter hover:text-ink"
                    }`}
                  >
                    {scale === "normal" ? t.normal : t.large}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts Reference */}
          <div className="pt-4 border-t border-hairline space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t.shortcutsHeading}
            </div>
            <div className="space-y-1.5 text-[12px] text-pewter">
              {[
                ["Enter", t.scStart],
                ["Space", t.scSpace],
                ["1 – 3", t.scChoice],
                ["↑ / ↓", t.scPara],
                ["Esc", t.scEsc],
              ].map(([keyLabel, desc]) => (
                <div key={keyLabel} className="flex items-center justify-between gap-3">
                  <span>{desc}</span>
                  <kbd className="font-mono text-[10px] px-2 py-0.5 rounded bg-surface border border-hairline text-ink shrink-0">
                    {keyLabel}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Optional Cloud Sync Account (shown when FastAPI backend is reachable) */}
          {isOnlineBackend && (
            <form
              onSubmit={(e) => handleAccountAction("upgrade", e)}
              className="pt-4 border-t border-hairline space-y-2.5"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {t.cloudAccountHeading}
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                className="w-full h-11 px-3 rounded-lg bg-surface border border-hairline focus:border-cobalt outline-none text-[16px] sm:text-[13px] text-ink"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full h-11 px-3 rounded-lg bg-surface border border-hairline focus:border-cobalt outline-none text-[16px] sm:text-[13px] text-ink"
              />
              {accountMsg && (
                <p
                  className={`font-mono text-[11px] ${
                    accountMsg.ok ? "text-sage" : "text-terra"
                  }`}
                >
                  {accountMsg.text}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-[12px] font-medium transition-colors disabled:opacity-50"
                >
                  {t.upgradeBtn}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={(e) => handleAccountAction("login", e)}
                  className="h-10 rounded-lg border border-hairline-strong bg-surface hover:bg-plate text-ink text-[12px] font-medium transition-colors disabled:opacity-50"
                >
                  {t.loginBtn}
                </button>
              </div>
            </form>
          )}

          {/* Legal & Privacy Transparency Notice (KVKK & GitHub Pages) */}
          <div className="pt-4 border-t border-hairline space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t.legalHeading}
            </div>
            <p className="text-[12px] leading-relaxed text-pewter">{t.legalBody}</p>
          </div>
        </div>

        {/* KVKK Privacy Controls */}
        <div className="pt-5 border-t border-hairline flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onExport}
            className="w-full h-11 rounded-xl border border-hairline-strong bg-surface text-ink hover:bg-plate text-[13px] font-medium transition-colors"
          >
            {t.exportData}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onClear();
            }}
            className={`w-full h-11 rounded-xl border text-[13px] font-medium transition-colors ${
              confirmReset
                ? "border-terra bg-terra text-white"
                : "border-hairline text-terra hover:bg-surface"
            }`}
          >
            {confirmReset ? t.resetConfirm : t.resetData}
          </button>
        </div>
      </div>
    </div>
  );
}
