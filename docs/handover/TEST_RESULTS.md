# Test sonuçları

Yalnızca gerçekten çalıştırılmış testler yazılır. Çalıştırılmayanlar "ÇALIŞMADI" olarak işaretlenir.

## 2 Aralık 2026, 01:00–01:10 — canlı Supabase + yerel (macOS 27, Node 26.13.1, Chrome 158)

Supabase projesi: `buluntu` · Central EU (Frankfurt) `eu-central-1` · Free plan · Nano.
SQL dosyaları Supabase SQL Editor'da `docs/database/README.md` sırasıyla, repodaki hâlleriyle
çalıştırıldı.

### SQL Editor

| Sıra | Dosya                               | Sonuç                                                                           |
| ---- | ----------------------------------- | ------------------------------------------------------------------------------- |
| 1    | `migrations/001_sprint1_schema.sql` | ✅ `Success. No rows returned` ¹                                                |
| 2    | `migrations/002_sprint1_rls.sql`    | ✅ `Success. No rows returned` ²                                                |
| 3    | `seed.sql`                          | ✅ `Success. No rows returned`                                                  |
| 4    | `tests/sprint1_checks.sql`          | ✅ **15/15 GEÇTİ** (4 tablo, 6+8+24+8 = 46 satır, 3 FK, 4 RLS, 0 yazma yetkisi) |
| 5    | `migrations/003_sprint2_views.sql`  | ✅ `Success. No rows returned`                                                  |
| 6    | `tests/sprint2_checks.sql`          | ✅ **7/7 GEÇTİ** (3 View, hepsi `security_invoker=true`)                        |
| 7    | `queries/q01`–`q05`                 | ✅ 24 / 24 / 4 / 24 / 2 satır — yerel PGlite çıktısıyla **aynı**                |

¹ Supabase "tablolar RLS'siz oluşturuluyor" uyarısı verdi; dosyayı değiştirmemek için
**Run without RLS** seçildi. RLS'yi hemen ardından 002 açtı (sprint1_checks #8 = 4).
² `drop policy if exists` / `revoke all` satırları için "destructive operation" uyarısı verdi;
politika henüz yoktu, veri silinmedi, onaylandı.

Q01–Q05 çıktıları: [`docs/database/query-results-supabase.md`](../database/query-results-supabase.md).

### Otomatik testler

| Komut                          | Ortam                                         | Sonuç                                        |
| ------------------------------ | --------------------------------------------- | -------------------------------------------- |
| `npm run test:live`            | Gerçek Supabase, publishable key (anon)       | ✅ **6/6** (aşağıda)                         |
| `E2E_LIVE=1 npm run test:e2e`  | Gerçek Supabase, Chrome 158, masaüstü + mobil | ✅ **30 geçti, 2 atlandı** ³                 |
| `npm run check` (01:08)        | —                                             | ❌ `format:check` adımında durdu ⁴ · lint ✅ |
| `npm test` (ayrı çalıştırıldı) | unit + mock + SQL (PGlite)                    | ✅ 65/65 (8 dosya)                           |
| `npm run build`                | Vite                                          | ✅                                           |

`test:live` senaryoları (hepsi ✅): dört tablo okunuyor ve 46 satır var · en az bir gerçek satır
okunuyor · anon INSERT reddediliyor (`42501`) · anon UPDATE hiçbir satırı değiştirmiyor · anon
DELETE hiçbir satırı silmiyor · View'lar okunuyor ve tablolarla tutarlı.

³ Atlanan 2 test, masaüstü ve mobildeki "bağlantı hatası → tekrar dene" senaryosu. Bu senaryo
API'yi bozmayı gerektirdiği için yalnızca mock modda çalışır (`test.skip(live, …)`); canlıda
bilerek atlanır. Mock modda 00:33'te geçmişti.

⁴ Prettier 7 dosyada tablo hizalaması buldu: takip edilmeyen iki kopya (`PROJECT_STATUS 2.md`,
`DELIVERY_CHECKLIST 2.md`), önceki oturumun takip edilmeyen `NEXT_SESSION_PROMPT.md`'si ve commit'li
4 doküman (`README.md`, `PROJECT_STATUS.md`, `TEST_RESULTS.md`, `DELIVERY_CHECKLIST.md`). Commit'li
4 dosya yalnızca `prettier --write` ile hizalandı (içerik değişmedi).

**Yeniden çalıştırma (01:12):** `npm run check` yine `format:check` adımında ❌. Kalan 3 uyarının
hepsi Git'te takip edilmeyen dosyalarda: `PROJECT_STATUS 2.md`, `DELIVERY_CHECKLIST 2.md`,
`NEXT_SESSION_PROMPT.md`. Git'te takip edilen bütün dosyalar ve yeni
`query-results-supabase.md` Prettier'dan temiz geçiyor. Kopyalar kullanıcı kararı bekliyor;
dokunulmadı.

## 2 Aralık 2026, 00:33 — yerel (macOS 27, Node 26.13.1)

| Komut                                                  | Kapsam                                                                                                                          | Ortam                                                            | Sonuç                                         |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------- |
| `npm run lint`                                         | ESLint                                                                                                                          | —                                                                | ✅ 0 hata, 0 uyarı                            |
| `npm run format:check`                                 | Prettier                                                                                                                        | —                                                                | ✅                                            |
| `npm test` → unit                                      | format, filtre (Türkçe harf), env, hata mesajı, güvenli DOM                                                                     | jsdom                                                            | ✅ 35/35                                      |
| `npm test` → mock entegrasyon                          | Servisler gerçek supabase-js ile, **ağ mock**                                                                                   | jsdom                                                            | ✅ 5/5                                        |
| `npm test` → sql                                       | Şema, 46 satır, seed tekrarı, FK, UNIQUE, CASCADE yok, RLS, anon/authenticated yazma reddi, View'lar, security_invoker, Q01–Q05 | **PGlite 0.6.1 (PostgreSQL 19, WASM)**                           | ✅ 25/25                                      |
| `npm run build`                                        | Vite üretim paketi                                                                                                              | —                                                                | ✅                                            |
| `npm run test:e2e`                                     | 16 senaryo × masaüstü 1440 px + mobil 390 px                                                                                    | Google Chrome 158, **Supabase API mock** (fixture = SQL çıktısı) | ✅ 32/32                                      |
| `npm run test:live`                                    | Gerçek Supabase: sayımlar, ilk satır, anon INSERT/UPDATE/DELETE reddi, View'lar                                                 | Supabase                                                         | ⏸ **ÇALIŞMADI** — 6 skipped, `.env.local` yok |
| `E2E_LIVE=1 npm run test:e2e`                          | E2E gerçek Supabase'e karşı                                                                                                     | Supabase                                                         | ⏸ **ÇALIŞMADI**                               |
| SQL Editor `sprint1_checks.sql` / `sprint2_checks.sql` |                                                                                                                                 | Supabase                                                         | ⏸ **ÇALIŞMADI**                               |

**Mock ≠ canlı:** Mock testler arayüz ve kod davranışını, PGlite testleri SQL'in doğruluğunu
kanıtlar. Supabase'deki gerçek kurulumun doğru olduğunu yalnızca `test:live` ve SQL Editor
kontrolleri kanıtlar.

## Testlerin bulduğu ve düzeltilen hatalar

1. Env eksikken servisler Promise yerine senkron hata fırlatıyordu → servisler `async` yapıldı.
2. "Filtreleri temizle" butonu `hidden` iken görünüyordu (`.button { display }` kuralı `[hidden]`'ı eziyordu) → `[hidden] { display: none !important }`.
3. Seed'de ID'ler JOIN sırasına göre karışık atanıyordu → `order by olay_tarihi` ile `BL-001` en eski olay oldu.
