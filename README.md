<div align="center">

# Odak Merdiveni / Focus Ladder

[![Odak Merdiveni Vitrin Kapak Görseli](./assets/banner.png)](https://enessivil.github.io/odak-merdiveni/)

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2563EB?style=for-the-badge&logoColor=white)](https://enessivil.github.io/odak-merdiveni/)
[![Deploy Pages](https://img.shields.io/github/actions/workflow/status/enessivil/odak-merdiveni/deploy-pages.yml?branch=main&label=Pages&style=for-the-badge&color=111111)](https://github.com/enessivil/odak-merdiveni/actions/workflows/deploy-pages.yml)
[![CI Status](https://img.shields.io/github/actions/workflow/status/enessivil/odak-merdiveni/ci.yml?branch=main&label=CI_%26_Tests&style=for-the-badge&color=111111)](https://github.com/enessivil/odak-merdiveni/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/enessivil/odak-merdiveni/codeql.yml?branch=main&label=CodeQL&style=for-the-badge&color=111111)](https://github.com/enessivil/odak-merdiveni/actions/workflows/codeql.yml)
[![Latest Release](https://img.shields.io/github/v/release/enessivil/odak-merdiveni?style=for-the-badge&color=111111)](https://github.com/enessivil/odak-merdiveni/releases/latest)
[![Offline PWA](https://img.shields.io/badge/PWA-100%25_Offline-2E8B63?style=for-the-badge)](https://enessivil.github.io/odak-merdiveni/)
[![Zero CDN](https://img.shields.io/badge/External_CDN-Zero-111111?style=for-the-badge)](./SECURITY.md)
[![MIT License](https://img.shields.io/github/license/enessivil/odak-merdiveni?style=for-the-badge&color=111111)](./LICENSE)

**[🇹🇷 Türkçe](#-türkçe) • [🇬🇧 English](#-english)**

</div>

---

## 🇹🇷 Türkçe

**Odak Merdiveni**, beyin sisi ve parçalanmış dikkatle mücadele etmek için bilişsel psikoloji ve HCI ilkeleriyle tasarlanmış; sahte oyunlaştırma, reklam ve dış CDN bağımlılığı barındırmayan **7 basamaklı progresif odak, okuma, nefes ve göz odağı enstrümanıdır**. GitHub Pages üzerinde %100 sunucusuz çevrimdışı PWA olarak çalışır; Docker ile ayağa kaldırıldığında **FastAPI + PostgreSQL 16** tam yığın mimarisine otomatik bağlanır.

🌐 **Canlı Uygulama:** **[https://enessivil.github.io/odak-merdiveni/](https://enessivil.github.io/odak-merdiveni/)**

### Öne Çıkan Özellikler (v1.0.0)

- **Enstrüman Tasarım Sistemi (`DESIGN.md`):** Saf AMOLED Gece (`#000000`, optik halasyonu önleyen `#ECE9E2` kırık beyaz metin), `1px` yapısal sınır çizgileri, tek izole İznik Kobaltı (`#2563EB`) vurgu aksiyonu ve 320 ms dairesel geçişli **Gündüz Kâğıdı (`#F5F3EE`)** ikiz teması.
- **7 Kademeli Progresif Akış:** `01 Bir Cümle (15 sn)` → `02 Bir Paragraf (1 dk)` → `03 Bir Sayfa (3 dk)` → `04 Uzun Metin (5 dk)` → `05 Nefes Meditasyonu (3 dk)` → `06 Derin Meditasyon (6 dk)` → `07 Göz Odağı (2 dk)`.
- **Paragraf Odaklı Sessiz Okuma & Dürüst Telemetri:** Maksimum `60ch` sola dayalı editoryal okuma sütunu, çok paragraflı metinlerde `↑`/`↓` tuşlarıyla çalışan **Paragraf Odağı**, gerçekçi okuma eşiği koruması (`K/DK`) ve dürüst **ilk-deneme kavrama doğruluğu** kaydı.
- **72 Çizgili Kündekari Nefes Kadranı & Web Audio DSP:** İsviçre kronometre kadranı, kobalt faz ilerleme yayı, iç içe 8 köşeli Kündekari yıldız geometrisi ve tarayıcı içinde yerel sentezlenen **Pembe / Kahverengi Gürültü** + canlı ses fader'ı (sözdebilim frekansları yok).
- **Retina DPR Göz Odağı Kalibrasyonu:** 1. aşamada kesikli Bernoulli sonsuzluk eğrisi görsel takibi, 2. aşamada yakın-uzak odak referans çemberleri ve **20-20-20** görsel ergonomi rehberi.
- **Adaptif Zorluk & Ateşman Okunabilirlik Motoru:** Son 7 günlük kavrama başarısına göre otomatik `Seviye 01 → 02` metin yükseltmesi, yerel saat dilimli seri (`streak`) + 1 günlük dondurma (`freeze`) koruması ve Ateşman (1997) Türkçe okunabilirlik puanlaması.
- **Çift Modlu Mimari (`Offline PWA` ↔ `Full-Stack API`):** `VITE_API_URL` boşken %100 yerel (`localStorage` + `sw.js`); tanımlıyken anonim JWT oturumuyla FastAPI + SQLAlchemy 2.0 Async + PostgreSQL sunucusuna otomatik senkronizasyon.
- **Sıfır Dış CDN & Sertleştirilmiş CSP:** Fontlar (`Instrument Serif`, `Newsreader`, `Inter`, `JetBrains Mono`) yerel WOFF2 olarak gömülüdür; sıkı `Content-Security-Policy`, CI içi otomatik DOM-XSS / Sıfır-CDN denetimi ve **CodeQL** statik güvenlik analizi aktiftir.

### Ekran Görüntüleri

| 01 · AMOLED Gece Ana Ekranı (55/45 Düzen) | 02 · Gündüz Kâğıdı İkiz Teması |
| :---: | :---: |
| ![AMOLED Gece Ana Ekranı](./assets/01-amoled-home.png) | ![Gündüz Kâğıdı Ana Ekranı](./assets/02-paper-home.png) |
| **03 · Kündekari 72 Çizgili Nefes Enstrümanı** | **04 · Retina Bernoulli Göz Odağı** |
| ![Kündekari Nefes Enstrümanı](./assets/03-kundekari-breathing.png) | ![Retina Göz Odağı](./assets/04-gaze-focus.png) |

### Sistem Mimarisi

```mermaid
flowchart LR
    User["Tarayıcı / Offline PWA<br/>React 18 + TS + Tailwind + WOFF2"]
    Adapter["LadderAdapter<br/>(repository.ts)"]
    Local["LocalStorage + Service Worker<br/>%100 Sunucusuz Mod (GitHub Pages)"]
    Nginx["Nginx Reverse Proxy (:8080)<br/>Gzip · Immutable Cache · Strict CSP"]
    API["FastAPI + SQLAlchemy 2.0 Async (:8000)<br/>JWT · bcrypt · Ateşman & Adaptif Motor"]
    DB[("PostgreSQL 16<br/>Alembic Migrations")]

    User --> Adapter
    Adapter -- "VITE_API_URL boş / ağ yok" --> Local
    Adapter -- "VITE_API_URL tanımlı" --> Nginx
    Nginx --> API
    API --> DB
```

### Hızlı Kurulum & Çalıştırma

**1. Tek Komutla Full-Stack (Docker: PostgreSQL 16 + FastAPI + Nginx)**
```bash
cp .env.example .env
docker compose up --build
# Web Arayüzü: http://localhost:8080  |  OpenAPI Docs: http://localhost:8000/docs
```

**2. Sadece Frontend (Çevrimdışı PWA / GitHub Pages Modu)**
```bash
cd frontend
npm ci
npm run dev       # http://localhost:5173
npm test          # Vitest birim & uçtan uca akış testleri
npm run build     # Strict TypeScript + Vite üretim derlemesi
```

**3. Backend Geliştirme, Migrasyon & Güvenlik Kapısı**
```bash
python scripts/verify_security.py   # CSP, DOM-XSS ve Sıfır-CDN denetimi
cd backend
python -m venv .venv && .venv\Scripts\activate   # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
pytest -v
```

### Klavye Kısayolları & REST API (`/api/v1`)

| Tuş | İşlev | Metot & Uç Nokta | Açıklama |
| --- | --- | --- | --- |
| `Enter` | Aktif basamağı başlat / Sonraki adım | `GET /health` · `/health/ready` | Servis sağlığı ve DB hazırlık kontrolü |
| `Space` | Okumayı bitir / Nefes & Göz duraklat | `POST /api/v1/auth/anonymous` | Sıfır sürtünmeli anonim JWT oturumu |
| `1` – `3` | Hatırlama seçeneğini işaretle | `POST /api/v1/auth/upgrade` · `/login` | E-posta + parola yükseltme ve giriş |
| `↑` / `↓` | Paragraf Odağı arası geçiş | `GET /api/v1/ladder/today` | Adaptif seviyeye uygun 7 basamak planı |
| `Esc` | Merdivene dön / Çekmeceyi kapat | `POST /api/v1/sessions` | Oturum, WPM, seri ve seviye güncelleme |
| — | — | `GET /api/v1/analytics/summary` | 7 günlük odak, WPM ve kavrama özeti |
| — | — | `GET` · `PUT /api/v1/settings` | Tema, dil, ses ve ölçek senkronizasyonu |
| — | — | `GET /privacy/export` · `DELETE /privacy/account` | KVKK JSON dışa aktarım & kalıcı silme |

### Gizlilik, KVKK & Yasal Uyarı

- **Sıfır Veri İletimi (Çevrimdışı Mod):** GitHub Pages sürümünde tüm ilerleme, ayar ve istatistikler yalnızca tarayıcınızın yerel depolama alanında (`localStorage`) tutulur; hiçbir dış sunucuya, font CDN'ine veya analitik servisine veri gönderilmez. **Ayarlar → Tüm Verileri Temizle** ile tek dokunuşta sıfırlanır. *(Not: Statik barındırıcı olan GitHub Pages, altyapı güvenliği amacıyla standart ziyaretçi IP kayıtları tutabilir.)*
- **KVKK & Veri Taşınabilirliği:** Hem çevrimdışı hem de kendi barındırdığınız Full-Stack modunda tüm verilerinizi tek tıkla JSON formatında indirebilir ve hesabınızı kalıcı olarak silebilirsiniz.
- **Tıbbi Sorumluluk Sınırı:** Odak Merdiveni bilimsel bilişsel akıcılık ve okuma/nefes egzersizi ilkeleriyle tasarlanmış bir odaklanma aracıdır; **tıbbi tanı, psikoterapi veya klinik tedavi yerine geçmez**.
- **Açık Kaynak & Lisans:** MIT Lisansı altında "olduğu gibi" (*as-is*) sunulmaktadır. Tasarım kuralları için [docs/DESIGN.md](./docs/DESIGN.md), üretim standartları için [docs/PRODUCTION_PLAYBOOK.md](./docs/PRODUCTION_PLAYBOOK.md) belgelerine bakabilirsiniz.

---

## 🇬🇧 English

**Focus Ladder (Odak Merdiveni)** is a privacy-first, **7-rung progressive cognitive training instrument** built to counter brain fog and fragmented attention through calm reading, comprehension recall, paced breathing, and smooth-pursuit visual exercises — with zero gamification bloat, zero ads, and zero external CDN requests. It runs **100% serverless & offline** as a PWA on GitHub Pages, and seamlessly upgrades to a **FastAPI + PostgreSQL 16** full-stack architecture via Docker.

🌐 **Try Live:** **[https://enessivil.github.io/odak-merdiveni/](https://enessivil.github.io/odak-merdiveni/)**

### Key Features (v1.0.0)

- **Precision Instrument Design (`DESIGN.md`):** Pure AMOLED Obsidian (`#000000` with `#ECE9E2` Warm Alabaster ink to eliminate OLED halation), `1px` architectural hairlines, isolated İznik Cobalt (`#2563EB`) primary actions, and a **Warm Archival Paper (`#F5F3EE`)** daylight twin with a 320ms circular transition (`prefers-reduced-motion` compliant).
- **7 Sequential Cognitive Rungs:** `01 One Sentence (15s)` → `02 One Paragraph (1m)` → `03 One Page (3m)` → `04 Long Text (5m)` → `05 Breath Meditation (3m)` → `06 Deep Meditation (6m)` → `07 Gaze Focus (2m)`.
- **Editorial Reading Sanctuary & Honest Telemetry:** `60ch` left-aligned passages, keyboard-driven **Paragraph Focus** (`↑`/`↓`), realistic reading-pace thresholds (`WPM`), and true **first-try comprehension accuracy** tracking.
- **72-Tick Kündekari Breathing Chronometer & Web Audio Synth:** Precision dial with cobalt phase progress arc, interlocking 8-point geometric hairline stars, and locally synthesized **Pink / Brown Noise** with live volume control (zero pseudoscience frequencies).
- **Retina Gaze Calibration:** Stage 1 dashed Bernoulli lemniscate smooth pursuit, Stage 2 concentric near-far accommodation rings, and **20-20-20** visual ergonomics guidance.
- **Adaptive Difficulty & Dual-Mode Adapter:** Automatically upgrades reading passages (`Tier 1 → Tier 2`) based on 7-day recall accuracy, tracks local-timezone streaks with 1-day freeze protection, and switches transparently between **Offline Local Mode** and **FastAPI + SQLAlchemy 2.0 Async + PostgreSQL**.
- **Zero External CDNs & Hardened CSP:** Self-hosted WOFF2 typography (`@fontsource`), strict `Content-Security-Policy`, automated CI DOM-XSS / Zero-CDN security gate (`scripts/verify_security.py`), and GitHub **CodeQL** scanning.

### Quick Start

```bash
# Full-Stack via Docker (PostgreSQL 16 + FastAPI + Nginx on http://localhost:8080)
cp .env.example .env && docker compose up --build

# Offline-First Frontend Only (http://localhost:5173)
cd frontend && npm ci && npm run dev
```

### Privacy, GDPR & Medical Disclaimer

- **Client-Side Only on GitHub Pages:** All sessions and preferences remain strictly in your device's `localStorage` with zero external font/analytics/tracking requests, 1-click JSON export, and two-step permanent wipe. *(Note: GitHub Pages as static host may log visitor IP addresses for infrastructure security.)*
- **Non-Medical Instrument:** Designed around empirical cognitive fluency and visual ergonomics principles; **not a medical device, diagnosis, or clinical treatment**.

---

## 🤝 Katkıda Bulunma / Contributing

Katkı kuralları için [CONTRIBUTING.md](./CONTRIBUTING.md), davranış ilkeleri için [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) ve güvenlik bildirimleri için [SECURITY.md](./SECURITY.md) dosyalarını inceleyebilirsiniz. Tüm Pull Request'ler dış CDN eklememe, sıkı CSP koruma ve `python scripts/verify_security.py` + `pytest` + `vitest` kapılarından geçme şartına tabidir.

📜 **Lisans / License:** [MIT](./LICENSE)
