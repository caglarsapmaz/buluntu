-- Q05 · Alt sorgu
-- Amaç: Kategori başına ortalama kayıt sayısından fazla eşyası olan kategorileri bulmak.
-- Ortalama = toplam eşya / toplam kategori (eşyası olmayan kategoriler de sayılır).
-- Kullanım: Rapor ekranında yoğun kategorilerin vurgulanması (Sprint 4).
select k.ad as kategori, count(e.id) as esya_sayisi
from kategori k
join esya e on e.kategori_id = k.id
group by k.id, k.ad
having count(e.id) > (
  select count(*)::numeric / (select count(*) from kategori)
  from esya
)
order by esya_sayisi desc;
