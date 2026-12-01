# Gereksinim kontrol listesi

Kaynak: öğretim görevlisinin "VT – Proje Geliştirme" dokümanı (26 sayfa; s.23 teslim listesi,
s.24 puanlama). Depoda tutulmaz (`proje.pdf`, `.gitignore`).

Durum: ✅ Tamamlandı ve doğrulandı · 🟡 Tamamlandı, harici doğrulama bekliyor ·
👤 Kullanıcı işlemi bekliyor · ❌ Başarısız · 📅 Gelecek sprint için planlandı

"Yerel doğrulama" = PGlite üzerinde gerçek PostgreSQL ile test. "Canlı doğrulama" = Supabase.

## Veritabanı (35 puan)

| Gereksinim                 | Sprint    | Dosya                   | Durum | Doğrulama                                                         |
| -------------------------- | --------- | ----------------------- | ----- | ----------------------------------------------------------------- |
| En az 4 tablo, PK ve FK    | 1         | migrations/001          | 🟡    | `tests/sql/sprint1.test.js` ✅ · Supabase'de çalıştırılmadı       |
| En az 2 CHECK kuralı       | 3         | (planlı) migrations/004 | 📅    | BL-S3-01 / REF-T24                                                |
| 30+ satır örnek veri (46)  | 1         | supabase/seed.sql       | 🟡    | sprint1_checks #6 yerelde ✅                                      |
| 8 sorgu: JOIN              | 2         | queries/q01, q02        | 🟡    | `sprint2-queries.test.js` ✅                                      |
| GROUP BY + HAVING          | 2         | queries/q03             | 🟡    | aynı                                                              |
| CASE WHEN                  | 2         | queries/q04             | 🟡    | aynı                                                              |
| Alt sorgu                  | 2         | queries/q05             | 🟡    | aynı                                                              |
| CTE (WITH)                 | 4         | Q06                     | 📅    | REF-T29                                                           |
| Q07, Q08                   | 4         | —                       | 📅    | REF-T29, T31                                                      |
| En az 2 View (3 var)       | 2         | migrations/003          | 🟡    | `sprint2-views.test.js` ✅                                        |
| Her tabloda RLS + politika | 1 (erken) | migrations/002          | 🟡    | anon/authenticated yazma testleri ✅ yerel · `test:live` bekliyor |
| Yazma politikaları (Auth)  | 3         | —                       | 📅    | REF-T23                                                           |

## Uygulama (20 puan)

| Gereksinim                        | Sprint | Dosya                    | Durum | Doğrulama                                                          |
| --------------------------------- | ------ | ------------------------ | ----- | ------------------------------------------------------------------ |
| Gerçek veriyle listeleme ekranı   | 2      | src/pages/esyalar.js     | 🟡    | E2E (mock API) ✅ · gerçek Supabase ile bekliyor                   |
| Arama / filtre / sıralama         | 2      | src/utils/filter.js      | ✅    | unit + E2E ✅                                                      |
| Teslim kayıtları ekranı           | 2      | src/pages/teslimler.js   | 🟡    | E2E (mock) ✅                                                      |
| Yükleniyor / boş / hata durumları | 2      | src/components/states.js | ✅    | E2E ✅                                                             |
| Responsive (375–1440 px)          | 2      | src/styles               | ✅    | E2E mobil (390 px) + görsel kontrol                                |
| Ekleme formu                      | 3      | —                        | 📅    | REF-US6                                                            |
| Güncelleme ya da silme            | 3      | —                        | 📅    | REF-US7                                                            |
| View'dan beslenen rapor ekranı    | 4      | —                        | 📅    | REF-US9 (özet şeridi Sprint 2'de `v_kategori_ozet`'ten besleniyor) |
| Bonus: kullanıcı girişi           | 3      | —                        | 📅    | REF-US5                                                            |

## Süreç (30 puan)

| Gereksinim                 | Durum           | Not                                                        |
| -------------------------- | --------------- | ---------------------------------------------------------- |
| Jira Scrum panosu          | 👤              | Rehber + backlog + CSV hazır (`docs/jira/`)                |
| Günlük daily (Google Form) | 👤              | Form rehberi + bugünün taslağı (`docs/daily/`)             |
| 4 haftalık rapor           | 🟡 (2/4 taslak) | `docs/reports/`; Supabase doğrulaması sonrası tamamlanacak |
| Dönüşümlü Scrum Master     | 👤              | Tek kişilik ekip → hocanın onayı gerekli                   |

## Demo (15 puan)

| Gereksinim      | Durum | Not                                           |
| --------------- | ----- | --------------------------------------------- |
| 5 dk canlı demo | 📅    | Senaryo taslağı `docs/handover/DEMO_GUIDE.md` |
