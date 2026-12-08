-- Buluntu · Sprint 2 · View'lar
-- security_invoker = true: View, sorguyu çalıştıranın yetkisiyle çalışır,
-- böylece tablolardaki RLS politikaları atlanamaz.

create or replace view v_esya_detay
with (security_invoker = true) as
select
  e.id,
  e.baslik,
  e.aciklama,
  e.kategori_id,
  k.ad  as kategori_adi,
  e.yer_id,
  y.ad  as yer_adi,
  y.bina,
  e.bildirim_turu,
  e.durum,
  e.olay_tarihi,
  t.teslim_tarihi
from esya e
join kategori k on k.id = e.kategori_id
join yer y      on y.id = e.yer_id
left join teslim t on t.esya_id = e.id;

-- Eşyası olmayan kategoriler de 0 değerleriyle gelir (LEFT JOIN).
-- kayip_sayisi: hâlâ aranan kayıp bildirimleri (durum = araniyor).
create or replace view v_kategori_ozet
with (security_invoker = true) as
select
  k.id  as kategori_id,
  k.ad  as kategori_adi,
  count(e.id)                                              as toplam,
  count(e.id) filter (where e.durum = 'araniyor')          as kayip_sayisi,
  count(e.id) filter (where e.durum = 'teslim_bekliyor')   as teslim_bekleyen,
  count(e.id) filter (where e.durum = 'teslim_edildi')     as teslim_edilen
from kategori k
left join esya e on e.kategori_id = k.id
group by k.id, k.ad;

-- Teslim kayıtları ekranı: yalnızca gerçek teslim satırları (INNER JOIN).
create or replace view v_teslim_detay
with (security_invoker = true) as
select
  t.id,
  t.esya_id,
  e.baslik,
  k.ad  as kategori_adi,
  y.ad  as yer_adi,
  y.bina,
  e.olay_tarihi,
  t.teslim_tarihi,
  t.teslim_notu
from teslim t
join esya e     on e.id = t.esya_id
join kategori k on k.id = e.kategori_id
join yer y      on y.id = e.yer_id;

revoke all on v_esya_detay, v_kategori_ozet, v_teslim_detay from anon, authenticated;
grant select on v_esya_detay, v_kategori_ozet, v_teslim_detay to anon, authenticated;
