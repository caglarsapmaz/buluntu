# Test sonuçları

Yalnızca gerçekten çalıştırılmış testler yazılır. Çalıştırılmayanlar "ÇALIŞMADI" olarak işaretlenir.

## 2 Aralık 2026, 00:33 — yerel (macOS 27, Node 26.13.1)

| Komut | Kapsam | Ortam | Sonuç |
| --- | --- | --- | --- |
| `npm run lint` | ESLint | — | ✅ 0 hata, 0 uyarı |
| `npm run format:check` | Prettier | — | ✅ |
| `npm test` → unit | format, filtre (Türkçe harf), env, hata mesajı, güvenli DOM | jsdom | ✅ 35/35 |
| `npm test` → mock entegrasyon | Servisler gerçek supabase-js ile, **ağ mock** | jsdom | ✅ 5/5 |
| `npm test` → sql | Şema, 46 satır, seed tekrarı, FK, UNIQUE, CASCADE yok, RLS, anon/authenticated yazma reddi, View'lar, security_invoker, Q01–Q05 | **PGlite 0.6.1 (PostgreSQL 19, WASM)** | ✅ 25/25 |
| `npm run build` | Vite üretim paketi | — | ✅ |
| `npm run test:e2e` | 16 senaryo × masaüstü 1440 px + mobil 390 px | Google Chrome 158, **Supabase API mock** (fixture = SQL çıktısı) | ✅ 32/32 |
| `npm run test:live` | Gerçek Supabase: sayımlar, ilk satır, anon INSERT/UPDATE/DELETE reddi, View'lar | Supabase | ⏸ **ÇALIŞMADI** — 6 skipped, `.env.local` yok |
| `E2E_LIVE=1 npm run test:e2e` | E2E gerçek Supabase'e karşı | Supabase | ⏸ **ÇALIŞMADI** |
| SQL Editor `sprint1_checks.sql` / `sprint2_checks.sql` | | Supabase | ⏸ **ÇALIŞMADI** |

**Mock ≠ canlı:** Mock testler arayüz ve kod davranışını, PGlite testleri SQL'in doğruluğunu
kanıtlar. Supabase'deki gerçek kurulumun doğru olduğunu yalnızca `test:live` ve SQL Editor
kontrolleri kanıtlar.

## Testlerin bulduğu ve düzeltilen hatalar

1. Env eksikken servisler Promise yerine senkron hata fırlatıyordu → servisler `async` yapıldı.
2. "Filtreleri temizle" butonu `hidden` iken görünüyordu (`.button { display }` kuralı `[hidden]`'ı eziyordu) → `[hidden] { display: none !important }`.
3. Seed'de ID'ler JOIN sırasına göre karışık atanıyordu → `order by olay_tarihi` ile `BL-001` en eski olay oldu.
