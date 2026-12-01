# Güvenlik Politikası (Security Policy)

## Desteklenen Sürümler

| Sürüm | Destek |
| --- | --- |
| `1.x` | Aktif güvenlik güncellemeleri |

## Güvenlik Açığı Bildirimi

Bir güvenlik açığı tespit ettiğinizde lütfen herkese açık Issue açmak yerine doğrudan GitHub Security Advisories üzerinden özel bildirim oluşturun.

## Güvenlik ve Gizlilik Mimarisi

- **KVKK Uyumu:** Kullanıcılar anonim cihaz kimliğiyle (SHA-256 + sunucu tuzu ile özetlenmiş) başlayabilir; tüm verilerini JSON olarak dışa aktarabilir (`/api/v1/privacy/export`) ve tek çağrıyla kalıcı olarak silebilir (`/api/v1/privacy/account`).
- **Parola Güvenliği:** Kalıcı hesap parolaları doğrudan `bcrypt` ile özetlenir; düz metin parola asla saklanmaz.
- **Üretim Ortamı:** Dağıtım öncesi `.env` içindeki `JWT_SECRET_KEY` değerini mutlaka en az 64 baytlık rastgele bir değerle değiştirin.
