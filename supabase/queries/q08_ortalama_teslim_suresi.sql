-- Q08 · GROUPING SETS + tarih farkı
-- Amaç: Eşyaların bulunduğu/kaybolduğu günden sahibine teslimine kadar ortalama kaç gün geçtiğini
-- kategori bazında ve tüm kayıtlar için ("Tümü") tek sorguda bulmak.
-- Teslim zamanı kampüs saatine (Europe/Istanbul) çevrilip güne indirgenir.
-- Kullanım: Rapor ekranındaki "ortalama teslim süresi".
select coalesce(k.ad, 'Tümü') as kategori,
       count(*) as teslim_sayisi,
       round(avg((t.teslim_tarihi at time zone 'Europe/Istanbul')::date - e.olay_tarihi), 1)
         as ortalama_gun,
       min((t.teslim_tarihi at time zone 'Europe/Istanbul')::date - e.olay_tarihi) as en_kisa_gun,
       max((t.teslim_tarihi at time zone 'Europe/Istanbul')::date - e.olay_tarihi) as en_uzun_gun
from teslim t
join esya e     on e.id = t.esya_id
join kategori k on k.id = e.kategori_id
group by grouping sets ((k.ad), ())
order by grouping(k.ad), ortalama_gun, kategori;
