-- Q04 · CASE WHEN
-- Amaç: Veritabanındaki kod değerlerini kullanıcının okuyacağı Türkçe etiketlere çevirmek.
-- Kullanım: Arayüzdeki durum rozetleri aynı eşlemeyi kullanır (src/utils/format.js).
select e.id, e.baslik,
       case e.bildirim_turu
         when 'kayip'   then 'Kayıp bildirimi'
         when 'bulunan' then 'Bulunan eşya'
       end as bildirim,
       case e.durum
         when 'araniyor'        then 'Aranıyor'
         when 'teslim_bekliyor' then 'Teslim bekliyor'
         when 'teslim_edildi'   then 'Teslim edildi'
         else 'Bilinmiyor'
       end as durum_etiketi
from esya e
order by e.id;
