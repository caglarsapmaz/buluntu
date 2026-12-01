# Haftalık Rapor — Sprint 2 · Görmek

**Proje:** Buluntu · **Ekip:** Çağlar Sapmaz (tek kişi) · **PO:** öğretim görevlisi
**Sprint hedefi:** İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve
responsive listeleme ekranlarında göstermek.

> **Durum notu:** Sprint 2 de **2 Aralık 2026'da telafi çalışması** olarak, Sprint 1 ile aynı gün
> yapıldı. Tek kişilik çalışma hocanın onayına sunulmuştur.
>
> ⚠️ TASLAK — `[BEKLİYOR]` işaretli yerler Supabase/Jira kurulumu sonrası doldurulacak.

## 1. Sprint hedefi tuttu mu?

**Kısmen — [BEKLİYOR].** Sorgular, View'lar ve ekranlar tamam; yerel PostgreSQL ve mock API ile
test edildi. Gerçek Supabase verisiyle uçtan uca doğrulama bekleniyor.

## 2. Biten işler

`[BEKLİYOR: Jira kodları]`

- Q01 INNER JOIN, Q02 LEFT JOIN, Q04 CASE WHEN (REF-T10)
- Q03 GROUP BY + HAVING, Q05 alt sorgu (REF-T20)
- `v_esya_detay` (REF-T11), `v_kategori_ozet` (REF-T19), `v_teslim_detay` (REF-T16) — `security_invoker = true`
- Eşya listeleme + detay penceresi (REF-T12), istatistik şeridi (REF-T21)
- Arama, kategori/konum/durum filtresi, tarih sıralaması (REF-T13, T14)
- Teslim kayıtları ekranı (REF-T17)
- Yükleniyor / boş sonuç / hata + tekrar dene durumları, responsive arayüz
- Testler (REF-T15, T18): bkz. Demo

## 3. Bitmeyen işler ve nedeni

- Sorguların Supabase SQL Editor'da çalıştırılıp ekran görüntüsünün alınması — Supabase bekleniyor.
- Gerçek veriyle ekran görüntüleri ve `E2E_LIVE=1` testi — aynı neden.

## 4. Demo

Otomatik test sonuçları (2 Aralık 2026, yerel): unit + mock entegrasyon 40/40,
SQL (PGlite) 25/25, Playwright E2E 32/32 (masaüstü 1440 px + mobil 390 px).
`[BEKLİYOR]` gerçek Supabase verisiyle: liste, arama, filtre, detay, teslim kayıtları, mobil,
SQL Editor sonuçları, Jira Sprint 2 panosu.

## 5. Veritabanında ne değişti? (SQL)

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

## 6. Retro

- **Devam:** Test verisini elle yazmak yerine SQL'den üretmek (fixture'lar View çıktısı).
- **Bırak:** İki sprinti aynı güne sıkıştırmak.
- **Başla:** Sprint 3'te her story bitince Jira'da Done'a almak ve o gün daily'ye yazmak.

## 7. Gelecek sprintin hedefi

Yetkili görevlinin eşya ve teslim kaydı ekleyip değiştirebilmesi; CHECK kuralları ve yazma
politikalarıyla kuralların veritabanında zorunlu olması.
