<div align="center">

<img src="./frontend/public/og-card.png" width="100%" alt="Odak Merdiveni — Focus Ladder Cover" />

<br /><br />

# Odak Merdiveni (Focus Ladder)

**Beyin sisi ve parçalanmış dikkatle mücadele için bilimsel bilişsel akıcılık ilkeleriyle tasarlanmış 7 basamaklı progresif odak, okuma, nefes ve göz odağı enstrümanı.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-enessivil.github.io%2Fodak--merdiveni-2563EB?style=flat-square)](https://enessivil.github.io/odak-merdiveni/)
[![CI](https://github.com/enessivil/odak-merdiveni/actions/workflows/ci.yml/badge.svg)](https://github.com/enessivil/odak-merdiveni/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/enessivil/odak-merdiveni/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/enessivil/odak-merdiveni/actions/workflows/deploy-pages.yml)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline--First-2E8B63?style=flat-square)](https://enessivil.github.io/odak-merdiveni/)
[![License: MIT](https://img.shields.io/badge/License-MIT-8E9099?style=flat-square)](./LICENSE)

[Canlı Demo (GitHub Pages)](https://enessivil.github.io/odak-merdiveni/) · [Tasarım Sistemi (`DESIGN.md`)](./docs/DESIGN.md) · [Üretim Standartları (`PRODUCTION_PLAYBOOK.md`)](./docs/PRODUCTION_PLAYBOOK.md) · [REST API Özeti](#rest-api-özeti-apiv1)

</div>

---

## Neden Odak Merdiveni?

Çoğu odak ve meditasyon uygulaması kullanıcıyı sahte puanlar, ateş ikonları, gürültülü grafikler ve sözdebilim ("432 Hz") iddialarıyla tekrar dopamin döngüsüne sokar. **Odak Merdiveni**, bilişsel psikoloji ve HCI ilkeleri üzerine inşa edilmiş sessiz bir **zihin enstrümanıdır**:

- **Marka Amblemi (`01 · Yükseliş Çizgisi`):** Üç kademeli diyagonal mimari çizgi ve zirvede tek izole İznik Kobaltı (`#2563EB`) odak noktası.
- **İkili İmza Tema (60-30-10):** Saf AMOLED Gece (`#000000`, halasyonu önleyen kırık beyaz `#ECE9E2`) ve Gündüz Kâğıdı (`#F5F3EE`) arasında 320 ms dairesel geçiş (`prefers-reduced-motion` uyumlu).
- **7 Kademeli Bilimsel Akış:**
  1. `01 · Bir Cümle` (15 sn) — Bilişsel eşik kalibrasyonu + hatırlama kontrolü
  2. `02 · Bir Paragraf` (1 dk) — Kesintisiz tekil dikkat + WPM ölçümü
  3. `03 · Bir Sayfa` (3 dk) — Çok paragraflı okuma + **Paragraf Odağı** (`↑`/`↓`)
  4. `04 · Uzun Metin` (5 dk) — Sürekli akış ve kapatma disiplini
  5. `05 · Nefes Meditasyonu` (3 dk) — 72 çizgili İsviçre kronometre kadranı, kobalt faz yayı, iç içe 8 köşeli Kündekari yıldızları ve gerçek **Web Audio API** Pembe / Kahverengi gürültü sentezleyicisi
  6. `06 · Derin Meditasyon` (6 dk) — Uzun 4-4-6 diyafram ritmi
  7. `07 · Göz Odağı` (2 dk) — Retina DPR Canvas üzerinde kesikli Bernoulli sonsuzluk eğrisi görsel takibi, yakın-uzak odaklanma ve **20-20-20** ergonomisi
- **Çift Modlu (Offline-First ↔ Full-Stack) Mimari:** `VITE_API_URL` boş bırakıldığında (GitHub Pages) %100 çevrimdışı yerel modda çalışır; FastAPI adresi verildiğinde anonim JWT oturumuyla otomatik senkronize olur, bağlantı kesilirse sessizce yerel moda düşer.
- **Adaptif Zorluk & Ateşman Okunabilirlik Motoru:** Son 7 günlük hatırlama doğruluğuna göre otomatik zorluk seviyesi (`Tier 1 → 2`) ve Ateşman (1997) Türkçe okunabilirlik puanlaması.
- **KVKK & Gizlilik Öncelikli:** Tek tıkla tüm veriyi JSON dışa aktarma (`/privacy/export`), kalıcı hesap ve veri silme (`/privacy/account`), isteğe bağlı e-posta + parola ile kalıcı hesaba yükseltme.

> Bilimsel bilişsel akıcılık ilkeleriyle tasarlandı · Tıbbi tanı veya tedavi yerine geçmez.

---

## Sistem Mimarisi

```mermaid
flowchart LR
    User["Tarayıcı / PWA<br/>React 18 + TS + Tailwind"]
    Adapter["LadderAdapter<br/>(repository.ts)"]
    Local["LocalStorage<br/>%100 Offline Mod<br/>(GitHub Pages)"]
    Nginx["Nginx Reverse Proxy<br/>:8080 · Gzip + Security Headers"]
    API["FastAPI + SQLAlchemy 2.0 Async<br/>:8000 · JWT + Ateşman Motoru"]
    DB[("PostgreSQL 16<br/>Alembic Migrations")]

    User --> Adapter
    Adapter -- "VITE_API_URL boş / ağ yok" --> Local
    Adapter -- "VITE_API_URL tanımlı" --> Nginx
    Nginx --> API
    API --> DB
```

### Dizin Yapısı

```text
odak-merdiveni/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                # Backend (Alembic + Pytest) & Frontend (Typecheck + Vitest + Build)
│   │   └── deploy-pages.yml      # Otomatik https://enessivil.github.io/odak-merdiveni yayını
│   ├── ISSUE_TEMPLATE/           # Hata bildirimi & özellik önerisi şablonları
│   └── pull_request_template.md
├── backend/                      # FastAPI + SQLAlchemy 2.0 Async + Alembic + PostgreSQL
│   ├── alembic/
│   │   └── versions/0001_initial_schema.py
│   ├── app/
│   │   ├── api/v1/               # auth, ladder, privacy uç noktaları
│   │   ├── core/                 # config, JWT & bcrypt güvenlik katmanı
│   │   ├── db/                   # async engine & TR/EN çok kademeli seed
│   │   ├── models/               # 5 çekirdek tablo (users, contents, focus_sessions, adaptive_profiles, user_settings)
│   │   ├── schemas/              # Pydantic v2 doğrulama şemaları
│   │   └── services/             # Ateşman okunabilirlik & Adaptif Merdiven Motoru
│   ├── tests/                    # Pytest async entegrasyon & birim testleri
│   ├── pyproject.toml            # Pytest & Ruff yapılandırması
│   └── Dockerfile
├── frontend/                     # React 18 + TypeScript + Vite + Tailwind CSS + Vitest
│   ├── public/                   # favicon.svg, manifest.webmanifest, og-card.svg
│   ├── src/
│   │   ├── components/           # Logo 01, Header, HomeView, 7 basamak ekranları, SettingsDrawer
│   │   ├── data/                 # Offline TR/EN içerik paketi ve i18n
│   │   ├── services/             # Çift modlu LadderAdapter & Web Audio gürültü sentezleyici
│   │   └── test/                 # Vitest + Testing Library testleri
│   ├── nginx.conf                # Gzip, immutable asset cache, güvenlik başlıkları, /api proxy
│   └── Dockerfile
├── docs/DESIGN.md                # Bilimsel tasarım sistemi anayasası
├── docker-compose.yml            # PostgreSQL 16 + FastAPI + Nginx tek komut kurulumu
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

---

## Kurulum ve Çalıştırma

### 1. Tek Komutla Full-Stack (Docker)

```bash
cp .env.example .env
docker compose up --build
```

- **Web Arayüzü:** `http://localhost:8080`
- **Swagger / OpenAPI:** `http://localhost:8000/docs`
- **Sağlık & Hazırlık Kontrolü:** `http://localhost:8000/health` ve `http://localhost:8000/health/ready`

### 2. Sadece Frontend (Offline / GitHub Pages Modu)

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
npm test          # Vitest birim & akış testleri
npm run build     # TypeScript kontrol + Vite üretim derlemesi
```

### 3. Backend Geliştirme, Migrasyon & Testler

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head        # İlk şemayı uygula
pytest -v                   # Async entegrasyon & birim testleri
uvicorn app.main:app --reload
```

---

## Klavye Kısayolları

| Ekran | Tuş | İşlev |
| --- | --- | --- |
| Ana Ekran | `Enter` | Sıradaki aktif basamağı başlatır |
| Okuma Odası | `Space` | Hatırlama sorusuna geçer |
| Okuma Odası (Çok Paragraf) | `↑` / `↓` | Paragraf Odağı açıkken paragraflar arası geçiş |
| Hatırlama Kontrolü | `1` / `2` / `3` · `Enter` | Seçenek işaretler / sonraki adıma geçer |
| Nefes & Göz Odağı | `Space` · `Esc` | Duraklat / Devam Et · Merdivene dön |
| Ayarlar Çekmecesi | `Esc` | Çekmeceyi kapatır |

---

## REST API Özeti (`/api/v1`)

| Metot | Uç Nokta | Açıklama |
| --- | --- | --- |
| `GET` | `/health` · `/health/ready` | Servis sağlığı ve veritabanı bağlantı kontrolü |
| `POST` | `/api/v1/auth/anonymous` | Sıfır sürtünmeli anonim cihaz oturumu (JWT) oluşturur |
| `POST` | `/api/v1/auth/upgrade` | Anonim oturumu e-posta + parola ile kalıcı hesaba yükseltir |
| `POST` | `/api/v1/auth/login` | Kalıcı hesap ile giriş yapar |
| `GET` | `/api/v1/ladder/today` | Kullanıcının adaptif seviyesine uygun 7 basamaklı günlük planını döner |
| `POST` | `/api/v1/sessions` | Tamamlanan oturumu kaydeder, WPM, seri ve zorluk seviyesini günceller |
| `GET` | `/api/v1/analytics/summary` | 7 günlük odak süresi, ortalama WPM ve hatırlama doğruluğunu döner |
| `GET/PUT` | `/api/v1/settings` | Tema, dil, ses ve erişilebilirlik tercihlerini senkronize eder |
| `GET` | `/api/v1/privacy/export` | KVKK uyumlu tüm kullanıcı verisini JSON olarak dışa aktarır |
| `DELETE` | `/api/v1/privacy/account` | Tüm oturum, ayar ve profil kayıtlarını kalıcı olarak siler |

---

## GitHub Pages Yayını (`https://enessivil.github.io/odak-merdiveni`)

1. Repoyu GitHub'da `enessivil/odak-merdiveni` adıyla oluşturup `main` dalına gönderin.
2. GitHub repo ayarlarından **Settings → Pages → Build and deployment → Source: GitHub Actions** seçeneğini aktif edin.
3. [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml) iş akışı `VITE_API_URL=""` ve `VITE_BASE_PATH="/odak-merdiveni/"` ile derleme alıp canlı uygulamayı otomatik olarak `https://enessivil.github.io/odak-merdiveni/` adresinde yayınlar.

---

## Katkı & Lisans

Katkı rehberi için [CONTRIBUTING.md](./CONTRIBUTING.md), güvenlik bildirimleri için [SECURITY.md](./SECURITY.md) dosyasına göz atabilirsiniz. Bu proje [MIT Lisansı](./LICENSE) ile lisanslanmıştır.
