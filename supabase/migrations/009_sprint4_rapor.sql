-- Buluntu · Sprint 4 · Rapor View'ları (REF-T29, REF-T31)
-- Rapor ekranı bu View'lardan beslenir. security_invoker: okuyanın yetkisi ve RLS geçerli.
-- Yalnızca toplu sayılar döner; kişisel bilgi ya da gizli alan içermez.

-- Konuma göre dağılım: CTE ile önce konum başına sayılar, sonra toplam içindeki payı
create or replace view v_rapor_konum
with (security_invoker = true) as
with konum_sayilari as (
  select
    y.id                                                        as yer_id,
    y.ad                                                        as konum,
    y.bina,
    count(e.id)                                                 as toplam,
    count(e.id) filter (where e.bildirim_turu = 'kayip')        as kayip_sayisi,
    count(e.id) filter (where e.bildirim_turu = 'bulunan')      as bulunan_sayisi,
    count(e.id) filter (where e.durum = 'teslim_edildi')        as teslim_edilen
  from yer y
  left join esya e on e.yer_id = y.id
  group by y.id, y.ad, y.bina
),
genel as (
  select sum(toplam) as n from konum_sayilari
)
select
  k.yer_id, k.konum, k.bina, k.toplam, k.kayip_sayisi, k.bulunan_sayisi, k.teslim_edilen,
  round(100.0 * k.toplam / nullif(g.n, 0), 1) as yuzde
from konum_sayilari k
cross join genel g;

-- Kategoriye göre teslim oranı ve ortalama teslim süresi (gün; kampüs saatine göre)
create or replace view v_rapor_kategori
with (security_invoker = true) as
select
  k.id                                                          as kategori_id,
  k.ad                                                          as kategori,
  count(e.id)                                                   as toplam,
  count(t.id)                                                   as teslim_edilen,
  round(100.0 * count(t.id) / nullif(count(e.id), 0), 1)        as teslim_orani,
  round(avg((t.teslim_tarihi at time zone 'Europe/Istanbul')::date - e.olay_tarihi), 1)
                                                                as ortalama_teslim_gun
from kategori k
left join esya e   on e.kategori_id = k.id
left join teslim t on t.esya_id = e.id
group by k.id, k.ad;

revoke all on v_rapor_konum, v_rapor_kategori from anon, authenticated;
grant select on v_rapor_konum, v_rapor_kategori to anon, authenticated;
