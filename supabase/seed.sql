-- Buluntu · Örnek veri (46 satır: 6 kategori, 8 yer, 24 eşya, 8 teslim)
-- Tamamen kurgusal ve eğitim amaçlıdır. Gerçek kişi, numara veya iletişim bilgisi yoktur.
-- Konumlar temsili kampüs konumlarıdır, gerçek bina planını yansıtmaz.
-- Tekrar çalıştırılabilir: doğal anahtarlar üzerinden kopya kayıt oluşturmaz,
-- hiçbir satırı silmez veya değiştirmez.

insert into kategori (ad, aciklama) values
  ('Elektronik',         'Kulaklık, şarj aleti, USB bellek, hesap makinesi gibi cihazlar'),
  ('Giyim ve aksesuar',  'Mont, atkı, eldiven, şemsiye'),
  ('Kırtasiye',          'Kitap, defter, kalem kutusu, çizim malzemeleri'),
  ('Çanta ve cüzdan',    'Sırt çantası, kartlık, bez çanta'),
  ('Kişisel eşya',       'Termos, gözlük, anahtar, matara'),
  ('Diğer',              'Diğer kategorilere girmeyen eşyalar')
on conflict (ad) do nothing;

insert into yer (ad, bina) values
  ('Kütüphane',                'Kütüphane Binası'),
  ('Öğrenci kafeteryası',      'Sosyal Tesis'),
  ('Bilgisayar laboratuvarı',  'A Blok'),
  ('Konferans salonu',         'Kültür Merkezi'),
  ('Ana giriş',                'Kampüs Girişi'),
  ('Derslik koridoru',         'B Blok'),
  ('Bahçe',                    'Merkez Avlu'),
  ('Öğrenci işleri',           'İdari Bina')
on conflict (ad, bina) do nothing;

-- Doğal anahtar: (baslik, olay_tarihi). Seed'deki başlıklar benzersizdir.
insert into esya (kategori_id, yer_id, baslik, aciklama, bildirim_turu, durum, olay_tarihi)
select k.id, y.id, v.baslik, v.aciklama, v.bildirim_turu, v.durum, v.olay_tarihi::date
from (values
  ('Elektronik', 'Kütüphane', 'Kablosuz kulaklık', 'Beyaz şarj kutusu içinde, kutunun üzerinde küçük bir çizik var.', 'bulunan', 'teslim_bekliyor', '2026-10-07'),
  ('Elektronik', 'Bilgisayar laboratuvarı', 'USB bellek (32 GB)', 'Kırmızı kapaklı, anahtarlık halkası takılı.', 'bulunan', 'teslim_edildi', '2026-10-09'),
  ('Elektronik', 'Derslik koridoru', 'Bilimsel hesap makinesi', 'Gri renkli, kapağının içinde etiket yok.', 'bulunan', 'teslim_bekliyor', '2026-10-21'),
  ('Elektronik', 'Öğrenci kafeteryası', 'Telefon şarj adaptörü', 'Beyaz, USB-C çıkışlı, kablosuz.', 'bulunan', 'teslim_bekliyor', '2026-11-03'),
  ('Elektronik', 'Konferans salonu', 'Taşınabilir şarj cihazı', 'Siyah, 10.000 mAh. Seminer çıkışında kaybedildi.', 'kayip', 'araniyor', '2026-11-18'),
  ('Elektronik', 'Bilgisayar laboratuvarı', 'Kablolu fare', 'Siyah, USB bağlantılı, kablosu sarılı.', 'bulunan', 'teslim_edildi', '2026-11-05'),
  ('Giyim ve aksesuar', 'Bahçe', 'Lacivert kapüşonlu sweatshirt', 'M beden, bankın üzerinde bulundu.', 'bulunan', 'teslim_bekliyor', '2026-10-14'),
  ('Giyim ve aksesuar', 'Ana giriş', 'Siyah şemsiye', 'Otomatik açılan, ahşap saplı.', 'bulunan', 'teslim_edildi', '2026-10-23'),
  ('Giyim ve aksesuar', 'Öğrenci kafeteryası', 'Gri atkı', 'Örgü, saçaklı uçlu.', 'bulunan', 'teslim_bekliyor', '2026-11-12'),
  ('Giyim ve aksesuar', 'Ana giriş', 'Kahverengi deri eldiven', 'Tek çift, sol elin bileğinde düğme var.', 'kayip', 'araniyor', '2026-11-20'),
  ('Kırtasiye', 'Kütüphane', 'Veri tabanı ders kitabı', 'Sayfa kenarlarında kurşun kalem notları var.', 'bulunan', 'teslim_edildi', '2026-10-12'),
  ('Kırtasiye', 'Derslik koridoru', 'Yeşil kalem kutusu', 'Fermuarlı, içinde kalemler ve silgi var.', 'bulunan', 'teslim_bekliyor', '2026-10-16'),
  ('Kırtasiye', 'Konferans salonu', 'Spiralli ders defteri', 'A4, mavi kapaklı, ilk sayfası boş.', 'bulunan', 'teslim_bekliyor', '2026-10-30'),
  ('Kırtasiye', 'Derslik koridoru', 'Teknik çizim seti', 'Plastik kutuda pergel ve gönye.', 'kayip', 'teslim_edildi', '2026-10-19'),
  ('Kırtasiye', 'Kütüphane', 'Fosforlu kalem seti', 'Beş renkli, şeffaf kutuda.', 'bulunan', 'teslim_bekliyor', '2026-11-24'),
  ('Çanta ve cüzdan', 'Öğrenci kafeteryası', 'Siyah sırt çantası', 'İçinde yalnızca boş bir matara var.', 'bulunan', 'teslim_edildi', '2026-10-26'),
  ('Çanta ve cüzdan', 'Öğrenci işleri', 'Bordo kartlık', 'İçinde kart bulunmuyor.', 'kayip', 'teslim_edildi', '2026-11-02'),
  ('Çanta ve cüzdan', 'Bahçe', 'Bez alışveriş çantası', 'Krem renkli, üzerinde baskı yok.', 'bulunan', 'teslim_bekliyor', '2026-11-16'),
  ('Kişisel eşya', 'Kütüphane', 'Çelik termos', 'Yeşil, 500 ml, kapağında çizik var.', 'bulunan', 'teslim_bekliyor', '2026-10-08'),
  ('Kişisel eşya', 'Derslik koridoru', 'Numaralı gözlük', 'Siyah çerçeveli, kılıfı yok.', 'bulunan', 'teslim_edildi', '2026-11-10'),
  ('Kişisel eşya', 'Ana giriş', 'Anahtarlık', 'Üç anahtar ve küçük bir metal figür takılı.', 'kayip', 'araniyor', '2026-11-25'),
  ('Kişisel eşya', 'Bahçe', 'Su matarası', 'Turuncu, alüminyum.', 'bulunan', 'teslim_bekliyor', '2026-11-26'),
  ('Diğer', 'Bahçe', 'Masa tenisi raketi', 'Kırmızı-siyah yüzlü, kılıfsız.', 'bulunan', 'teslim_bekliyor', '2026-11-06'),
  ('Diğer', 'Ana giriş', 'Bisiklet kilidi', 'Şifreli spiral kilit, sarı renkli.', 'kayip', 'araniyor', '2026-11-27')
) as v (kategori_ad, yer_ad, baslik, aciklama, bildirim_turu, durum, olay_tarihi)
join kategori k on k.ad = v.kategori_ad
join yer y      on y.ad = v.yer_ad
where not exists (
  select 1 from esya e
  where e.baslik = v.baslik and e.olay_tarihi = v.olay_tarihi::date
)
order by v.olay_tarihi::date, v.baslik;  -- kayıt numaraları (BL-001…) olay sırasıyla

insert into teslim (esya_id, teslim_tarihi, teslim_notu)
select e.id, v.teslim_tarihi::timestamptz, v.teslim_notu
from (values
  ('USB bellek (32 GB)',       '2026-10-09', '2026-10-10 11:20+03', 'Sahibi bellekteki klasör adlarını doğru tarif etti.'),
  ('Veri tabanı ders kitabı',  '2026-10-12', '2026-10-13 14:05+03', 'Kitaptaki notlar sahibinin tarifiyle eşleşti.'),
  ('Teknik çizim seti',        '2026-10-19', '2026-10-24 10:40+03', 'Kayıp bildirimi sonrası derslikte bulundu, sahibine verildi.'),
  ('Siyah şemsiye',            '2026-10-23', '2026-10-28 16:15+03', 'Sap üzerindeki işaret tarif edildi.'),
  ('Siyah sırt çantası',       '2026-10-26', '2026-10-27 09:30+03', 'Çantanın içeriği doğru tarif edildi.'),
  ('Bordo kartlık',            '2026-11-02', '2026-11-09 13:50+03', 'Kayıp bildirimi sonrası öğrenci işlerine teslim edilmişti.'),
  ('Kablolu fare',             '2026-11-05', '2026-11-07 12:10+03', 'Laboratuvar görevlisi aracılığıyla teslim edildi.'),
  ('Numaralı gözlük',          '2026-11-10', '2026-11-12 15:25+03', 'Çerçeve modeli ve renk tarifi eşleşti.')
) as v (baslik, olay_tarihi, teslim_tarihi, teslim_notu)
join esya e on e.baslik = v.baslik and e.olay_tarihi = v.olay_tarihi::date
order by v.teslim_tarihi::timestamptz
on conflict (esya_id) do nothing;
