# Haftalık Rapor — Sprint 2 · Görmek

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi) · **Product Owner:** öğretim görevlisi
**Çalışma tarihi:** 2 Aralık 2026 (telafi) · **Jira:** `BLT Sprint 2`, rapor kartı BLT-34
**Sprint hedefi:** İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve
responsive listeleme ekranlarında göstermek.

> **Telafi notu:** COP31 nedeniyle önceki haftalarda şehir dışındaydım; Sprint 2 de **2 Aralık
> 2026'da telafi çalışması** olarak, Sprint 1 ile aynı gün yapıldı. Sitenin amacı Sprint 1
> raporunun 1. bölümünde anlatılıyor.

## 1. Sprint hedefi tuttu mu?

**Evet.** 003 View'ları Supabase'de çalıştırıldı; `sprint2_checks.sql` **7/7 GEÇTİ** (3 View, hepsi
`security_invoker = true`). Q01–Q05 SQL Editor'da çalıştı ve çıktıları yerel PGlite çıktılarıyla
birebir aynı (`docs/database/query-results-supabase.md`). Ekranlar gerçek Supabase verisiyle uçtan
uca testten geçti.

## 2. Bu sprintte ne yaptım?

### 2.1 Sorgular: Q01–Q05 (BLT-18, BLT-31)

Her sorgu `supabase/queries/` altında ayrı dosya; ne sorduğu, hangi tekniği kullandığı ve çıktısı
`docs/database/queries.md`'de yazılı.

| Sorgu | Teknik               | Ne soruyor?                                                                                 |
| ----- | -------------------- | ------------------------------------------------------------------------------------------- |
| Q01   | INNER JOIN (3 tablo) | Eşyaları kategori ve konum adlarıyla listele                                                |
| Q02   | LEFT JOIN            | Her eşyanın teslim durumu; teslimi olmayanlar da görünsün (NULL)                            |
| Q03   | GROUP BY + HAVING    | Kategori başına eşya sayısı; yalnızca 4 ve üstü olanlar                                     |
| Q04   | CASE WHEN            | Kod halindeki tür ve durumları okunur etikete çevir (`teslim_bekliyor` → "Teslim bekliyor") |
| Q05   | Alt sorgu            | Eşya sayısı kategori ortalamasının üstünde olan kategoriler                                 |

Neden LEFT JOIN? Teslim edilmemiş eşyanın `teslim` tablosunda satırı yok; INNER JOIN onları
listeden düşürürdü. Q03'te WHERE satırları gruplamadan önce, HAVING ise grupları gruplamadan sonra
süzer.

### 2.2 View'lar (BLT-19, BLT-26, BLT-30)

Uygulama tablolara değil View'lara bakıyor; JOIN mantığı veritabanında tek yerde duruyor.

- `v_esya_detay`: eşya + kategori + konum + (varsa) teslim tarihi. Liste ve detay ekranının kaynağı.
- `v_kategori_ozet`: kategori başına toplam, aranan, teslim bekleyen, teslim edilen sayıları
  (`count(e.id) filter (where …)`; LEFT JOIN'den gelen boş satırı saymamak için `count(*)` değil
  `count(e.id)`). İstatistik şeridinin kaynağı.
- `v_teslim_detay`: teslim kayıtları, eşya ve konum bilgisiyle. Teslim ekranının kaynağı (zorunlu 2
  View'un üstünde, karar D4).

Hepsi **`security_invoker = true`**: View, okuyan kişinin yetkisiyle çalışır ve RLS'yi atlayamaz.
(PostgreSQL'de View varsayılan olarak sahibinin yetkisiyle çalışır; Supabase'de bu bir güvenlik
açığı olur.)

### 2.3 Ekranlar (BLT-20, BLT-22, BLT-23, BLT-27, BLT-32)

- **Eşya listesi + detay penceresi:** kart listesi; tıklayınca kategori, konum, tarih, durum ve
  teslim bilgisi.
- **Arama ve filtreler:** başlıkta metin araması (Türkçe büyük/küçük harf kuralıyla, `İ/i` ve `I/ı`
  doğru eşleşir), kategori / konum / durum filtresi, tarihe göre sıralama. 24 kayıt olduğu için
  filtreleme istemcide yapılıyor (karar D9); veri büyürse servis katmanında sunucuya taşınabilir.
- **Teslim kayıtları ekranı:** hangi eşya, ne zaman, nereden teslim edildi.
- **İstatistik şeridi:** toplam, aranan, teslim bekleyen, teslim edilen; `v_kategori_ozet`'ten.
- **Durumlar:** yükleniyor, boş sonuç, bağlantı hatası + "Tekrar dene".
- **Responsive:** masaüstü (1440 px) ve mobil (390 px) test edildi. Durum rozetleri renk + nokta +
  metinle gösteriliyor; renk tek başına anlam taşımıyor.
- Hash yönlendirme (`#/teslimler`): statik barındırmada ek ayar gerektirmez (karar D8).

### 2.4 Testler (BLT-24, BLT-28)

- Test verisi elle yazılmadı: `npm run db:fixtures` View'ları PGlite'ta çalıştırıp çıktıyı fixture
  olarak kaydediyor. Böylece sahte API ile gerçek veritabanı aynı veriyi döndürüyor (karar D6).
- Unit testler: filtre, sıralama, tarih biçimi, DOM yardımcıları.
- SQL testleri (PGlite, gerçek PostgreSQL): View kolonları, `security_invoker`, Q01–Q05 sonuçları.
- Playwright E2E: liste, arama, filtre, sıralama, detay, teslim ekranı, mobil görünüm.

## 3. Jira işleri

| Kod    | İş                                                  | Durum    |
| ------ | --------------------------------------------------- | -------- |
| BLT-13 | Story: Bulunan eşyaları görmek (Sprint 1'den devir) | ✅ Tamam |
| BLT-21 | Story: Eşyaları aramak ve filtrelemek               | ✅ Tamam |
| BLT-25 | Story: Teslim kayıtlarını görmek                    | ✅ Tamam |
| BLT-29 | Story: Durum özetini görmek                         | ✅ Tamam |
| BLT-18 | Q01 INNER JOIN, Q02 LEFT JOIN, Q04 CASE WHEN        | ✅       |
| BLT-19 | `v_esya_detay`                                      | ✅       |
| BLT-20 | Eşya listesi + detay penceresi                      | ✅       |
| BLT-22 | Arama, filtre ve sıralama mantığı                   | ✅       |
| BLT-23 | Filtre formu ve boş sonuç durumu                    | ✅       |
| BLT-24 | Unit ve E2E testleri                                | ✅       |
| BLT-26 | `v_teslim_detay`                                    | ✅       |
| BLT-27 | Teslim kayıtları ekranı                             | ✅       |
| BLT-28 | E2E testi (teslim ekranı)                           | ✅       |
| BLT-30 | `v_kategori_ozet`                                   | ✅       |
| BLT-31 | Q03 GROUP BY + HAVING, Q05 alt sorgu                | ✅       |
| BLT-32 | İstatistik şeridi                                   | ✅       |

## 4. Testler ve doğrulama (2 Aralık 2026)

| Ne                                           | Sonuç                                           |
| -------------------------------------------- | ----------------------------------------------- |
| `sprint2_checks.sql` (Supabase)              | ✅ 7/7 GEÇTİ                                    |
| Q01–Q05 Supabase SQL Editor                  | ✅ çıktılar yerel PGlite ile birebir aynı       |
| Unit + mock entegrasyon (yerel)              | ✅ 40/40                                        |
| SQL testleri (PGlite)                        | ✅ 25/25                                        |
| Playwright E2E (masaüstü + mobil, sahte API) | ✅ 32/32                                        |
| `npm run test:live`                          | ✅ 6/6                                          |
| E2E gerçek Supabase (`E2E_LIVE=1`)           | ✅ 30 geçti, 2 bilerek atlandı (hata senaryosu) |

## 5. Demo (ekran görüntüleri)

Görüntüler 8 Aralık 2026'da güncel arayüzle, canlı Supabase verisinden alındı:

- `docs/screenshots/sprint-2/01-esyalar-tam-sayfa.png` — liste ve istatistik şeridi
- `docs/screenshots/sprint-2/02-filtre-elektronik-bekleyen.png` — Elektronik + Teslim bekliyor filtresi
- `docs/screenshots/sprint-2/03-detay-teslim-edildi.png` — teslim edilmiş bir eşyanın detayı
- `docs/screenshots/sprint-2/04-teslim-kayitlari.png` — teslim kayıtları ekranı
- `docs/screenshots/sprint-2/05-mobil-esyalar.png` — mobil görünüm

## 6. Veritabanında ne değişti? (SQL)

```sql
create or replace view v_esya_detay with (security_invoker = true) as
select e.id, e.baslik, e.aciklama, e.kategori_id, k.ad as kategori_adi,
       e.yer_id, y.ad as yer_adi, y.bina, e.bildirim_turu, e.durum,
       e.olay_tarihi, t.teslim_tarihi
from esya e
join kategori k on k.id = e.kategori_id
join yer y      on y.id = e.yer_id
left join teslim t on t.esya_id = e.id;

create or replace view v_kategori_ozet with (security_invoker = true) as
select k.id as kategori_id, k.ad as kategori_adi, count(e.id) as toplam,
       count(e.id) filter (where e.durum = 'araniyor')        as kayip_sayisi,
       count(e.id) filter (where e.durum = 'teslim_bekliyor') as teslim_bekleyen,
       count(e.id) filter (where e.durum = 'teslim_edildi')   as teslim_edilen
from kategori k left join esya e on e.kategori_id = k.id
group by k.id, k.ad;
-- + v_teslim_detay; sorgular: supabase/queries/q01–q05
```

## 7. Karşılaşılan sorunlar

Teknik olarak engelleyici bir sorun yaşanmadı. Asıl sorun zamandı: iki sprint telafi nedeniyle aynı
güne sığdırıldı; ekran görüntüleri o gün alınamadı, 8 Aralık'ta tamamlandı.

## 8. Retro

- **Devam:** Test verisini elle yazmak yerine SQL'den üretmek (fixture'lar View çıktısı).
- **Bırak:** İki sprinti aynı güne sıkıştırmak.
- **Başla:** Her story bitince Jira'da Done'a almak ve o gün daily'ye yazmak.

## 9. Gelecek sprintin hedefi

Yetkili görevlinin eşya ve teslim kaydı ekleyip değiştirebilmesi; CHECK kuralları ve yazma
politikalarıyla kuralların veritabanında zorunlu olması.
