-- Buluntu · Sprint 3 örnek verisi: 3 teslim noktası (kurgusal, temsili)
-- 005 migration'ından sonra çalıştırılır. Tekrar çalıştırılabilir:
-- noktalar doğal anahtarla (ad) eklenir; eşyalara yalnızca noktası boşsa atama yapılır.
-- Telefon bilinçli olarak boş: gerçek bir numaraya denk gelecek uydurma numara yazılmaz.

insert into teslim_noktasi (yer_id, ad, calisma_saatleri, aciklama)
select y.id, v.ad, v.saat, v.aciklama
from (values
  ('Kütüphane',      'Kütüphane Binası', 'Kütüphane Danışma Bankosu',
   'Hafta içi 08:30–20:00 · Cumartesi 10:00–16:00', 'Giriş katında, turnikelerin yanında.'),
  ('Öğrenci işleri', 'İdari Bina',       'Öğrenci İşleri Kayıp Eşya Masası',
   'Hafta içi 08:30–17:30', 'Zemin kat, 3 numaralı banko.'),
  ('Ana giriş',      'Kampüs Girişi',    'Ana Giriş Güvenlik Noktası',
   'Her gün, 24 saat', 'Ana kapıdaki güvenlik kulübesi.')
) as v (yer_ad, bina, ad, saat, aciklama)
join yer y on y.ad = v.yer_ad and y.bina = v.bina
on conflict (ad) do nothing;

-- Bulunmuş (aranmayan) eşyaları bulunduğu yere en yakın noktaya ata
update esya e
set teslim_noktasi_id = n.id
from yer y, teslim_noktasi n
where y.id = e.yer_id
  and e.teslim_noktasi_id is null
  and e.durum <> 'araniyor'
  and n.ad = case
    when y.ad = 'Kütüphane'                                         then 'Kütüphane Danışma Bankosu'
    when y.ad in ('Ana giriş', 'Öğrenci kafeteryası', 'Bahçe')     then 'Ana Giriş Güvenlik Noktası'
    else 'Öğrenci İşleri Kayıp Eşya Masası'
  end;
