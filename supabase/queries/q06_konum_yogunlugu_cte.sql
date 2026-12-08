-- Q06 · CTE (WITH)
-- Amaç: Her konumda kaç kayıt olduğunu ve bu konumun tüm kayıtlar içindeki payını bulmak.
-- İlk CTE konum başına sayar, ikincisi genel toplamı bulur; son sorgu ikisini birleştirir.
-- Kullanım: Rapor ekranında "en yoğun konumlar" (v_rapor_konum bu sorgunun View hâli).
with konum_sayilari as (
  select y.ad as konum, y.bina,
         count(*)                                              as kayit,
         count(*) filter (where e.bildirim_turu = 'kayip')     as kayip,
         count(*) filter (where e.bildirim_turu = 'bulunan')   as bulunan
  from esya e
  join yer y on y.id = e.yer_id
  group by y.ad, y.bina
),
genel as (
  select sum(kayit) as n from konum_sayilari
)
select k.konum, k.bina, k.kayit, k.kayip, k.bulunan,
       round(100.0 * k.kayit / g.n, 1) as yuzde
from konum_sayilari k
cross join genel g
order by k.kayit desc, k.konum;
