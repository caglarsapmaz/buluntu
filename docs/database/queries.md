# SQL sorguları

Final teslim için 8 sorgu gerekiyor (PDF s.23). Q01–Q05 Sprint 2'de yazıldı ve test edildi;
Q06–Q08 Sprint 4 backlog'unda.

**Sonuç durumu:**

- **Yerel:** Sorgular `migrations` + `seed.sql` üzerinde PGlite (gerçek PostgreSQL, WASM) ile
  çalıştırıldı ve `tests/sql/sprint2-queries.test.js` ile doğrulandı. Çıktılar:
  [`query-results-local.md`](query-results-local.md).
- **Supabase:** 2 Aralık 2026'da SQL Editor'da çalıştırıldı; çıktılar yerelle aynı:
  [`query-results-supabase.md`](query-results-supabase.md). Ekran görüntüsü henüz alınmadı.

| No  | Konu                   | Dosya                                                         | Durum              |
| --- | ---------------------- | ------------------------------------------------------------- | ------------------ |
| Q01 | INNER JOIN             | `supabase/queries/q01_esya_listesi_inner_join.sql`            | Yerelde doğrulandı |
| Q02 | LEFT JOIN              | `supabase/queries/q02_teslim_durumu_left_join.sql`            | Yerelde doğrulandı |
| Q03 | GROUP BY + HAVING      | `supabase/queries/q03_kategori_sayilari_group_having.sql`     | Yerelde doğrulandı |
| Q04 | CASE WHEN              | `supabase/queries/q04_durum_etiketleri_case.sql`              | Yerelde doğrulandı |
| Q05 | Alt sorgu              | `supabase/queries/q05_ortalama_ustu_kategoriler_subquery.sql` | Yerelde doğrulandı |
| Q06 | CTE (WITH)             | Sprint 4                                                      | Planlandı          |
| Q07 | Aggregate oran         | Sprint 4                                                      | Planlandı          |
| Q08 | Tarih farkı ortalaması | Sprint 4                                                      | Planlandı          |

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

## Sprint 4 planı

- **Q06 · CTE:** `with konum_sayilari as (…)` ile konum başına kayıp/bulunan dağılımı → konum raporu.
- **Q07 · Teslim oranı:** Kategori bazında `teslim_edilen / toplam` yüzdesi (`round`, `nullif` ile 0'a bölme koruması).
- **Q08 · Ortalama teslim süresi:** `avg(teslim_tarihi::date - olay_tarihi)` gün cinsinden.
