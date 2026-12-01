# Production-Grade Full-Stack & PWA Project Playbook

> **Amaç:** Her yeni projede tasarım, mantık, PWA, yasal şeffaflık, test ve GitHub Pages dağıtım kurallarını sıfırdan uzun promptlarla tekrar anlatmak yerine, bu dosyayı sohbete tek seferde (`@PRODUCTION_PLAYBOOK.md`) ekleyerek ilk seferde üretime hazır, sıfır AI-slop ve sıfır mantık hatalı ürünler üretmek.

---

## 0. Kullanım Şekli (Token Tasarrufu Protokolü)

Yeni bir projeye başlarken sadece şunu yazman yeterli:

```text
@PRODUCTION_PLAYBOOK.md kurallarına harfiyen uyarak şu ürünü inşa et:
- Ürün Adı & Repo: <repo-adi> (GitHub: enessivil/<repo-adi>)
- Amaç: <2-3 cümle ürün tanımı>
- Tasarım Yönü: <Endüstriyel AMOLED Minimalizm | Editoryal Kağıt | vb.>
- Yığın: <Sadece PWA (Offline) | React+TS+Vite + FastAPI+PostgreSQL+Docker>
```

Ajan bu dosyayı okuduğunda aşağıdaki **7 zorunlu standardı** ayrıca sorulmadan uygular.

---

## 1. Tasarım Sistemi ve Anti-AI-Slop Anayasası

Her arayüz bir "SaaS şablonu" gibi değil, hassas bir **fiziksel enstrüman / editoryal yayın** gibi tasarlanmalıdır:

1. **60-30-10 Renk Disiplini & İkili Tema:**
   - Koyu tema (varsayılan): Saf AMOLED zemin (`#000000`), mat yüzey (`#0B0B0D`), 1px yapısal çizgiler (`#1D1D22`), halasyonu önleyen kırık beyaz gövde metni (`#ECE9E2` — asla saf `#FFFFFF` uzun metin kullanma).
   - İsteğe bağlı gündüz teması: Sıcak arşiv kâğıdı (`#F5F3EE`) + karbon mürekkep (`#141413`).
   - **Von Restorff İzolasyonu:** Ana vurgu rengi (ör. İznik Kobaltı `#2563EB` veya Sinyal Turuncusu `#FF4D00`) **yalnızca tek birincil aksiyon (CTA) ve aktif durum göstergesi** için ayrılır. Aynı ekranda birden fazla parlak vurgu butonu veya kartı koyma.
2. **Sıfır AI-Slop Kırmızı Çizgileri (Kesin Yasak):**
   - `box-shadow` yığınları, `backdrop-blur` glassmorphism, mor-mavi gradyanlar, radyal neon ışık lekeleri, kart içinde kart ("card soup") yasaktır.
   - Sahte oyunlaştırma (`+25 XP`, ateş/alev ikonu, konfeti, sahte bildirim rozeti), gereksiz alt sekme çubuğu, stok fotoğraf veya sözdebilim ("432 Hz" vb.) yasaktır.
   - Okuma metinleri maksimum `58ch–62ch` genişliğinde ve daima `text-align: left` olmalıdır (asla `justify` kullanma).
3. **Tipografi & Hareket Eşikleri:**
   - Net tipografi hiyerarşisi: Başlık (Display/Serif) + Arayüz (Sans) + Sayaç/Telemetri (`monospace` + `font-variant-numeric: tabular-nums`).
   - **Doherty Eşiği (< 400 ms):** Mikro tepkiler `80–100 ms`, ekran geçişleri `220–260 ms` (`cubic-bezier(0.22, 1, 0.36, 1)`).
   - Hem OS `prefers-reduced-motion` hem de uygulama içi `data-reduced-motion="true"` ayarı tüm animasyonları kapatmalıdır.
4. **Mobil, iOS Safari & Responsive Sertleştirme:**
   - Tam ekran kapsayıcılarda `100vh` yerine `100dvh` ve `viewport-fit=cover` kullan.
   - Dokunma hedefleri en az `48px × 48px`; birincil butonlar `52px–54px`.
   - iOS Safari otomatik yakınlaştırmayı önlemek için mobilde `<input>` font boyutu en az `16px` (`text-[16px] sm:text-[13px]`) olmalı.
   - Dikey kaydırılabilir flex kapsayıcılarda (`display: flex; flex-direction: column`) çocuk bileşenlerin 0px'e ezilmemesi için kritik bloklarda `flex-shrink: 0` garantile.
   - `320px–390px` dar mobil, `max-height: 600px` yatay ekran ve `1440px` masaüstü görünümlerini taşmasız doğrula.

---

## 2. Mantık, Durum Yönetimi ve Anti-Saçmalık Kontrol Listesi

Üretilen her kodda aşağıdaki klasik mantık hataları **baştan engellenmelidir**:

- **Bayat (Stale) Dil / Veri Kopyası Tutma:** Aktif ekran state'inde nesne kopyası (`step`, `item`) değil yalnızca kimlik (`stepIndex`, `itemId`) tut; veriyi ana listeden canlı türet. Böylece ekran ortasında `TR / EN` değiştiğinde açık metin ve sorular anında güncellenir.
- **Yerel Saat Dilimi Kullanımı:** Günlük seri (streak) veya "bugün" kayıtlarında asla `new Date().toISOString().slice(0, 10)` (UTC) kullanma; kullanıcının yerel takvim tarihini (`getFullYear/getMonth/getDate`) hesapla.
- **Dürüst Seri (Streak) & Telemetri Matematiği:**
  - Aynı gün tekrar: idempotent (seri artmaz).
  - Ardışık gün (`gap === 1`): seri `+1`.
  - 1 gün kaçırma (`gap === 2`): varsa dondurma hakkını (`freeze`) düş ve seriyi koru.
  - 3+ gün boşluk: seriyi `1`'e sıfırla (asla 6 ay sonra giren kullanıcıya +1 seri yazma).
  - İlk deneme başarısı (`first-try accuracy`): yanlış deneme sonrası tekrar okuyup doğru bilindiğinde istatistik sahte `%100` kalmamalı, ilk deneme sonucu dürüst kaydedilmeli.
- **Süre & Atlama Korumaları:**
  - Okuma/meditasyon gibi aşamalarda 1 saniyede basamak geçip imkânsız metrikler (`550 K/DK` vb.) üretilmesini engelleyen makul bir minimum eşik koy (yalnızca bilinçli **Önizleme / Preview Modu** açıkken aşılabilsin).
  - Önizleme Modu açıkken bile yalnızca sıradaki tek basamak "aktif" vurgu rengini almalı; diğerleri sakin biçimde tıklanabilir olmalıdır.
  - Zamanlayıcı `00:00`'a ulaştığında kullanıcıyı ekrandan aniden fırlatma; sakin bir tamamlanma durumu ve tek bir "Kaydet / Devam Et" aksiyonu sun.
- **Render & Klavye Hijyeni:**
  - `requestAnimationFrame` döngüsü içinde saniye değişmeden her karede `setState` çağırma (ref ile değişim kontrolü yap).
  - Modal / çekmece açıkken arka plandaki `Enter` / `Space` kısayollarını devre dışı bırak; `<input>` / `<button>` odaktayken kısayol çakışmasını engelle.
  - Yıkıcı işlemler ("Tüm Verileri Sil" vb.) daima **2 adımlı onay** ile korunmalıdır.
- **Web Audio & Tarayıcı Kısıtları:**
  - `AudioContext` başlarken `suspended` ise kullanıcı jestiyle `resume()` çağır; ses üreten her ekranda canlı ses seviyesi kontrolü sun.
  - Tarayıcı donanım kısıtları (ör. ahize yönlendirmesi, kilit ekranı uyandırma) varsa kullanıcıya dürüstçe açıkla, sahte söz verme.

---

## 3. Çift Modlu (Offline-First ↔ Full-Stack) Mimari Standardı

GitHub Pages'te sunucusuz ücretsiz çalışan ama Docker/VPS'te gerçek veritabanına bağlanabilen sürdürülebilir yapı:

1. **Adapter / Repository Deseni (`services/repository.ts`):**
   - `VITE_API_URL` boşsa (GitHub Pages): %100 yerel (`localStorage` / `IndexedDB`) modda çalışır, ağ hatası üretmez.
   - `VITE_API_URL` doluysa: Backend API'ye bağlanır; sunucu erişilemezse sessizce yerel moda düşer.
   - İş mantığı (adaptif seviye, analitik, seri) hem offline hem backend tarafında tutarlı olmalıdır; frontend'in çağırmadığı ölü backend uç noktası bırakma.
2. **Backend (FastAPI + SQLAlchemy 2.0 Async + Alembic + PostgreSQL):**
   - Gerçek ilk Alembic migrasyonu (`alembic/versions/0001_initial_schema.py`) yaz ve `alembic.ini` içinde tüm logger'larda `qualname` tanımla.
   - Parola özetlemede Python 3.12–3.14 uyumlu doğrudan `bcrypt` kullan.
   - Sıfır sürtünmeli anonim cihaz oturumu + isteğe bağlı e-posta/parola yükseltme + `GET /health` ve DB pinleyen `GET /health/ready`.
   - Güvenlik başlıkları middleware'i (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
   - Nginx yapılandırmasında gzip, `/assets/` için `immutable` cache, güvenlik başlıkları ve `/api/` proxy.

---

## 4. Gerçek PWA, İkonlar, Çift Dil (TR/EN) & Yasal Şeffaflık

1. **Gerçek Çevrimdışı PWA:**
   - `public/sw.js`: **Network-First + Offline Fallback** stratejisi (`/api/` isteklerini cache'leme, yeni sürümde eski cache'leri temizle).
   - **Gerçek PNG İkonlar** (SVG tek başına iOS Safari ve Android kurulumunda yetersizdir):
     - `icons/icon-192.png`
     - `icons/icon-512.png`
     - `icons/icon-maskable-512.png`
     - `icons/apple-touch-icon.png` (180×180)
     - `favicon.svg`
   - **Sosyal Medya / GitHub Social Preview:** `og-card.png` (1200×630 **PNG/JPG** — WhatsApp, X, LinkedIn ve GitHub SVG `og:image` göstermez!). Üretim sonrası görseli mutlaka açıp bozuk/eksik Türkçe karakter (`□`) olmadığını doğrula.
2. **Otomatik Çift Dil (TR | EN):**
   - İlk ziyarette `navigator.language` ile otomatik dil algıla (Türkçe değilse `en`), kullanıcı değiştirirse kalıcı kaydet.
   - Tüm UI, hata mesajları, modallar, tarih/birimler ve README çift dilli tutarlılıkta olsun.
3. **KVKK / GDPR & Yasal Şeffaflık:**
   - Çevrimdışı modda sıfır veri toplandığı, ancak barındırıcı (GitHub Pages) tarafından altyapı güvenliği gereği standart IP erişim kaydı tutulabileceği açıkça belirtilmeli.
   - Sağlık/odak/güvenlik temalı uygulamalarda tıbbi tedavi veya resmi acil çağrı servisi yerine geçmediği netçe yazılmalı.
   - Kullanıcı verisi için tek tıkla **JSON Dışa Aktarım** ve 2 adımlı **Kalıcı Silme** sunulmalı.

---

## 5. GitHub Vitrin, DevSecOps & GitHub Pages (`enessivil.github.io/<repo>`) Standardı

Bir reponun amatör bir ödev değil, kıdemli bir mühendisin ürünü gibi görünmesi için aşağıdaki **vitrin ve otomasyon setinin tamamı** bulunmalıdır:

- **Sıfır Dış CDN & Sıkı CSP:** Google Fonts / unpkg / cdnjs gibi dış CDN'ler yasaktır (hem KVKK IP sızıntısı hem çevrimdışı kırılma yaratır). Fontları `@fontsource` WOFF2 (`latin` + `latin-ext`) olarak yerel paketle; `index.html` ve `nginx.conf` içinde sıkı `Content-Security-Policy` (`script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'`) uygula.
- **Gerçek Vitrin Görselleri (`assets/`):**
  - Uygulamayı canlı tarayıcıda açıp en az 3–4 gerçek yüksek çözünürlüklü ekran görüntüsü (`assets/01-*.png` .. `04-*.png`) al ve bizzat gözle kontrol et (beyaz kaydırma çubuğu, taşma veya bozuk Türkçe karakter `□` olmamalı; koyu temada `color-scheme: dark` zorunlu).
  - Teknik nokta ızgaralı stüdyo kapak görseli (`assets/banner.png`, `1600×840`) ve sosyal medya önizlemesi (`public/og-card.png`, `1200×630` PNG) üret.
- **Çift Dilli (`🇹🇷 Türkçe • 🇬🇧 English`) `README.md`:**
  - En üstte tıklanabilir `assets/banner.png`, koyu endüstriyel `style=for-the-badge` rozetler (`Live Demo`, `Pages`, `CI & Tests`, `CodeQL`, `Latest Release`, `PWA 100% Offline`, `External CDN Zero`, `MIT License`) ve `[🇹🇷 Türkçe](#-türkçe) • [🇬🇧 English](#-english)` geçiş barı.
  - Gerçek ekran görüntüleri tablosu (`2×2`), Mermaid sistem mimarisi diyagramı, klavye kısayolları + API özeti, tam `🇬🇧 English` karşılığı ve hem TR hem EN **KVKK / GDPR + GitHub Pages IP Şeffaflığı + Tıbbi/Acil Sorumluluk Sınırı** bölümü.
- **Eksiksiz `.github/` Otomasyon & Topluluk Paketi (%100 Community Standards):**
  - `.github/workflows/ci.yml`: Otomatik Python güvenlik kapısı (`scripts/verify_security.py`: CSP, DOM-XSS `eval/innerHTML` taraması, Sıfır-CDN ve PWA ikon doğrulaması) + Alembic `upgrade/downgrade/upgrade` + `pytest` + `tsc --noEmit` + `vitest` + `vite build`.
  - `.github/workflows/deploy-pages.yml`: `VITE_API_URL=""`, `VITE_BASE_PATH="/<repo>/"`, `404.html` ve `.nojekyll` ile otomatik GitHub Pages yayını.
  - `.github/workflows/codeql.yml`: Haftalık ve her push/PR'da çalışan GitHub **CodeQL** statik güvenlik analizi.
  - `.github/workflows/release.yml`: `v*` etiketi (`git tag v1.0.0 && git push --tags`) gönderildiğinde `CHANGELOG.md` içeriğiyle ve çevrimdışı PWA ZIP paketiyle otomatik **GitHub Release** yayınlayıcı.
  - `.github/dependabot.yml`: `npm`, `pip` ve `github-actions` için aylık **gruplanmış (`groups`)** güncellemeler ve kırıcı major sürüm engeli (`ignore: version-update:semver-major`) zorunludur — böylece `react` ile `react-dom` veya `pytest` ile `pytest-asyncio` gibi birbirine bağımlı paketler asla ayrı PR'lara bölünüp Actions sekmesinde kırmızı çarpı üretmez.
  - Kök dosyalar: `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE` (MIT), `Makefile`, `.editorconfig`, `.env.example`, `.gitignore`, `.github/ISSUE_TEMPLATE/` ve `pull_request_template.md`.

---

## 6. "Bitti" Demeden Önce Zorunlu Doğrulama Kapısı

Aşağıdaki kontrollerin **tamamı gerçek çalıştırma çıktısıyla** geçmeden iş tamamlanmış sayılmaz:

- [ ] **Backend Birim & Entegrasyon Testleri:** Mutlu yol + hata kodları (`401/409/422`) + iş kuralı sınır durumları (`pytest -v` → 0 hata, 0 uyarı).
- [ ] **Veritabanı Migrasyon Döngüsü:** `alembic upgrade head` → `alembic downgrade base` → `alembic upgrade head` hatasız.
- [ ] **Frontend Tip Kontrolü & Testler:** `tsc --noEmit` (strict) + `vitest run` (Repository mantığı + uçtan uca UI akışı).
- [ ] **GitHub Pages Üretim Derlemesi:** `VITE_BASE_PATH="/<repo>/"` ile `dist/index.html` asset yolları doğrulanmış.
- [ ] **Canlı Tarayıcı Görsel Denetimi:** Gerçek tarayıcıda koyu/açık tema, tüm ana akışlar, dinamik dil değişimi ve `ConsoleErrors = 0` doğrulaması; üretilen PNG görsellerin bizzat görsel kontrolü.
- [ ] **Temiz Çalışma Ağacı:** Geçici `.db`, log veya test artığı dosya bırakılmamış.
