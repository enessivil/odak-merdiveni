/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Instrument Serif", "Newsreader", "Georgia", "serif"],
        serif: ["Newsreader", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        plate: "var(--bg-plate)",
        ink: "var(--ink-primary)",
        pewter: "var(--ink-secondary)",
        muted: "var(--ink-muted)",
        hairline: "var(--hairline)",
        "hairline-strong": "var(--hairline-strong)",
        cobalt: "var(--accent-cobalt)",
        "cobalt-hover": "var(--accent-cobalt-hover)",
        sage: "var(--accent-sage)",
        "sage-soft": "var(--accent-sage-soft)",
        terra: "var(--accent-terra)",
      },
    },
  },
  plugins: [],
};
