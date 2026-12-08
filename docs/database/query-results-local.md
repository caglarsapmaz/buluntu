# Sorgu çıktıları — yerel PGlite (PGlite 0.6.1 · PostgreSQL 19, WASM)

> Bu çıktılar `supabase/migrations` + `supabase/seed.sql` yerelde çalıştırılarak üretildi.
> Supabase üzerindeki gerçek çalıştırma sonuçları `query-results-supabase.md` dosyasına ayrıca işlenir.

## q01_esya_listesi_inner_join.sql

Satır sayısı: 24

| id | baslik | kategori | yer | bina | bildirim_turu | durum | olay_tarihi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 24 | Bisiklet kilidi | Diğer | Ana giriş | Kampüs Girişi | kayip | araniyor | 2026-11-27 |
| 23 | Su matarası | Kişisel eşya | Bahçe | Merkez Avlu | bulunan | teslim_bekliyor | 2026-11-26 |
| 22 | Anahtarlık | Kişisel eşya | Ana giriş | Kampüs Girişi | kayip | araniyor | 2026-11-25 |
| 21 | Fosforlu kalem seti | Kırtasiye | Kütüphane | Kütüphane Binası | bulunan | teslim_bekliyor | 2026-11-24 |
| 20 | Kahverengi deri eldiven | Giyim ve aksesuar | Ana giriş | Kampüs Girişi | kayip | araniyor | 2026-11-20 |
| 19 | Taşınabilir şarj cihazı | Elektronik | Konferans salonu | Kültür Merkezi | kayip | araniyor | 2026-11-18 |
| 18 | Bez alışveriş çantası | Çanta ve cüzdan | Bahçe | Merkez Avlu | bulunan | teslim_bekliyor | 2026-11-16 |
| 17 | Gri atkı | Giyim ve aksesuar | Öğrenci kafeteryası | Sosyal Tesis | bulunan | teslim_bekliyor | 2026-11-12 |
| 16 | Numaralı gözlük | Kişisel eşya | Derslik koridoru | B Blok | bulunan | teslim_edildi | 2026-11-10 |
| 15 | Masa tenisi raketi | Diğer | Bahçe | Merkez Avlu | bulunan | teslim_bekliyor | 2026-11-06 |
| 14 | Kablolu fare | Elektronik | Bilgisayar laboratuvarı | A Blok | bulunan | teslim_edildi | 2026-11-05 |
| 13 | Telefon şarj adaptörü | Elektronik | Öğrenci kafeteryası | Sosyal Tesis | bulunan | teslim_bekliyor | 2026-11-03 |
| 12 | Bordo kartlık | Çanta ve cüzdan | Öğrenci işleri | İdari Bina | kayip | teslim_edildi | 2026-11-02 |
| 11 | Spiralli ders defteri | Kırtasiye | Konferans salonu | Kültür Merkezi | bulunan | teslim_bekliyor | 2026-10-30 |
| 10 | Siyah sırt çantası | Çanta ve cüzdan | Öğrenci kafeteryası | Sosyal Tesis | bulunan | teslim_edildi | 2026-10-26 |
| 9 | Siyah şemsiye | Giyim ve aksesuar | Ana giriş | Kampüs Girişi | bulunan | teslim_edildi | 2026-10-23 |
| 8 | Bilimsel hesap makinesi | Elektronik | Derslik koridoru | B Blok | bulunan | teslim_bekliyor | 2026-10-21 |
| 7 | Teknik çizim seti | Kırtasiye | Derslik koridoru | B Blok | kayip | teslim_edildi | 2026-10-19 |
| 6 | Yeşil kalem kutusu | Kırtasiye | Derslik koridoru | B Blok | bulunan | teslim_bekliyor | 2026-10-16 |
| 5 | Lacivert kapüşonlu sweatshirt | Giyim ve aksesuar | Bahçe | Merkez Avlu | bulunan | teslim_bekliyor | 2026-10-14 |
| 4 | Veri tabanı ders kitabı | Kırtasiye | Kütüphane | Kütüphane Binası | bulunan | teslim_edildi | 2026-10-12 |
| 3 | USB bellek (32 GB) | Elektronik | Bilgisayar laboratuvarı | A Blok | bulunan | teslim_edildi | 2026-10-09 |
| 2 | Çelik termos | Kişisel eşya | Kütüphane | Kütüphane Binası | bulunan | teslim_bekliyor | 2026-10-08 |
| 1 | Kablosuz kulaklık | Elektronik | Kütüphane | Kütüphane Binası | bulunan | teslim_bekliyor | 2026-10-07 |

## q02_teslim_durumu_left_join.sql

Satır sayısı: 24

| id | baslik | durum | teslim_tarihi | teslim_notu |
| --- | --- | --- | --- | --- |
| 3 | USB bellek (32 GB) | teslim_edildi | 2026-10-10T08:20:00Z | Sahibi bellekteki klasör adlarını doğru tarif etti. |
| 4 | Veri tabanı ders kitabı | teslim_edildi | 2026-10-13T11:05:00Z | Kitaptaki notlar sahibinin tarifiyle eşleşti. |
| 7 | Teknik çizim seti | teslim_edildi | 2026-10-24T07:40:00Z | Kayıp bildirimi sonrası derslikte bulundu, sahibine verildi. |
| 10 | Siyah sırt çantası | teslim_edildi | 2026-10-27T06:30:00Z | Çantanın içeriği doğru tarif edildi. |
| 9 | Siyah şemsiye | teslim_edildi | 2026-10-28T13:15:00Z | Sap üzerindeki işaret tarif edildi. |
| 14 | Kablolu fare | teslim_edildi | 2026-11-07T09:10:00Z | Laboratuvar görevlisi aracılığıyla teslim edildi. |
| 12 | Bordo kartlık | teslim_edildi | 2026-11-09T10:50:00Z | Kayıp bildirimi sonrası öğrenci işlerine teslim edilmişti. |
| 16 | Numaralı gözlük | teslim_edildi | 2026-11-12T12:25:00Z | Çerçeve modeli ve renk tarifi eşleşti. |
| 1 | Kablosuz kulaklık | teslim_bekliyor | NULL | NULL |
| 2 | Çelik termos | teslim_bekliyor | NULL | NULL |
| 5 | Lacivert kapüşonlu sweatshirt | teslim_bekliyor | NULL | NULL |
| 6 | Yeşil kalem kutusu | teslim_bekliyor | NULL | NULL |
| 8 | Bilimsel hesap makinesi | teslim_bekliyor | NULL | NULL |
| 11 | Spiralli ders defteri | teslim_bekliyor | NULL | NULL |
| 13 | Telefon şarj adaptörü | teslim_bekliyor | NULL | NULL |
| 15 | Masa tenisi raketi | teslim_bekliyor | NULL | NULL |
| 17 | Gri atkı | teslim_bekliyor | NULL | NULL |
| 18 | Bez alışveriş çantası | teslim_bekliyor | NULL | NULL |
| 19 | Taşınabilir şarj cihazı | araniyor | NULL | NULL |
| 20 | Kahverengi deri eldiven | araniyor | NULL | NULL |
| 21 | Fosforlu kalem seti | teslim_bekliyor | NULL | NULL |
| 22 | Anahtarlık | araniyor | NULL | NULL |
| 23 | Su matarası | teslim_bekliyor | NULL | NULL |
| 24 | Bisiklet kilidi | araniyor | NULL | NULL |

## q03_kategori_sayilari_group_having.sql

Satır sayısı: 4

| kategori | esya_sayisi |
| --- | --- |
| Elektronik | 6 |
| Kırtasiye | 5 |
| Giyim ve aksesuar | 4 |
| Kişisel eşya | 4 |

## q04_durum_etiketleri_case.sql

Satır sayısı: 24

| id | baslik | bildirim | durum_etiketi |
| --- | --- | --- | --- |
| 1 | Kablosuz kulaklık | Bulunan eşya | Teslim bekliyor |
| 2 | Çelik termos | Bulunan eşya | Teslim bekliyor |
| 3 | USB bellek (32 GB) | Bulunan eşya | Teslim edildi |
| 4 | Veri tabanı ders kitabı | Bulunan eşya | Teslim edildi |
| 5 | Lacivert kapüşonlu sweatshirt | Bulunan eşya | Teslim bekliyor |
| 6 | Yeşil kalem kutusu | Bulunan eşya | Teslim bekliyor |
| 7 | Teknik çizim seti | Kayıp bildirimi | Teslim edildi |
| 8 | Bilimsel hesap makinesi | Bulunan eşya | Teslim bekliyor |
| 9 | Siyah şemsiye | Bulunan eşya | Teslim edildi |
| 10 | Siyah sırt çantası | Bulunan eşya | Teslim edildi |
| 11 | Spiralli ders defteri | Bulunan eşya | Teslim bekliyor |
| 12 | Bordo kartlık | Kayıp bildirimi | Teslim edildi |
| 13 | Telefon şarj adaptörü | Bulunan eşya | Teslim bekliyor |
| 14 | Kablolu fare | Bulunan eşya | Teslim edildi |
| 15 | Masa tenisi raketi | Bulunan eşya | Teslim bekliyor |
| 16 | Numaralı gözlük | Bulunan eşya | Teslim edildi |
| 17 | Gri atkı | Bulunan eşya | Teslim bekliyor |
| 18 | Bez alışveriş çantası | Bulunan eşya | Teslim bekliyor |
| 19 | Taşınabilir şarj cihazı | Kayıp bildirimi | Aranıyor |
| 20 | Kahverengi deri eldiven | Kayıp bildirimi | Aranıyor |
| 21 | Fosforlu kalem seti | Bulunan eşya | Teslim bekliyor |
| 22 | Anahtarlık | Kayıp bildirimi | Aranıyor |
| 23 | Su matarası | Bulunan eşya | Teslim bekliyor |
| 24 | Bisiklet kilidi | Kayıp bildirimi | Aranıyor |

## q05_ortalama_ustu_kategoriler_subquery.sql

Satır sayısı: 2

| kategori | esya_sayisi |
| --- | --- |
| Elektronik | 6 |
| Kırtasiye | 5 |

## q06_konum_yogunlugu_cte.sql

Satır sayısı: 8

| konum | bina | kayit | kayip | bulunan | yuzde |
| --- | --- | --- | --- | --- | --- |
| Ana giriş | Kampüs Girişi | 4 | 3 | 1 | 16.7 |
| Bahçe | Merkez Avlu | 4 | 0 | 4 | 16.7 |
| Derslik koridoru | B Blok | 4 | 1 | 3 | 16.7 |
| Kütüphane | Kütüphane Binası | 4 | 0 | 4 | 16.7 |
| Öğrenci kafeteryası | Sosyal Tesis | 3 | 0 | 3 | 12.5 |
| Bilgisayar laboratuvarı | A Blok | 2 | 0 | 2 | 8.3 |
| Konferans salonu | Kültür Merkezi | 2 | 1 | 1 | 8.3 |
| Öğrenci işleri | İdari Bina | 1 | 1 | 0 | 4.2 |

## q07_teslim_orani.sql

Satır sayısı: 6

| kategori | toplam | teslim_edilen | teslim_orani_yuzde |
| --- | --- | --- | --- |
| Çanta ve cüzdan | 3 | 2 | 66.7 |
| Kırtasiye | 5 | 2 | 40.0 |
| Elektronik | 6 | 2 | 33.3 |
| Giyim ve aksesuar | 4 | 1 | 25.0 |
| Kişisel eşya | 4 | 1 | 25.0 |
| Diğer | 2 | 0 | 0.0 |

## q08_ortalama_teslim_suresi.sql

Satır sayısı: 6

| kategori | teslim_sayisi | ortalama_gun | en_kisa_gun | en_uzun_gun |
| --- | --- | --- | --- | --- |
| Elektronik | 2 | 1.5 | 1 | 2 |
| Kişisel eşya | 1 | 2.0 | 2 | 2 |
| Kırtasiye | 2 | 3.0 | 1 | 5 |
| Çanta ve cüzdan | 2 | 4.0 | 1 | 7 |
| Giyim ve aksesuar | 1 | 5.0 | 5 | 5 |
| Tümü | 8 | 3.0 | 1 | 7 |

## v_kategori_ozet

Satır sayısı: 6

| kategori_id | kategori_adi | toplam | kayip_sayisi | teslim_bekleyen | teslim_edilen |
| --- | --- | --- | --- | --- | --- |
| 1 | Elektronik | 6 | 1 | 3 | 2 |
| 2 | Giyim ve aksesuar | 4 | 1 | 2 | 1 |
| 3 | Kırtasiye | 5 | 0 | 3 | 2 |
| 4 | Çanta ve cüzdan | 3 | 0 | 1 | 2 |
| 5 | Kişisel eşya | 4 | 1 | 2 | 1 |
| 6 | Diğer | 2 | 1 | 1 | 0 |

## v_teslim_detay

Satır sayısı: 8

| id | esya_id | baslik | kategori_adi | yer_adi | bina | olay_tarihi | teslim_tarihi | teslim_notu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 3 | USB bellek (32 GB) | Elektronik | Bilgisayar laboratuvarı | A Blok | 2026-10-09 | 2026-10-10T08:20:00Z | Sahibi bellekteki klasör adlarını doğru tarif etti. |
| 2 | 4 | Veri tabanı ders kitabı | Kırtasiye | Kütüphane | Kütüphane Binası | 2026-10-12 | 2026-10-13T11:05:00Z | Kitaptaki notlar sahibinin tarifiyle eşleşti. |
| 3 | 7 | Teknik çizim seti | Kırtasiye | Derslik koridoru | B Blok | 2026-10-19 | 2026-10-24T07:40:00Z | Kayıp bildirimi sonrası derslikte bulundu, sahibine verildi. |
| 4 | 10 | Siyah sırt çantası | Çanta ve cüzdan | Öğrenci kafeteryası | Sosyal Tesis | 2026-10-26 | 2026-10-27T06:30:00Z | Çantanın içeriği doğru tarif edildi. |
| 5 | 9 | Siyah şemsiye | Giyim ve aksesuar | Ana giriş | Kampüs Girişi | 2026-10-23 | 2026-10-28T13:15:00Z | Sap üzerindeki işaret tarif edildi. |
| 6 | 14 | Kablolu fare | Elektronik | Bilgisayar laboratuvarı | A Blok | 2026-11-05 | 2026-11-07T09:10:00Z | Laboratuvar görevlisi aracılığıyla teslim edildi. |
| 7 | 12 | Bordo kartlık | Çanta ve cüzdan | Öğrenci işleri | İdari Bina | 2026-11-02 | 2026-11-09T10:50:00Z | Kayıp bildirimi sonrası öğrenci işlerine teslim edilmişti. |
| 8 | 16 | Numaralı gözlük | Kişisel eşya | Derslik koridoru | B Blok | 2026-11-10 | 2026-11-12T12:25:00Z | Çerçeve modeli ve renk tarifi eşleşti. |

## v_rapor_konum

Satır sayısı: 8

| yer_id | konum | bina | toplam | kayip_sayisi | bulunan_sayisi | teslim_edilen | yuzde |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Kütüphane | Kütüphane Binası | 4 | 0 | 4 | 1 | 16.7 |
| 2 | Öğrenci kafeteryası | Sosyal Tesis | 3 | 0 | 3 | 1 | 12.5 |
| 3 | Bilgisayar laboratuvarı | A Blok | 2 | 0 | 2 | 2 | 8.3 |
| 4 | Konferans salonu | Kültür Merkezi | 2 | 1 | 1 | 0 | 8.3 |
| 5 | Ana giriş | Kampüs Girişi | 4 | 3 | 1 | 1 | 16.7 |
| 6 | Derslik koridoru | B Blok | 4 | 1 | 3 | 2 | 16.7 |
| 7 | Bahçe | Merkez Avlu | 4 | 0 | 4 | 0 | 16.7 |
| 8 | Öğrenci işleri | İdari Bina | 1 | 1 | 0 | 1 | 4.2 |

## v_rapor_kategori

Satır sayısı: 6

| kategori_id | kategori | toplam | teslim_edilen | teslim_orani | ortalama_teslim_gun |
| --- | --- | --- | --- | --- | --- |
| 1 | Elektronik | 6 | 2 | 33.3 | 1.5 |
| 2 | Giyim ve aksesuar | 4 | 1 | 25.0 | 5.0 |
| 3 | Kırtasiye | 5 | 2 | 40.0 | 3.0 |
| 4 | Çanta ve cüzdan | 3 | 2 | 66.7 | 4.0 |
| 5 | Kişisel eşya | 4 | 1 | 25.0 | 2.0 |
| 6 | Diğer | 2 | 0 | 0.0 | NULL |

