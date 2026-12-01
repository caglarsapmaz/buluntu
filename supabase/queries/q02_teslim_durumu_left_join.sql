-- Q02 · LEFT JOIN
-- Amaç: Teslim kaydı olmayan eşyalar dahil her eşyanın teslim bilgisini göstermek.
-- Teslim edilmemiş eşyalarda teslim_tarihi NULL gelir.
-- Kullanım: Eşya detay penceresindeki "Teslim tarihi" alanı.
select e.id, e.baslik, e.durum, t.teslim_tarihi, t.teslim_notu
from esya e
left join teslim t on t.esya_id = e.id
order by t.teslim_tarihi nulls last, e.id;
