# Veritabanı

PostgreSQL (Supabase). Tüm SQL `supabase/` klasöründedir; bu dosya ne yaptığını açıklar.

## Migration çalıştırma sırası

Supabase → **SQL Editor → New query** içine dosyayı yapıştır → **Run**. Sırayı bozma.

| Sıra | Dosya                                                | Sprint | Ne yapar                                                                                                                                                                |
| ---- | ---------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `supabase/migrations/001_sprint1_schema.sql`         | 1      | 4 tablo, PK/FK, UNIQUE, FK index'leri                                                                                                                                   |
| 2    | `supabase/migrations/002_sprint1_rls.sql`            | 1      | RLS açar, yazma yetkilerini geri alır, okuma politikaları                                                                                                               |
| 3    | `supabase/seed.sql`                                  | 1      | 46 satır kurgusal örnek veri (tekrar çalıştırılabilir)                                                                                                                  |
| 4    | `supabase/tests/sprint1_checks.sql`                  | 1      | Doğrulama: 15 satırın hepsi `GEÇTİ` olmalı                                                                                                                              |
| 5    | `supabase/migrations/003_sprint2_views.sql`          | 2      | 3 View (`security_invoker = true`)                                                                                                                                      |
| 6    | `supabase/tests/sprint2_checks.sql`                  | 2      | Doğrulama: 7 satırın hepsi `GEÇTİ` olmalı                                                                                                                               |
| 7    | `supabase/migrations/004_sprint3_checks.sql`         | 3      | CHECK kuralları: tür, durum, tür–durum uyumu, başlık                                                                                                                    |
| 8    | `supabase/migrations/005_sprint3_teslim_noktasi.sql` | 3      | `teslim_noktasi` tablosu, `esya.teslim_noktasi_id`, View'lar                                                                                                            |
| 9    | `supabase/seed_sprint3.sql`                          | 3      | 3 kurgusal teslim noktası, bekleyen eşyalara atama                                                                                                                      |
| 10   | `supabase/migrations/006_sprint3_gorevli.sql`        | 3      | `gorevli` tablosu, `is_gorevli()` (security definer)                                                                                                                    |
| 11   | `supabase/migrations/007_sprint3_yazma.sql`          | 3      | Görevli yazma politikaları, `bildirim`, `sahiplik_talebi`, `bildirim_gonder`, `talep_gonder`, `bildirim_onayla`, `teslim_et`, tutarlılık tetikleyicisi, panel View'ları |
| 12   | `supabase/migrations/008_sprint3_tarih_duzeltme.sql` | 3      | `bugun_tr()`: "bugün" Europe/Istanbul'a göre (sunucu UTC)                                                                                                               |
| 13   | `supabase/tests/sprint3_checks.sql`                  | 3      | Doğrulama: 18 satırın hepsi `GEÇTİ` olmalı                                                                                                                              |

Migration dosyaları `if not exists` / `create or replace` / `drop policy if exists` kullandığı için
yanlışlıkla iki kez çalıştırılırsa hata vermez ve veri silmez.

## ER diyagramı

Google Docs için: [`er-diagram.png`](er-diagram.png) · vektör: [`er-diagram.svg`](er-diagram.svg)
(`python3 scripts/er-diagram.py` ile şemadan üretilir).

```mermaid
erDiagram
  kategori ||--o{ esya : "1:N"
  yer      ||--o{ esya : "1:N"
  esya     ||--o| teslim : "1:0..1"

  kategori {
    bigint id PK
    text ad UK "NOT NULL"
    text aciklama
  }
  yer {
    bigint id PK
    text ad "NOT NULL, UNIQUE(ad, bina)"
    text bina "NOT NULL"
  }
  esya {
    bigint id PK
    bigint kategori_id FK "NOT NULL"
    bigint yer_id FK "NOT NULL"
    text baslik "NOT NULL"
    text aciklama
    text bildirim_turu "NOT NULL: kayip | bulunan"
    text durum "NOT NULL: araniyor | teslim_bekliyor | teslim_edildi"
    date olay_tarihi "NOT NULL"
    timestamptz kayit_zamani "DEFAULT now()"
  }
  teslim {
    bigint id PK
    bigint esya_id FK,UK "NOT NULL"
    timestamptz teslim_tarihi "NOT NULL"
    text teslim_notu
  }
```

## Veri sözlüğü

### kategori — eşya türleri

| Kolon    | Tip    | Kısıt            | Açıklama                 |
| -------- | ------ | ---------------- | ------------------------ |
| id       | bigint | PK, identity     | Kategori numarası        |
| ad       | text   | NOT NULL, UNIQUE | Örn. "Elektronik"        |
| aciklama | text   | —                | Kategoriye giren eşyalar |

### yer — kampüs konumları (temsili, gerçek bina planı değildir)

| Kolon | Tip    | Kısıt             | Açıklama                               |
| ----- | ------ | ----------------- | -------------------------------------- |
| id    | bigint | PK, identity      | Konum numarası                         |
| ad    | text   | NOT NULL          | Örn. "Kütüphane"                       |
| bina  | text   | NOT NULL          | Örn. "Kütüphane Binası"                |
|       |        | UNIQUE (ad, bina) | Aynı binada aynı adlı iki konum olamaz |

### esya — kayıp bildirimleri ve bulunan eşyalar

| Kolon         | Tip         | Kısıt                      | Açıklama                                        |
| ------------- | ----------- | -------------------------- | ----------------------------------------------- |
| id            | bigint      | PK, identity               | Arayüzde `BL-001` biçiminde gösterilir          |
| kategori_id   | bigint      | NOT NULL, FK → kategori.id |                                                 |
| yer_id        | bigint      | NOT NULL, FK → yer.id      | Kaybolduğu / bulunduğu yer                      |
| baslik        | text        | NOT NULL                   | Eşya adı                                        |
| aciklama      | text        | —                          | Ayırt edici özellikler (kişisel bilgi yazılmaz) |
| bildirim_turu | text        | NOT NULL                   | `kayip` veya `bulunan`                          |
| durum         | text        | NOT NULL                   | `araniyor`, `teslim_bekliyor`, `teslim_edildi`  |
| olay_tarihi   | date        | NOT NULL                   | Kaybolma / bulunma günü                         |
| kayit_zamani  | timestamptz | DEFAULT now()              | Kaydın sisteme girildiği an                     |

Tür–durum uyumu: `araniyor` yalnızca `kayip`, `teslim_bekliyor` yalnızca `bulunan` ile kullanılır;
`teslim_edildi` ikisinde de olabilir (kayıp bildirilen eşya sonradan bulunup teslim edilebilir).
Sprint 1–2'de bu kural `sprint1_checks.sql` ile **doğrulanıyor**; veritabanı seviyesinde CHECK
kısıtı olarak **Sprint 3'te** eklenecek (BL-S3-01).

### teslim — sahibine teslim kayıtları

| Kolon         | Tip         | Kısıt                          | Açıklama                                  |
| ------------- | ----------- | ------------------------------ | ----------------------------------------- |
| id            | bigint      | PK, identity                   |                                           |
| esya_id       | bigint      | NOT NULL, UNIQUE, FK → esya.id | UNIQUE: bir eşyanın en fazla bir teslimi  |
| teslim_tarihi | timestamptz | NOT NULL                       | Olay tarihinden önce olamaz (test edilir) |
| teslim_notu   | text        | —                              | Doğrulama notu, kişi adı içermez          |

## Tasarım kararları

- **3NF:** Kategori ve konum adları `esya` içinde tekrar edilmez, id ile bağlanır.
- **FK index'leri:** PostgreSQL FK kolonlarına otomatik index açmaz; `esya.kategori_id` ve
  `esya.yer_id` için açıldı. `teslim.esya_id` UNIQUE olduğu için zaten index'li.
- **CASCADE yok:** Teslim kaydı olan bir eşya silinemez (FK hatası verir). Bu bilerek seçildi;
  kayıt geçmişi yanlışlıkla kaybolmasın.
- **Durum ayrı tabloda değil:** Değerler sabit ve az olduğu için `text` + (Sprint 3'te) CHECK
  yeterli; ayrı tablo YAGNI olurdu.

## View'lar (Sprint 2)

| View              | Kaynak                                        | Kullanıldığı yer                |
| ----------------- | --------------------------------------------- | ------------------------------- |
| `v_esya_detay`    | esya ⨝ kategori ⨝ yer (INNER) + teslim (LEFT) | Eşyalar ekranı, detay penceresi |
| `v_kategori_ozet` | kategori ⟕ esya (LEFT) + `count … filter`     | Üstteki 4 istatistik            |
| `v_teslim_detay`  | teslim ⨝ esya ⨝ kategori ⨝ yer (INNER)        | Teslim kayıtları ekranı         |

Üçü de `with (security_invoker = true)` ile tanımlıdır: View'ı okuyan kişinin yetkisiyle çalışır,
tablolardaki RLS politikasını atlayamaz. Bu davranış `tests/sql/sprint2-views.test.js` içinde
politikayı geçici kaldırıp View'ın 0 satır döndürdüğü gösterilerek test edilir.

`v_kategori_ozet.kayip_sayisi` = durumu `araniyor` olan (hâlâ aranan) kayıp bildirimleri.
Böylece `toplam = kayip_sayisi + teslim_bekleyen + teslim_edilen` her zaman sağlanır.

## RLS ve yetkiler (Sprint 1'de erken uygulanan güvenlik)

PDF'teki plana göre RLS Sprint 3'ün konusu. Ancak veritabanı ilk günden internete açık ve
publishable key tarayıcıda göründüğü için **okuma güvenliği Sprint 1'de** kuruldu:

1. Dört tabloda `enable row level security`.
2. `revoke all … from anon, authenticated` → Supabase'in varsayılan geniş yetkileri geri alındı.
3. `grant select` → yalnızca okuma yetkisi.
4. Her tabloya `for select … using (true)` politikası: kurgusal veriler herkese açık okunabilir.
5. INSERT / UPDATE / DELETE politikası **yok** → yazma iki katmanda engelli (yetki + RLS).

Sprint 3'te Supabase Auth ile yalnızca yetkili görevlinin yazabildiği politikalar eklenecek
(bkz. `docs/jira/backlog.md`, BL-S3-xx). Yetki kararı kullanıcının değiştirebildiği
`user_metadata` ile **verilmeyecek**.

## Sorgular

Ayrıntılı açıklama ve gerçek çıktılar: [`queries.md`](queries.md).
Yerel (PGlite) çalıştırma çıktısı: [`query-results-local.md`](query-results-local.md) ·
Supabase SQL Editor çıktısı: [`query-results-supabase.md`](query-results-supabase.md).

## Görevli hesabı ekleme (elle, SQL Editor)

Görevli hesapları yalnızca davetle açılır (Supabase → Authentication → Sign In / Providers →
"Allow new users to sign up" kapalı). Yeni görevli için:

1. Authentication → Users → Add user → **Send invitation** (görevlinin e-postası).
2. SQL Editor'da (e-posta adresi repoya yazılmaz):
   `insert into gorevli (user_id, ad) select id, '<Ad Soyad>' from auth.users where email = '<e-posta>' on conflict (user_id) do nothing;`
3. Görevli e-postadaki bağlantıyla siteye gelir, **Şifre belirle** ekranında kendi şifresini seçer.
