-- Q07 · LEFT JOIN + toplama + oran
-- Amaç: Her kategoride kayıtların yüzde kaçının sahibine teslim edildiğini bulmak.
-- LEFT JOIN sayesinde hiç teslimi olmayan kategoriler de 0 ile görünür; nullif sıfıra bölmeyi önler.
-- Kullanım: Rapor ekranındaki "teslim oranı" çubukları (v_rapor_kategori).
select k.ad as kategori,
       count(e.id) as toplam,
       count(t.id) as teslim_edilen,
       round(100.0 * count(t.id) / nullif(count(e.id), 0), 1) as teslim_orani_yuzde
from kategori k
left join esya e   on e.kategori_id = k.id
left join teslim t on t.esya_id = e.id
group by k.ad
order by teslim_orani_yuzde desc nulls last, kategori;
