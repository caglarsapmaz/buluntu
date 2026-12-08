# SQL sorguları

Final teslim için 8 sorgu gerekiyor (PDF s.23). Q01–Q05 Sprint 2'de, Q06–Q08 Sprint 4'te yazıldı ve
test edildi (`tests/sql/sprint2-queries.test.js`, `tests/sql/sprint4-rapor.test.js`).

**Sonuç durumu:**

- **Yerel:** Sorgular `migrations` + `seed.sql` üzerinde PGlite (gerçek PostgreSQL, WASM) ile
  çalıştırıldı ve `tests/sql/sprint2-queries.test.js` ile doğrulandı. Çıktılar:
  [`query-results-local.md`](query-results-local.md).
- **Supabase:** 2 Aralık 2026'da SQL Editor'da çalıştırıldı; çıktılar yerelle aynı:
  [`query-results-supabase.md`](query-results-supabase.md). Ekran görüntüsü henüz alınmadı.

| No  | Konu                        | Dosya                                                         | Durum                            |
| --- | --------------------------- | ------------------------------------------------------------- | -------------------------------- |
| Q01 | INNER JOIN                  | `supabase/queries/q01_esya_listesi_inner_join.sql`            | Yerelde doğrulandı               |
| Q02 | LEFT JOIN                   | `supabase/queries/q02_teslim_durumu_left_join.sql`            | Yerelde doğrulandı               |
| Q03 | GROUP BY + HAVING           | `supabase/queries/q03_kategori_sayilari_group_having.sql`     | Yerelde doğrulandı               |
| Q04 | CASE WHEN                   | `supabase/queries/q04_durum_etiketleri_case.sql`              | Yerelde doğrulandı               |
| Q05 | Alt sorgu                   | `supabase/queries/q05_ortalama_ustu_kategoriler_subquery.sql` | Yerelde doğrulandı               |
| Q06 | CTE (WITH)                  | `supabase/queries/q06_konum_yogunlugu_cte.sql`                | Yerelde + Supabase'de doğrulandı |
| Q07 | LEFT JOIN + oran            | `supabase/queries/q07_teslim_orani.sql`                       | Yerelde + Supabase'de doğrulandı |
| Q08 | GROUPING SETS + tarih farkı | `supabase/queries/q08_ortalama_teslim_suresi.sql`             | Yerelde + Supabase'de doğrulandı |

---

## Q01 · INNER JOIN — eşya listesi

- **Amaç:** Her eşyayı kategori ve konum adlarıyla göstermek.
- **Neden INNER:** `kategori_id` ve `yer_id` NOT NULL + FK; her eşyanın mutlaka bir eşi var.
- **Beklenen:** 24 satır, en yeni olay en üstte.
- **Gerçek (yerel):** 24 satır; ilk satır `Bisiklet kilidi · Diğer · Ana giriş · 2026-11-27`.
- **Uygulamada:** Eşyalar ekranının veri kaynağı `v_esya_detay`, bu sorgunun View hâlidir.

## Q02 · LEFT JOIN — teslim durumu dahil tüm eşyalar

- **Amaç:** Teslim edilmemiş eşyaları da kaybetmeden teslim bilgisini eklemek.
- **INNER ile farkı:** INNER JOIN yalnızca 8 teslim edilmiş eşyayı döndürürdü; LEFT JOIN 24'ün
  hepsini döndürür, eşi olmayanlarda `teslim_tarihi = NULL` olur.
- **Beklenen / gerçek (yerel):** 24 satır, 16'sında `teslim_tarihi` NULL. ✔
- **Uygulamada:** Detay penceresindeki "Teslim tarihi / Henüz teslim edilmedi" alanı.

## Q03 · GROUP BY + HAVING — en az 4 kaydı olan kategoriler

- **Amaç:** Hangi kategorilerde yoğunluk olduğunu görmek.
- **WHERE vs HAVING:** WHERE satırları gruplamadan önce, HAVING grupları sonra süzer.
  `count(*)` gruplamadan sonra hesaplandığı için koşul HAVING'e yazılır.
- **Gerçek (yerel):** Elektronik 6 · Kırtasiye 5 · Giyim ve aksesuar 4 · Kişisel eşya 4.
  (Çanta ve cüzdan 3, Diğer 2 elendi.)
- **Uygulamada:** Sprint 4 rapor ekranı, "en çok bildirilen kategoriler".

## Q04 · CASE WHEN — Türkçe durum etiketleri

- **Amaç:** `teslim_bekliyor` gibi kodları "Teslim bekliyor" gibi okunur etiketlere çevirmek.
- **Gerçek (yerel):** 24 satır; etiket kümesi {Aranıyor, Teslim bekliyor, Teslim edildi},
  hiç `Bilinmiyor` yok.
- **Uygulamada:** Arayüzdeki rozetler aynı eşlemeyi kullanır (`src/utils/format.js` → `DURUM`).
  Rapor ve dışa aktarımda etiketin SQL'den gelmesi gerektiğinde bu sorgu kullanılır.

## Q05 · Alt sorgu — ortalamanın üstündeki kategoriler

- **Amaç:** Kategori başına ortalama kayıt sayısından fazla eşyası olan kategorileri bulmak.
- **Nasıl:** İç sorgu ortalamayı hesaplar: `24 / 6 = 4`. Dış sorgu `HAVING count > 4` ile süzer.
- **Gerçek (yerel):** Elektronik 6 · Kırtasiye 5.
- **Uygulamada:** Sprint 4 rapor ekranında yoğun kategorilerin vurgulanması.

---

## Q06 · CTE (WITH) — konum yoğunluğu

- **Amaç:** Her konumda kaç kayıt olduğunu ve tüm kayıtlar içindeki payını bulmak.
- **Nasıl:** `konum_sayilari` CTE'si konum başına kayıp/bulunan sayar, `genel` CTE'si toplamı bulur;
  son sorgu ikisini `cross join` ile birleştirip yüzdeyi hesaplar.
- **Gerçek (yerel ve Supabase):** Ana giriş, Bahçe, Derslik koridoru, Kütüphane 4'er kayıt (%16,7);
  en az: Öğrenci işleri 1 (%4,2).
- **Uygulamada:** Raporlar ekranındaki "Konuma göre kayıtlar" tablosu (`v_rapor_konum`).

## Q07 · LEFT JOIN + oran — kategori bazında teslim oranı

- **Amaç:** Her kategoride kayıtların yüzde kaçının sahibine ulaştığını bulmak.
- **Nasıl:** `kategori ⟕ esya ⟕ teslim`; `count(t.id) / nullif(count(e.id), 0)` sıfıra bölmeyi önler,
  LEFT JOIN teslimi olmayan kategoriyi 0 ile getirir.
- **Gerçek:** Çanta ve cüzdan %66,7 · Kırtasiye %40 · Elektronik %33,3 · Giyim / Kişisel eşya %25 · Diğer %0.
- **Uygulamada:** Raporlar ekranındaki teslim oranı çubukları (`v_rapor_kategori`).

## Q08 · GROUPING SETS — ortalama teslim süresi

- **Amaç:** Olay gününden teslime kadar geçen ortalama gün sayısını kategori bazında ve genel olarak
  tek sorguda bulmak.
- **Nasıl:** `(teslim_tarihi at time zone 'Europe/Istanbul')::date - olay_tarihi` gün farkı;
  `group by grouping sets ((k.ad), ())` kategori satırlarına ek olarak "Tümü" satırını üretir.
- **Gerçek:** Tümü 8 teslim, ortalama 3,0 gün (en kısa 1, en uzun 7) · en hızlı Elektronik 1,5 gün.
- **Uygulamada:** Raporlar ekranındaki "Ortalama teslim süresi".
