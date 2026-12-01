# Katkıda Bulunma Rehberi (Contributing)

Odak Merdiveni'ne katkı sağlamak istediğiniz için teşekkürler. Katkılarınızda [Tasarım Sistemi (`docs/DESIGN.md`)](./docs/DESIGN.md) ilkelerine bağlı kalmanız önemlidir.

## Tasarım ve Ürün Kırmızı Çizgileri

- **Sıfır Klişe:** Sahte puan/XP, ateş ikonu, konfeti, alt sekme çubuğu veya sözdebilim ("432 Hz" vb.) eklenmez.
- **Sıfır Gölge & Bulanıklık:** `box-shadow` ve `backdrop-blur` yerine 1px yapısal çizgiler ve mat ton kontrastı kullanılır.
- **Okuma Ergonomisi:** Okuma metinleri maksimum `60ch` genişliğinde ve daima sola dayalıdır (`text-align: left`).

## Geliştirme Akışı

1. Repoyu fork edin ve anlamlı bir dal açın (`feat/...`, `fix/...`, `docs/...`).
2. Değişikliklerinizi yaptıktan sonra tüm testleri ve derlemeyi doğrulayın:
   - **Backend:** `cd backend && pytest -v`
   - **Frontend:** `cd frontend && npm run typecheck && npm test && npm run build`
3. Pull Request açarken değişiklik özetini ve (varsa) ekran görüntüsünü paylaşın.
