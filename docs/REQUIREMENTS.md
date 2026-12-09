# Gereksinim kontrol listesi

Kaynak: öğretim görevlisinin "VT – Proje Geliştirme" dokümanı (26 sayfa; s.23 teslim listesi,
s.24 puanlama). Depoda tutulmaz (`proje.pdf`, `.gitignore`).

Durum: ✅ Tamamlandı ve doğrulandı · 🟡 Tamamlandı, harici doğrulama bekliyor ·
👤 Kullanıcı işlemi bekliyor · ❌ Başarısız · 📅 Gelecek sprint için planlandı

"Yerel doğrulama" = PGlite üzerinde gerçek PostgreSQL ile test. "Canlı doğrulama" = Supabase.

## Veritabanı (35 puan)

| Gereksinim                 | Sprint    | Dosya                    | Durum | Doğrulama                                                         |
| -------------------------- | --------- | ------------------------ | ----- | ----------------------------------------------------------------- |
| En az 4 tablo, PK ve FK    | 1         | migrations/001           | ✅    | yerel ✅ · Supabase sprint1_checks 15/15 (2 Ara)                  |
| En az 2 CHECK kuralı       | 3         | migrations/004, 005, 007 | ✅    | yerel ✅ · Supabase sprint3_checks 18/18 (BLT-42)                 |
| 30+ satır örnek veri (46)  | 1         | supabase/seed.sql        | ✅    | sprint1_checks #6: Supabase'de 46 ✅                              |
| 8 sorgu: JOIN              | 2         | queries/q01, q02         | ✅    | yerel ✅ · Supabase SQL Editor ✅ (çıktı yerelle aynı)            |
| GROUP BY + HAVING          | 2         | queries/q03              | ✅    | aynı                                                              |
| CASE WHEN                  | 2         | queries/q04              | ✅    | aynı                                                              |
| Alt sorgu                  | 2         | queries/q05              | ✅    | aynı                                                              |
| CTE (WITH)                 | 4         | queries/q06              | ✅    | yerel ✅ · Supabase ✅ (çıktı yerelle aynı, BLT-54)               |
| Q07, Q08                   | 4         | queries/q07, q08         | ✅    | yerel ✅ · Supabase ✅ (BLT-54, BLT-57)                           |
| En az 2 View (3 var)       | 2         | migrations/003           | ✅    | yerel ✅ · Supabase sprint2_checks 7/7                            |
| Her tabloda RLS + politika | 1 (erken) | migrations/002           | ✅    | yerel ✅ · `test:live` 6/6 · `rls_checks.sql` canlı 18/18 (9 Ara) |
| Yazma politikaları (Auth)  | 3         | migrations/006, 007      | ✅    | yerel ✅ · Supabase 18/18 · `test:live` (BLT-40)                  |

## Uygulama (20 puan)

| Gereksinim                        | Sprint | Dosya                         | Durum | Doğrulama                                                          |
| --------------------------------- | ------ | ----------------------------- | ----- | ------------------------------------------------------------------ |
| Gerçek veriyle listeleme ekranı   | 2      | src/pages/esyalar.js          | ✅    | E2E mock ✅ · `E2E_LIVE=1` gerçek Supabase ✅                      |
| Arama / filtre / sıralama         | 2      | src/utils/filter.js           | ✅    | unit + E2E ✅                                                      |
| Teslim kayıtları ekranı           | 2      | src/pages/teslimler.js        | ✅    | E2E mock ✅ · canlı ✅                                             |
| Yükleniyor / boş / hata durumları | 2      | src/components/states.js      | ✅    | E2E ✅                                                             |
| Responsive (375–1440 px)          | 2      | src/styles                    | ✅    | E2E mobil (390 px) + görsel kontrol                                |
| Ekleme formu                      | 3      | src/pages/panel.js, bildir.js | ✅    | PGlite + E2E ✅ · canlı Buldum → B-0001 (BLT-41)                   |
| Güncelleme ya da silme            | 3      | src/pages/panel.js            | ✅    | PGlite testleri ✅ (BLT-46)                                        |
| View'dan beslenen rapor ekranı    | 4      | src/pages/rapor.js            | ✅    | `v_rapor_konum`, `v_rapor_kategori` · E2E mock + canlı ✅ (BLT-55) |
| Bonus: kullanıcı girişi           | 3      | src/pages/giris.js            | ✅    | Supabase Auth, davetle görevli; canlı giriş ✅ (BLT-38)            |

## Süreç (30 puan)

| Gereksinim             | Durum    | Not                                                     |
| ---------------------- | -------- | ------------------------------------------------------- |
| Jira Scrum panosu      | ✅       | `buluntu.atlassian.net`, BLT; Sprint 1–4 gerçek tarihle |
| Günlük daily           | 🟡       | Jira kartı olarak (2 ve 8 Aralık); her gün değil        |
| 4 haftalık rapor       | ✅ (4/4) | `docs/reports/`; Jira'da rapor kartları İnceleme'de     |
| Dönüşümlü Scrum Master | 👤       | Tek kişilik ekip → hocanın onayı gerekli                |

## Demo (15 puan)

| Gereksinim      | Durum | Not                                                                                       |
| --------------- | ----- | ----------------------------------------------------------------------------------------- |
| 5 dk canlı demo | 🟡    | https://buluntu.vercel.app yayında; senaryo `docs/handover/DEMO_GUIDE.md`, prova edilmedi |
