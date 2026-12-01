-- Q03 · GROUP BY + HAVING
-- Amaç: En az 4 kaydı olan kategorileri, kayıt sayısıyla birlikte bulmak.
-- WHERE satırları gruplamadan önce, HAVING grupları gruplamadan sonra süzer.
-- Kullanım: Rapor ekranında "en çok eşya bildirilen kategoriler" (Sprint 4).
select k.ad as kategori, count(*) as esya_sayisi
from esya e
join kategori k on k.id = e.kategori_id
group by k.ad
having count(*) >= 4
order by esya_sayisi desc, kategori;
