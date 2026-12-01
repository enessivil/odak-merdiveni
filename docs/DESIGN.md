# Odak Merdiveni — Bilimsel Tasarım Sistemi (v1.0)

**Design System Classification:** Precision Cognitive Instrument & Editorial Reading Sanctuary  
**Marka Amblemi:** `01 · Yükseliş Çizgisi` — Üç kademeli diyagonal yükselen mimari çizgi (`stroke-width: 1.5`) ve zirvede tek izole İznik Kobaltı (`#2563EB`) odak noktası.  
**Primary Mode:** Pure AMOLED Obsidian (`#000000`)  
**Daylight Twin Mode:** Warm Archival Paper (`#F5F3EE`)  
**UI Language:** Natural, dignified Turkish (`tr-TR`) with seamless `TR / EN` toggle support.

---

## 1. Design Philosophy & Visual Ethos

Odak Merdiveni is a progressive cognitive training instrument designed to counteract brain fog and rebuild sustained attention across seven sequential stages (reading, paced breathing, and visual gaze focus).

- **Instrument, Not a SaaS App:** Every pixel feels machined, calm, and purposeful—inspired by Dieter Rams (Braun instruments), Linear's razor-sharp obsidian craft, Aesop's editorial restraint, and Anatolian Selçuklu Kündekari architectural geometry.
- **Radical Quietness:** Users arrive with fragmented attention and cognitive fatigue. The interface acts as a sensory decompression chamber.
- **Honest Craftsmanship:** Zero fake gamification, zero dopamine manipulation, zero pseudoscience. Progress is communicated strictly through real, quiet telemetry (elapsed focus time, words-per-minute reading pace, completed rungs, and recall accuracy).

---

## 2. Scientific UX & Cognitive Psychology Laws

1. **Cognitive Fluency:** Zero animated or blurred backgrounds behind text; maximum figure-ground clarity.
2. **Hick's Law & Choice Restraint:** One singular focal action per viewport. No multi-button clutter or bottom tab navigation bars.
3. **Von Restorff Isolation Effect:** Reserve İznik Cobalt (`#2563EB` / `#1D4ED8`) exclusively for the single primary CTA and active rung indicator.
4. **Negative Space Discipline:** Maintain 40%–60% open negative space across desktop and reading views.
5. **Fitts's Law & Ergonomics:** Minimum 48px touch targets; primary CTAs are 52px–54px tall.
6. **Optical Comfort & WCAG 2.2 AA/AAA:** Minimum 4.5:1 text contrast. On pure `#000000` AMOLED surfaces, use Warm Alabaster (`#ECE9E2`) instead of `#FFFFFF` to prevent optical halation.
7. **Doherty Threshold Motion (< 400 ms):** Micro-interactions respond in 80–100 ms; view transitions in 220–260 ms (`cubic-bezier(0.22, 1, 0.36, 1)`); circular theme reveal completes in 320 ms. Full `prefers-reduced-motion` support is mandatory.

---

## 3. Dual Signature Color System (60-30-10 Rule)

### Theme A (Default): Pure AMOLED Obsidian

| Role | Token | Hex | Strict Usage |
| --- | --- | --- | --- |
| 60% Canvas | `--bg-canvas` | `#000000` | Primary viewport ground |
| 30% Surface | `--bg-surface` | `#0B0B0D` | Recessed matte basalt plates |
| 30% Plate | `--bg-plate` | `#121216` | Hover states, segmented tracks, keycaps |
| 30% Hairline | `--hairline` | `#1D1D22` | Structural 1px architectural dividers & rails |
| 30% Hairline Strong | `--hairline-strong` | `#2B2B33` | Active borders and watch dial ticks |
| 30% Ink Primary | `--ink-primary` | `#ECE9E2` | Warm Alabaster headings & reading passages |
| 30% Ink Secondary | `--ink-secondary` | `#8E9099` | Muted Pewter descriptions & metadata |
| 30% Ink Muted | `--ink-muted` | `#5C5E68` | Locked steps, shortcut hints, footnotes |
| 10% Signal Primary | `--accent-cobalt` | `#2563EB` | Singular primary CTA & active rung |
| 10% Signal Hover | `--accent-cobalt-hover` | `#3B82F6` | Primary CTA hover |
| Semantic Success | `--accent-sage` | `#2E8B63` | Verdigris Sage completed rungs & verified answers |
| Semantic Success Bg | `--accent-sage-soft` | `#091811` | Verified correct option plate fill |
| Semantic Retry | `--accent-terra` | `#C95046` | Non-punitive muted terracotta retry state |

### Theme B (Daylight Twin): Warm Archival Paper

| Role | Token | Hex | Strict Usage |
| --- | --- | --- | --- |
| 60% Canvas | `--bg-canvas` | `#F5F3EE` | Warm archival vellum ground |
| 30% Surface | `--bg-surface` | `#FFFFFF` | Elevated crisp paper plates |
| 30% Plate | `--bg-plate` | `#EBE8E0` | Segmented tracks and keycaps |
| 30% Hairline | `--hairline` | `#DFDCD3` | Structural 1px dividers & rails |
| 30% Hairline Strong | `--hairline-strong` | `#C8C4B8` | Active borders & dial ticks |
| 30% Ink Primary | `--ink-primary` | `#141413` | Deep carbon archival ink |
| 30% Ink Secondary | `--ink-secondary` | `#52514C` | Secondary editorial copy |
| 30% Ink Muted | `--ink-muted` | `#7A7870` | Locked states & footnotes |
| 10% Signal Primary | `--accent-cobalt` | `#1D4ED8` | Deep İznik Cobalt CTA & active rung |
| 10% Signal Hover | `--accent-cobalt-hover` | `#1E40AF` | Primary CTA hover |
| Semantic Success | `--accent-sage` | `#1F6F4E` | Botanical verdigris completion states |
| Semantic Success Bg | `--accent-sage-soft` | `#E6F4EC` | Verified correct option fill |
| Semantic Retry | `--accent-terra` | `#B43C33` | Calm muted terracotta retry feedback |

---

## 4. Typography & Geometry Rules

- **Editorial Headings & Reading Sanctuary:** `Newsreader` (reading passages: 19–21px standard / 22–24px large, `line-height: 1.85`, max measure `60ch`, strictly `text-align: left` — never justified).
- **UI & Controls:** `Inter` (14–15px).
- **Telemetry, Indices & Timers:** `JetBrains Mono` with `font-variant-numeric: tabular-nums`.
- **Zero Drop Shadows:** `box-shadow: none` globally; depth relies strictly on matte tonal contrast and 1px hairlines.
- **Controlled Curvature:** Primary CTAs and option plates use `14px` radius; cards/drawers `12px`; dividers/rails `0px`.

---

## 5. The 7 Canonical Steps (TR / EN)

1. `01` · **Bir Cümle** (`15 sn`) / One Sentence (`15s`)
2. `02` · **Bir Paragraf** (`1 dk`) / One Paragraph (`1m`)
3. `03` · **Bir Sayfa** (`3 dk`) / One Page (`3m`)
4. `04` · **Uzun Metin** (`5 dk`) / Long Text (`5m`)
5. `05` · **Nefes Meditasyonu** (`3 dk`) / Breath Meditation (`3m`) — 72-tick Swiss chronometer + interlocking 8-point Kündekari hairline stars + Web Audio pink/brown noise
6. `06` · **Derin Meditasyon** (`6 dk`) / Deep Meditation (`6m`)
7. `07` · **Göz Odağı** (`2 dk`) / Gaze Focus (`2m`) — Retina DPR Canvas smooth pursuit & near-far accommodation + 20-20-20 rule

---

## 6. Strict Anti-Cliché Quarantine

- No Material Design card soup or nested cards-inside-cards.
- No bottom tab bars, avatar circles, notification bells, fire/flame streak icons, confetti, or fake XP/points.
- No glassmorphism (`backdrop-blur`), neon glows, drop shadows, or purple-to-blue gradients.
- No justified reading text.
- No pseudoscience claims (never mention "432 Hz", "brainwave healing", or "clinical treatment").
