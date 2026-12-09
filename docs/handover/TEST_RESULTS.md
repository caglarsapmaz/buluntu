# Test sonuçları

Yalnızca gerçekten çalıştırılmış testler yazılır. Çalıştırılmayanlar "ÇALIŞMADI" olarak işaretlenir.

## 9 Aralık 2026 — RLS kontrolü (`supabase/tests/rls_checks.sql`)

| İşlem                                          | Sonuç                                                                                                          |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Supabase SQL Editor (canlı, salt okuma)        | ✅ **18/18 GEÇTİ**: 8 tablo RLS açık + politika, 8 View `security_invoker`, anon yazma 0                       |
| `tests/sql/rls.test.js` (PGlite)               | ✅ 3/3                                                                                                         |
| Negatif deneme (yalnızca yerel, geçici PGlite) | RLS kapatılan tablo, `security_invoker` kaldırılan View ve anon'a verilen yazma yetkisi KALDI olarak yakalandı |

Sorgu SQL Editor'da "RLS kontrolü (tablo, View, anon)" adıyla kayıtlı; Q01–Q08 de aynı yerde.

## 8 Aralık 2026 — Yayın (https://buluntu.vercel.app)

| İşlem                                                           | Sonuç                                                                             |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Vercel production deploy (`main`)                               | ✅ READY; `buluntu.vercel.app` atandı                                             |
| `/` ve `/og-image.png`                                          | ✅ 200 (`text/html`, `image/png`); og:image etiketi HTML'de                       |
| `E2E_LIVE=1 E2E_BASE_URL=https://buluntu.vercel.app` Playwright | ✅ 38 geçti, 14 atlandı (gönderim testleri yalnızca mock)                         |
| `npm run test:live`                                             | ✅ 12/12                                                                          |
| Performans (curl, 3 ölçüm)                                      | Sunucu yanıtı 0,19–0,26 sn · JS 76 KB + CSS 6 KB (gzip)                           |
| Supabase Auth                                                   | Site URL → `https://buluntu.vercel.app`; Redirect URL'ler: canlı + localhost:5190 |

Davetle görevli girişi canlı adreste **denenmedi** (yeni davet gerekir).

## 8 Aralık 2026 — Sprint 4 (rapor View'ları, Q06–Q08, Raporlar ekranı)

### Supabase (`buluntu`, eu-central-1)

| İşlem                                         | Sonuç                                                |
| --------------------------------------------- | ---------------------------------------------------- |
| `migrations/009_sprint4_rapor.sql`            | ✅ `Success. No rows returned` (hash ile doğrulandı) |
| `tests/sprint4_checks.sql`                    | ✅ **7/7 GEÇTİ**                                     |
| `tests/sprint3_checks.sql` (yeniden, #8 dar.) | ✅ **18/18 GEÇTİ**                                   |
| Q06, Q07, Q08                                 | ✅ Çıktılar yerel PGlite ile birebir aynı            |

### Otomatik testler

| Komut                          | Sonuç                                                             |
| ------------------------------ | ----------------------------------------------------------------- |
| `npm test` (unit + mock + SQL) | ✅ **107/107** (yeni `sprint4-rapor` 5)                           |
| `npm run test:live`            | ✅ **12/12** (yeni: rapor View'ları gerçek Supabase'den okunuyor) |
| `npm run test:e2e` (mock)      | ✅ **52/52** (yeni: Raporlar sayfası)                             |
| `E2E_LIVE=1 npm run test:e2e`  | ✅ 38 geçti, 14 atlandı (gönderim testleri yalnızca mock)         |

Ekran görüntüleri (Sprint 1–4) aynı gün canlı Supabase verisiyle alındı: `docs/screenshots/`.

## 2 Aralık 2026, 02:15–02:45 — görevli işlemleri, başvurular, teslim

### Supabase

| İşlem                                       | Sonuç                                                                             |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| Görevli hesabı                              | ✅ Davet kabul edildi, e-posta onaylı, giriş yapıldı (`auth.users` sorgusu)       |
| `migrations/007_sprint3_yazma.sql`          | ✅ `Success. No rows returned` (hash ile doğrulandı)                              |
| `tests/sprint3_checks.sql`                  | ✅ **18/18 GEÇTİ**                                                                |
| `tests/sprint1_checks.sql` (yeniden)        | ✅ **15/15 GEÇTİ** (#10 artık "anon'a açık yazma politikası = 0")                 |
| `migrations/008_sprint3_tarih_duzeltme.sql` | ✅ Uygulandı; `bugun_tr()` = 2026-12-02, sunucu `current_date` = 2026-12-01 (UTC) |

### Canlı uçtan uca deneme (Chrome, görevlinin açık oturumu; şifre girilmedi)

| Adım                             | Sonuç                                                                                                      |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| "Buldum" formu (bugünün tarihi)  | ❌ İlk denemede "Tarih bugünden sonra…" → **hata bulundu** (sunucu UTC) → 008 ile düzeltildi → ✅ `B-0001` |
| Görevli paneli: bekleyen başvuru | ✅ B-0001 gizli alanlarıyla listelendi → **Reddet** ✅ ("B-0001 reddedildi.")                              |
| "Bu benim" talebi (BL-023)       | ✅ `T-0001`, nokta ve saatler gösterildi                                                                   |
| Görevli paneli: talep            | ✅ Tarif + "Kayıtta yok" + iletişim listelendi → **Reddet** ✅                                             |
| Onayla / Teslim et               | ⏸ Canlıda **denenmedi** (örnek veri kalıcı değişirdi); PGlite testleriyle doğrulandı                       |

Canlı veritabanında kalan iz: `bildirim` 1 satır ve `sahiplik_talebi` 1 satır, ikisi de `reddedildi`
(herkese açık listede görünmez). `esya` / `teslim` değişmedi.

### Otomatik testler

| Komut                          | Sonuç                                                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `npm test` (unit + mock + SQL) | ✅ **102/102** (SQL 59; yeni `sprint3-yazma` 16)                                                               |
| `npm run test:live`            | ✅ **11/11** (yeni: anon başvuru/talep tablolarını okuyamaz, geçersiz başvuru reddi, anon teslim/onay yapamaz) |
| `npm run test:e2e` (mock)      | ✅ **50/50** (yeni: kayıp bildirimi + eşleşmeler, buldum, "Bu benim", panel kapısı)                            |
| `E2E_LIVE=1 npm run test:e2e`  | ✅ 36 geçti, 14 atlandı (gönderim testleri canlıya kayıt bırakmasın diye yalnızca mock)                        |

## 2 Aralık 2026, 01:55–02:15 — sade arayüz + görevli rolü

### Supabase

| İşlem                                | Sonuç                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `migrations/006_sprint3_gorevli.sql` | ✅ `Success. No rows returned` (hash ile doğrulandı)                                                                     |
| `tests/sprint3_checks.sql`           | ✅ **11/11 GEÇTİ**                                                                                                       |
| Auth → Site URL                      | `http://localhost:5190` (yayında gerçek adres girilecek)                                                                 |
| Auth → "Allow new users to sign up"  | Kapatıldı ("Successfully updated settings")                                                                              |
| Görevli daveti                       | Gönderildi ("Sent invite email"); `gorevli` satırı eklendi. **Davet henüz kabul edilmedi** → giriş canlıda test edilmedi |

### Otomatik testler

| Komut                          | Sonuç                                                                   |
| ------------------------------ | ----------------------------------------------------------------------- |
| `npm test` (unit + mock + SQL) | ✅ **87/87** (11 dosya; yeni: `sprint3-gorevli` 6, `auth` 3)            |
| `npm run test:live`            | ✅ 8/8                                                                  |
| `npm run test:e2e` (mock)      | ✅ **40/40** (yeni: görevli girişi hata mesajları)                      |
| `E2E_LIVE=1 npm run test:e2e`  | ✅ 36 geçti, 4 atlandı (bağlantı hatası + görevli girişi yalnızca mock) |

## 2 Aralık 2026, 01:30–01:55 — Sprint 3 teslim noktaları + yeni arayüz

### Supabase SQL Editor (`buluntu`, eu-central-1)

| Dosya                                       | Sonuç                                                                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `migrations/004_sprint3_checks.sql`         | ✅ `Success. No rows returned`                                                                             |
| `migrations/005_sprint3_teslim_noktasi.sql` | ✅ `Success. No rows returned` ("destructive" uyarısı: `drop constraint/policy if exists`; veri silinmedi) |
| `seed_sprint3.sql`                          | ✅ `Success. No rows returned`                                                                             |
| `tests/sprint3_checks.sql`                  | ✅ **9/9 GEÇTİ**                                                                                           |
| `tests/sprint1_checks.sql` (yeniden)        | ✅ **15/15 GEÇTİ** (#7 Sprint 1 FK'lerine daraltıldı, bkz. D21)                                            |
| `tests/sprint2_checks.sql` (yeniden)        | ✅ **7/7 GEÇTİ**                                                                                           |

Gönderilen SQL'in repodaki dosyalarla aynı olduğu SHA-256 ile doğrulandı.

### Otomatik testler

| Komut                                 | Sonuç                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| `npm run lint`                        | ✅                                                                                   |
| `npm test` (unit + mock + SQL/PGlite) | ✅ **78/78** (9 dosya; yeni `sprint3-rules.test.js` 13 test)                         |
| `npm run test:live`                   | ✅ **8/8** (yeni: teslim noktaları okunuyor, anon nokta ekleyemiyor)                 |
| `npm run test:e2e` (mock)             | ✅ **40/40** (masaüstü + mobil; yeni: nokta sayfası, "Şu an nerede?", kategori hapı) |
| `E2E_LIVE=1 npm run test:e2e`         | ✅ **38 geçti, 2 atlandı** (bağlantı hatası senaryosu yalnızca mock)                 |

Mobil görünüm 390 px'te Playwright ekran görüntüsüyle ayrıca gözle kontrol edildi.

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
