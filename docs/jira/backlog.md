# Product backlog

Format (PDF s.8): **Bir [kim] olarak, [ne] istiyorum, böylece [neden].**
Story point: 1 · 2 · 3 · 5 (Fibonacci). Öncelik: Highest > High > Medium > Low.

> `REF-…` kodları geçicidir. Gerçek Jira kodları için `issue-mapping.md`.
> Teknik işler story değil, story altındaki **alt görevdir** (PDF s.9).

---

## Sprint 1 · Temel

### REF-US0 · Güvenli eşya veritabanı — Epic REF-E1 · 3 SP · Highest

Bir kayıp eşya bürosu görevlisi olarak, eşya kayıtlarının tek ve güvenli bir veritabanında
tutulmasını istiyorum, böylece kayıtlar dağılmaz ve yetkisiz kişilerce değiştirilemez.

Kabul kriterleri

- Dört tablo (kategori, yer, esya, teslim) Supabase'de PK/FK ile oluşturulmuş; 46 örnek satır var.
- Publishable key ile yapılan ekleme / güncelleme / silme denemeleri reddediliyor.
- Uygulama veritabanından en az bir gerçek satır okuyabiliyor.

| Ref     | Alt görev                                         | Dosya                                   |
| ------- | ------------------------------------------------- | --------------------------------------- |
| REF-T01 | Supabase projesi `buluntu` kurulumu               | docs/SETUP.md                           |
| REF-T02 | RLS + salt okunur yetkiler                        | supabase/migrations/002_sprint1_rls.sql |
| REF-T03 | Sprint 1 doğrulama sorgusu                        | supabase/tests/sprint1_checks.sql       |
| REF-T04 | Canlı bağlantı + yetki testi                      | tests/integration/live/supabase.test.js |
| REF-T05 | Proje iskeleti (Vite, ESLint, Vitest, Playwright) | package.json                            |

Bağımlılık: yok. Engel: Supabase hesabı kullanıcı tarafından açılmalı.

### REF-US1 · Bulunan eşyaları görmek — Epic REF-E2 · 5 SP · Highest · Sprint 1 → 2

Bir öğrenci olarak, kampüste bulunan eşyaları kategori ve konum bilgileriyle görmek istiyorum,
böylece kaybettiğim eşyayı kolayca bulabilirim.

Kabul kriterleri

- Bulunan eşyaların kategori, konum ve tarih bilgileri görüntülenir.
- Kayıtlar gerçek Supabase veritabanından okunur.
- Teslim durumu her kayıt için açıkça belirtilir.

| Ref     | Alt görev                           | Sprint | Dosya                                      |
| ------- | ----------------------------------- | ------ | ------------------------------------------ |
| REF-T06 | ER diyagramı                        | 1      | docs/database/er-diagram.svg               |
| REF-T07 | Veritabanı şeması                   | 1      | supabase/migrations/001_sprint1_schema.sql |
| REF-T08 | Örnek veri (46 satır)               | 1      | supabase/seed.sql                          |
| REF-T09 | Supabase JS bağlantısı              | 1      | src/lib/supabase.js                        |
| REF-T10 | JOIN sorguları Q01, Q02, Q04        | 2      | supabase/queries/                          |
| REF-T11 | `v_esya_detay` View'ı               | 2      | supabase/migrations/003_sprint2_views.sql  |
| REF-T12 | Listeleme arayüzü + detay penceresi | 2      | src/pages/esyalar.js                       |

Story, Sprint 2'de kabul kriterleri karşılanınca Done olur (Sprint 1'den devreder).

---

## Sprint 2 · Görmek

### REF-US2 · Eşyaları aramak ve filtrelemek — Epic REF-E2 · 3 SP · High

Bir öğrenci olarak, kayıp ve bulunan eşyaları isim, kategori, konum ve durum bilgilerine göre
filtrelemek istiyorum, böylece aradığım eşyaya daha hızlı ulaşabilirim.

Kabul kriterleri

- Eşya adına göre arama yapılabilir (Türkçe büyük/küçük harf duyarsız).
- Kategori, konum ve durum filtreleri birlikte kullanılabilir.
- Sonuç bulunamadığında açıklayıcı bir mesaj gösterilir.

| Ref     | Alt görev                         | Dosya                                                |
| ------- | --------------------------------- | ---------------------------------------------------- |
| REF-T13 | Arama + filtre + sıralama mantığı | src/utils/filter.js                                  |
| REF-T14 | Filtre formu ve boş sonuç durumu  | src/pages/esyalar.js                                 |
| REF-T15 | Unit + E2E testleri               | tests/unit/filter.test.js, tests/e2e/esyalar.spec.js |

Bağımlılık: REF-US1.

### REF-US3 · Teslim kayıtlarını görmek — Epic REF-E2 · 2 SP · High

Bir kayıp eşya bürosu görevlisi olarak, sahibine teslim edilmiş eşyaların kayıtlarını görmek
istiyorum, böylece hangi eşyanın ne zaman teslim edildiğini takip edebilirim.

Kabul kriterleri

- Teslim kayıtları eşya adı ve teslim tarihiyle birlikte görüntülenir.
- Henüz teslim edilmemiş eşyalar teslim listesinde görünmez.

| Ref     | Alt görev               | Dosya                                     |
| ------- | ----------------------- | ----------------------------------------- |
| REF-T16 | `v_teslim_detay` View'ı | supabase/migrations/003_sprint2_views.sql |
| REF-T17 | Teslim kayıtları ekranı | src/pages/teslimler.js                    |
| REF-T18 | E2E testi               | tests/e2e/sayfalar.spec.js                |

### REF-US4 · Durum özetini görmek — Epic REF-E2 · 2 SP · Medium

Bir kayıp eşya bürosu görevlisi olarak, toplam, teslim bekleyen, teslim edilen ve aranan eşya
sayılarını bir bakışta görmek istiyorum, böylece büronun iş yükünü takip edebilirim.

Kabul kriterleri

- Dört sayı veritabanındaki View'dan gelir, uygulamada sabit yazılmaz.
- Eşyası olmayan bir kategori özette 0 ile görünür.

| Ref     | Alt görev                              | Dosya                                     |
| ------- | -------------------------------------- | ----------------------------------------- |
| REF-T19 | `v_kategori_ozet` View'ı               | supabase/migrations/003_sprint2_views.sql |
| REF-T20 | GROUP BY/HAVING ve alt sorgu: Q03, Q05 | supabase/queries/                         |
| REF-T21 | İstatistik şeridi                      | src/pages/esyalar.js                      |

---

## Sprint 3 · Değiştirmek (planlandı, başlanmadı)

| Ref     | Story / alt görev                                                                                                                     | SP  | Öncelik |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------- | --- | ------- |
| REF-US5 | Bir görevli olarak, sisteme e-posta ve şifreyle giriş yapmak istiyorum, böylece yalnızca yetkili kişiler kayıt değiştirebilir.        | 3   | High    |
| REF-T22 | ↳ Supabase Auth + giriş ekranı; `gorevli` tablosu ile rol (user_metadata kullanılmaz)                                                 |     |         |
| REF-T23 | ↳ RLS yazma politikaları: `to authenticated using (is_gorevli())`                                                                     |     |         |
| REF-US6 | Bir görevli olarak, yeni bulunan bir eşyayı kaydetmek istiyorum, böylece öğrenciler listede görebilir.                                | 5   | High    |
| REF-T24 | ↳ BL-S3-01: CHECK migration (tür, durum, tür–durum uyumu, boş başlık)                                                                 |     |         |
| REF-T25 | ↳ Ekleme formu + doğrulama + başarı/hata bildirimi                                                                                    |     |         |
| REF-US7 | Bir görevli olarak, hatalı bir kaydı düzeltmek veya silmek istiyorum, böylece liste doğru kalır.                                      | 3   | Medium  |
| REF-T26 | ↳ Güncelleme formu, silme onayı (teslimi olan eşya silinemez)                                                                         |     |         |
| REF-US8 | Bir görevli olarak, eşyayı sahibine teslim ettiğimde bunu tek adımda kaydetmek istiyorum, böylece durum ve teslim kaydı hiç çelişmez. | 5   | High    |
| REF-T27 | ↳ `teslim_et(esya_id, not)` RPC: tek transaction'da teslim INSERT + esya UPDATE                                                       |     |         |
| REF-T28 | ↳ Yetki ve güvenlik testleri (anon / görevli / başka kullanıcı)                                                                       |     |         |

## Sprint 4 · Parlatmak (planlandı, başlanmadı)

| Ref      | Story / alt görev                                                                                                                         | SP  | Öncelik |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --- | ------- |
| REF-US9  | Bir görevli olarak, kategori ve konuma göre kayıp/bulunan dağılımını görmek istiyorum, böylece hangi alanlarda önlem alınacağını bilirim. | 5   | High    |
| REF-T29  | ↳ Q06 (CTE), Q07 (teslim oranı), rapor View'ları                                                                                          |     |         |
| REF-T30  | ↳ Rapor ekranı (View'dan beslenir)                                                                                                        |     |         |
| REF-US10 | Bir görevli olarak, eşyaların ortalama kaç günde sahibine ulaştığını görmek istiyorum, böylece büronun hızını ölçebilirim.                | 2   | Medium  |
| REF-T31  | ↳ Q08 ortalama teslim süresi                                                                                                              |     |         |
| REF-US11 | Bir öğretim görevlisi olarak, uygulamayı canlı bir adresten açmak istiyorum, böylece demoyu kurulum yapmadan izleyebilirim.               | 3   | High    |
| REF-T32  | ↳ Vercel deployment, final testler, performans kontrolü, demo senaryosu                                                                   |     |         |
