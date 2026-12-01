-- Q01 · INNER JOIN
-- Amaç: Her eşyayı kategori ve konum adlarıyla listelemek.
-- Kullanım: Eşyalar ekranının veri kaynağı (v_esya_detay bu sorgunun genişletilmiş hâli).
select e.id, e.baslik, k.ad as kategori, y.ad as yer, y.bina,
       e.bildirim_turu, e.durum, e.olay_tarihi
from esya e
inner join kategori k on k.id = e.kategori_id
inner join yer y      on y.id = e.yer_id
order by e.olay_tarihi desc, e.id;
