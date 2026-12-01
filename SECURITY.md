# Güvenlik Politikası / Security Policy

## Desteklenen Sürümler / Supported Versions

| Sürüm / Version | Destek / Supported |
| --- | --- |
| `1.x` | ✅ Aktif güvenlik güncellemeleri / Active security updates |

---

## Güvenlik Mimarisi / Security Architecture

1. **Sıfır Dış CDN & Tam İzolasyon (Zero External CDN):**
   - Tüm fontlar (`@fontsource` WOFF2), ikonlar ve ses sentezleyicileri (Web Audio API) uygulama paketinin içindedir; üçüncü taraf CDN, Google Fonts, analitik veya izleme betiği yüklenmez.
2. **Sıkı Content-Security-Policy (CSP) & Otomatik CI Denetimi:**
   - Hem `frontend/index.html` hem `frontend/nginx.conf` üzerinde `default-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'` politikası uygulanır.
   - Her `push` ve `pull_request` işleminde `scripts/verify_security.py` otomatik olarak `eval()`, `new Function`, `dangerouslySetInnerHTML`, `innerHTML`, dış CDN bağlantıları ve inline event handler (`on*=`) taraması yapar; ayrıca GitHub **CodeQL** Python ve TypeScript kod tabanını statik olarak denetler.
3. **API & Kimlik Güvenliği (Full-Stack Modu):**
   - Cihaz kimlikleri sunucu tuzuyla `SHA-256` özetlenerek saklanır; kalıcı hesap parolaları doğrudan `bcrypt` ile özetlenir.
   - Tüm API yanıtlarında `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` ve `X-Request-ID` başlıkları zorunludur.
   - Üretim ortamında `.env` içindeki `JWT_SECRET_KEY` en az 64 baytlık kriptografik rastgele bir değerle değiştirilmelidir.
4. **KVKK & GDPR Veri Egemenliği:**
   - Kullanıcılar tüm verilerini JSON olarak dışa aktarabilir (`GET /api/v1/privacy/export`) ve tek işlemle kalıcı olarak silebilir (`DELETE /api/v1/privacy/account`).

---

## Güvenlik Açığı Bildirimi / Reporting a Vulnerability

Lütfen güvenlik açıklarını herkese açık Issue olarak paylaşmayın. Bunun yerine deponun **Security → Advisories → Report a vulnerability** sekmesi üzerinden özel bildirim oluşturun. Bildirimler en geç 72 saat içinde değerlendirilir.
