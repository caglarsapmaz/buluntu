# Haftalık Rapor — Sprint 4 · Parlatmak

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi) · **Product Owner:** öğretim görevlisi
**Çalışma tarihi:** 8 Aralık 2026 · **Jira:** `BLT Sprint 4` (8 Aralık'ta açıldı), epic
BLT-37, story'ler BLT-53, BLT-56, BLT-58
**Sprint hedefi:** View'lardan beslenen rapor ekranı, son sorgular (Q06–Q08), canlı yayın ve demo.

## 1. Sprint hedefi tuttu mu?

**Evet.** Rapor View'ları, Q06–Q08 ve Raporlar ekranı bitti; Supabase'de `sprint4_checks.sql`
**7/7 GEÇTİ** ve Q06–Q08'in Supabase çıktıları yerel PGlite ile birebir aynı. Uygulama aynı gün
**yayına alındı: https://buluntu.vercel.app** ve canlı adreste uçtan uca testlerden geçti. Yalnızca
5 dakikalık demonun provası kaldı.

## 2. Bu sprintte ne yaptım?

### 2.1 Rapor View'ları (BLT-54 · migration 009)

Rapor ekranı tablolara değil iki yeni View'a bakıyor. İkisi de `security_invoker = true` ve yalnızca
**toplu sayılar** döndürüyor; kişisel bilgi ya da gizli alan içermiyor. Bu yüzden herkes okuyabiliyor,
kimse yazamıyor.

- **`v_rapor_konum`** — **CTE** ile iki adımda: önce `konum_sayilari` (her konumda toplam, kayıp,
  bulunan, teslim edilen), sonra `genel` (tüm kayıtların toplamı); sonuçta her konumun toplam içindeki
  **yüzdesi**. `yer LEFT JOIN esya` sayesinde eşyası olmayan konum da 0 ile görünür.
- **`v_rapor_kategori`** — `kategori ⟕ esya ⟕ teslim`: kategori başına toplam, teslim edilen,
  **teslim oranı** (`round(100.0 * count(t.id) / nullif(count(e.id), 0), 1)`; sıfıra bölmeyi
  `nullif` önlüyor) ve **ortalama teslim süresi** (olay gününden teslim gününe, kampüs saatiyle).

### 2.2 Son sorgular: Q06–Q08 (BLT-54, BLT-57)

| Sorgu | Teknik                      | Ne soruyor?                                                    |
| ----- | --------------------------- | -------------------------------------------------------------- |
| Q06   | CTE (`WITH`)                | Hangi konumlarda daha çok eşya kayboluyor/bulunuyor; payı ne?  |
| Q07   | LEFT JOIN + toplama + oran  | Her kategoride eşyaların yüzde kaçı sahibine ulaştı?           |
| Q08   | GROUPING SETS + tarih farkı | Eşya ortalama kaç günde sahibine ulaşıyor (kategori + "Tümü")? |

Örnek veriden çıkan sonuçlar:

- **Q06:** Ana giriş, Bahçe, Derslik koridoru ve Kütüphane 4'er kayıtla (%16,7) en yoğun konumlar.
  Ana girişteki 4 kaydın 3'ü kayıp bildirimi.
- **Q07:** En yüksek teslim oranı Çanta ve cüzdan (%66,7); "Diğer" kategorisinde henüz teslim yok
  (%0).
- **Q08:** Genel ortalama **3,0 gün** (en kısa 1, en uzun 7). En hızlı Elektronik (1,5 gün), en yavaş
  Giyim ve aksesuar (5 gün). `GROUPING SETS ((k.ad), ())` kategori satırlarını ve genel toplamı tek
  sorguda veriyor; toplam satırında `coalesce(k.ad, 'Tümü')`.

Neden önemli? Bu sorgular sistemi bir "kayıp eşya listesi" olmaktan çıkarıp **karar destek** aracına
çeviriyor: yönetim, kaybın yoğun olduğu yere uyarı levhası ya da yeni teslim noktası koyabilir, yavaş
kategoriler için süreci hızlandırabilir.

### 2.3 Raporlar ekranı (BLT-55)

- Yeni sayfa `#/raporlar`, menüde "Raporlar".
- Üstte özet şeridi: **Toplam kayıt 24 · Teslim oranı %33,3 · Ortalama teslim süresi 3 gün · En
  yoğun konum**.
- **Konuma göre dağılım** tablosu (Q06 mantığı) ve **kategoriye göre teslim** tablosu (Q07–Q08
  mantığı); oranlar CSS çubuklarıyla gösteriliyor. Grafik kütüphanesi kullanılmadı.
- Çubukların yanında sayının kendisi de yazıyor ve her çubuğun ekran okuyucu etiketi var; renk tek
  başına anlam taşımıyor. Mobilde tablo satırları kart görünümüne geçiyor.
- Veri `src/services/rapor.service.js` üzerinden yalnızca View'lardan okunuyor.

### 2.4 Belgeler

- **ER diyagramı 8 tabloya güncellendi** (`docs/database/er-diagram.png` / `.svg`): Sprint 3'te
  eklenen `teslim_noktasi`, `gorevli`, `bildirim`, `sahiplik_talebi` ve ilişkileri.
- **Veri sözlüğü** (`docs/database/README.md`): yeni dört tablonun kolonları ve kısıtları; View
  listesi (Sprint 2–4); migration sırası 001–009.
- **Sorgu belgesi** (`docs/database/queries.md`): Q06–Q08 açıklamaları; yerel ve Supabase çıktıları
  (`query-results-local.md`, `query-results-supabase.md`).
- **Ekran görüntüleri:** Sprint 1–4 ekranları canlı Supabase verisiyle alındı (`docs/screenshots/`).
- Sprint 1–2 raporları ayrıntılandırıldı, Sprint 3 raporu yazıldı.

### 2.5 Canlı yayın (BLT-58, BLT-59)

- Kod GitHub'da `caglarsapmaz/buluntu` (private) reposuna gönderildi; Vercel projesi `buluntu` bu
  repoya bağlandı. `main` dalına her gönderim otomatik yayınlanıyor.
- Supabase adresi ve publishable key Vercel'de ortam değişkeni olarak tanımlandı (Production +
  Preview). Secret / service_role anahtarı kullanılmadı.
- Supabase Auth: Site URL `https://buluntu.vercel.app` yapıldı (davet ve şifre bağlantıları buraya
  gelir); yerel geliştirme için `http://localhost:5190/**` yönlendirme izni bırakıldı.
- Bağlantı paylaşıldığında önizleme çıksın diye **og:image** paylaşım görseli (1200×630) ve Open
  Graph / Twitter etiketleri eklendi. Görsel `scripts/og-image.js` ile sitenin yazı tiplerinden
  üretiliyor.
- Performans: sunucu yanıtı 0,19–0,26 sn; sıkıştırılmış JS 76 KB + CSS 6 KB. Grafik kütüphanesi ya da
  çerçeve olmadığı için paket küçük.
- Playwright'a `E2E_BASE_URL` seçeneği eklendi; aynı testler yayındaki adrese karşı çalıştırılabiliyor.

### 2.6 Testler

- `sprint4-rapor` (PGlite, 5 test): `sprint4_checks.sql`'in tüm kontrolleri; Q06'da en yoğun konumlar
  ve payları; Q07'de en yüksek oran ve teslimi olmayan kategorinin 0 çıkması; Q08'de kategori
  satırları + "Tümü" satırı; rapor View'larının anon tarafından okunabilmesi ama yazılamaması.
- `sprint4_checks.sql` (7 kontrol), canlı test (rapor View'ları gerçek Supabase'den okunuyor), E2E
  (Raporlar sayfasındaki özet sayıları).
- `sprint3_checks.sql` #8 yalnızca Sprint 1–3'ün adı belli 6 View'unu sayacak şekilde daraltıldı;
  yeni View'lar eski kontrolü bozmasın diye.

## 3. Jira işleri

| Kod    | İş                                                                    | Durum    |
| ------ | --------------------------------------------------------------------- | -------- |
| BLT-37 | Epic: Raporlama ve Final Teslim                                       | ✅ Tamam |
| BLT-53 | Story: Kategori ve konuma göre dağılımı görmek (5 SP)                 | ✅ Tamam |
| BLT-54 | Q06 (CTE), Q07 (teslim oranı) ve rapor View'ları (009)                | ✅       |
| BLT-55 | Raporlar ekranı (View'lardan beslenir)                                | ✅       |
| BLT-56 | Story: Ortalama teslim süresini görmek (2 SP)                         | ✅ Tamam |
| BLT-57 | Q08 ortalama teslim süresi (GROUPING SETS)                            | ✅       |
| BLT-58 | Story: Uygulamayı canlı adresten açmak (3 SP)                         | ✅ Tamam |
| BLT-59 | Vercel deployment, final testler, performans kontrolü, demo senaryosu | ✅       |

## 4. Testler ve doğrulama (8 Aralık 2026)

| Ne                                       | Sonuç                                                             |
| ---------------------------------------- | ----------------------------------------------------------------- |
| 009 (Supabase SQL Editor)                | ✅ hatasız; SQL SHA-256 ile doğrulandı                            |
| `sprint4_checks.sql` (Supabase)          | ✅ 7/7 GEÇTİ                                                      |
| `sprint3_checks.sql` (yeniden)           | ✅ 18/18 GEÇTİ                                                    |
| Q06–Q08 Supabase SQL Editor              | ✅ çıktılar yerel PGlite ile birebir aynı                         |
| `npm test` (unit + mock + SQL)           | ✅ 107/107                                                        |
| `npm run test:live`                      | ✅ 12/12                                                          |
| Playwright E2E (sahte API)               | ✅ 52/52                                                          |
| E2E gerçek Supabase                      | ✅ 38 geçti, 14 atlandı (gönderim testleri yalnızca sahte API'de) |
| E2E yayındaki adres (buluntu.vercel.app) | ✅ 38 geçti, 14 atlandı                                           |

## 5. Demo (ekran görüntüleri, 8 Aralık 2026, canlı veri)

- `docs/screenshots/sprint-4/01-raporlar.png` — Raporlar ekranı (masaüstü)
- `docs/screenshots/sprint-4/02-raporlar-mobil.png` — Raporlar ekranı (mobil)

## 6. Veritabanında ne değişti? (SQL özeti)

```sql
create or replace view v_rapor_konum with (security_invoker = true) as
with konum_sayilari as (
  select y.id as yer_id, y.ad as konum, y.bina,
         count(e.id) as toplam,
         count(e.id) filter (where e.bildirim_turu = 'kayip')   as kayip_sayisi,
         count(e.id) filter (where e.bildirim_turu = 'bulunan') as bulunan_sayisi,
         count(e.id) filter (where e.durum = 'teslim_edildi')   as teslim_edilen
  from yer y left join esya e on e.yer_id = y.id
  group by y.id, y.ad, y.bina
),
genel as (select sum(toplam) as n from konum_sayilari)
select k.*, round(100.0 * k.toplam / nullif(g.n, 0), 1) as yuzde
from konum_sayilari k cross join genel g;

create or replace view v_rapor_kategori with (security_invoker = true) as
select k.id as kategori_id, k.ad as kategori, count(e.id) as toplam,
       count(t.id) as teslim_edilen,
       round(100.0 * count(t.id) / nullif(count(e.id), 0), 1) as teslim_orani,
       round(avg((t.teslim_tarihi at time zone 'Europe/Istanbul')::date - e.olay_tarihi), 1)
         as ortalama_teslim_gun
from kategori k
left join esya e   on e.kategori_id = k.id
left join teslim t on t.esya_id = e.id
group by k.id, k.ad;
```

Tam dosyalar: `supabase/migrations/009_sprint4_rapor.sql`, `supabase/queries/q06–q08`.

## 7. Bitmeyen işler

- **Demo provası:** Senaryo yazıldı (`docs/handover/DEMO_GUIDE.md`), henüz prova edilmedi.
- **Görevli girişi canlı adreste denenmedi:** Site URL değiştiği için yeni bir davet gerekiyor;
  giriş yerelde ve canlı Supabase'de daha önce doğrulanmıştı.

## 8. Retro

- **Devam:** Her yeni sorguyu hem yerelde hem Supabase'de çalıştırıp çıktıları karşılaştırmak.
- **Devam:** Raporları ekran görüntüsü ve test sonucu gibi kanıtlarla yazmak.
- **Bırak:** Yayın gibi onay gerektiren adımları sprint sonuna bırakmak.
- **Başla:** Daily'yi her çalışma günü Jira'da kart olarak göndermek.

## 9. Sonraki adım

5 dakikalık demonun provası ve hocanın rapor kartlarını incelemesinden sonra sprintlerin kapatılması.
