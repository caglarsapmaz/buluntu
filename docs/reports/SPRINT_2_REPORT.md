# Haftalık Rapor — Sprint 2 · Görmek

**Proje:** Buluntu · **Ekip:** Çağlar Sapmaz (tek kişi) · **PO:** öğretim görevlisi
**Sprint hedefi:** İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve
responsive listeleme ekranlarında göstermek.

> **Durum notu:** Sprint 2 de **2 Aralık 2026'da telafi çalışması** olarak, Sprint 1 ile aynı gün
> yapıldı. Tek kişilik çalışma hocanın onayına sunulmuştur.
>
> ⚠️ TASLAK — Supabase doğrulaması 2 Aralık 2026'da yapıldı ve işlendi. Jira kodları işlendi. Kalan `[BEKLİYOR]` yer:
> ekran görüntüleri.

## 1. Sprint hedefi tuttu mu?

**Evet (teknik hedef), 2 Aralık 2026'da canlı doğrulandı.** 003 View'ları Supabase'de
çalıştırıldı; `sprint2_checks.sql` 7/7 GEÇTİ (3 View, hepsi `security_invoker=true`). Q01–Q05
SQL Editor'da çalıştı ve çıktıları yerel PGlite ile aynı (`docs/database/query-results-supabase.md`).
Ekranlar gerçek Supabase verisiyle E2E'den geçti: 30 test geçti, 2'si (bağlantı hatası senaryosu,
yalnızca mock modda üretilebilir) bilerek atlandı. Jira'da `BLT Sprint 2` 2 Aralık 2026'da açıldı; Sprint 1–2 raporları ve daily İnceleme'de, sprint hoca incelemesinden sonra kapatılacak.

## 2. Biten işler

Jira: `BLT Sprint 2` (story BLT-13, BLT-21, BLT-25, BLT-29 ✓).

- Q01 INNER JOIN, Q02 LEFT JOIN, Q04 CASE WHEN (BLT-18)
- Q03 GROUP BY + HAVING, Q05 alt sorgu (BLT-31)
- `v_esya_detay` (BLT-19), `v_kategori_ozet` (BLT-30), `v_teslim_detay` (BLT-26) — `security_invoker = true`
- Eşya listeleme + detay penceresi (BLT-20), istatistik şeridi (BLT-32)
- Arama, kategori/konum/durum filtresi, tarih sıralaması (BLT-22, BLT-23)
- Teslim kayıtları ekranı (BLT-27)
- Yükleniyor / boş sonuç / hata + tekrar dene durumları, responsive arayüz
- Testler (BLT-24, BLT-28): bkz. Demo

## 3. Bitmeyen işler ve nedeni

- SQL Editor sonuçlarının ve gerçek veriyle ekranların ekran görüntüleri — henüz alınmadı.

## 4. Demo

Otomatik test sonuçları (2 Aralık 2026, yerel): unit + mock entegrasyon 40/40,
SQL (PGlite) 25/25, Playwright E2E 32/32 (masaüstü 1440 px + mobil 390 px).
Canlı (2 Aralık 2026, gerçek Supabase): `sprint2_checks.sql` 7/7, Q01–Q05 çıktıları
(`docs/database/query-results-supabase.md`), `test:live` 6/6, `E2E_LIVE=1` E2E 30 geçti / 2 atlandı:
liste, arama, filtre, sıralama, detay, teslim kayıtları ve mobil senaryolar gerçek veriyle geçti.
`[BEKLİYOR]` ekran görüntüleri.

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
