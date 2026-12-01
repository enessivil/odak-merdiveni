import React from "react";
import { UI_COPY } from "../data/i18n";
import { LangCode, ThemeMode } from "../types/ladder";
import { Logo } from "./Logo";

interface HeaderProps {
  lang: LangCode;
  theme: ThemeMode;
  onHome: () => void;
  onToggleLang: () => void;
  onToggleTheme: (e: React.MouseEvent) => void;
  onOpenSettings: () => void;
}

export function Header({
  lang,
  theme,
  onHome,
  onToggleLang,
  onToggleTheme,
  onOpenSettings,
}: HeaderProps) {
  const t = UI_COPY[lang];

  return (
    <header className="h-16 border-b border-hairline bg-canvas shrink-0">
      <div className="max-w-[1160px] h-full mx-auto px-5 md:px-10 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onHome}
          className="flex items-center gap-3 text-ink hover:opacity-85 transition-opacity py-2"
        >
          <Logo className="w-6 h-6 shrink-0" />
          <span className="font-serif text-[18px] tracking-[-0.01em]">{t.brand}</span>
        </button>

        <nav className="flex items-center gap-3.5 md:gap-5 font-mono text-[11px] uppercase tracking-[0.12em] text-pewter">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === "tr" ? "Switch to English" : "Türkçeye geç"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-hairline bg-surface hover:border-hairline-strong transition-colors duration-100"
          >
            <span className={lang === "tr" ? "text-ink font-medium" : "text-muted"}>TR</span>
            <span className="text-hairline-strong">/</span>
            <span className={lang === "en" ? "text-ink font-medium" : "text-muted"}>EN</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="hover:text-ink transition-colors duration-100 py-2"
          >
            {theme === "obsidian" ? t.themeToPaper : t.themeToObsidian}
          </button>

          <span className="h-3 w-px bg-hairline hidden sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenSettings}
            className="hover:text-ink transition-colors duration-100 py-2"
          >
            {t.settings}
          </button>
        </nav>
      </div>
    </header>
  );
}
