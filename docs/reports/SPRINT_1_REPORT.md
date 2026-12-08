# Haftalık Rapor — Sprint 1 · Temel

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi; Scrum Master + Developer) · **Product Owner:** öğretim görevlisi
**Çalışma tarihi:** 2 Aralık 2026 (telafi) · **Jira:** `BLT Sprint 1` (kapalı), rapor kartı BLT-33
**Sprint hedefi:** Dört ilişkisel tabloyu, örnek verileri ve Supabase bağlantısını oluşturarak
uygulamanın gerçek veritabanından veri okuyabildiğini kanıtlamak.

> **Telafi notu:** Önceki haftalarda COP31 nedeniyle şehir dışında olduğum için Sprint 1 zamanında
> başlayamadı. Sprint 1'in işleri **2 Aralık 2026'da telafi çalışması** olarak yapıldı ve Jira'ya
> aynı gün gerçek tarihle girildi; geçmiş tarihli kayıt açılmadı. Ekip tek kişiden oluşuyor; bu
> uyarlama öğretim görevlisinin onayına sunulmuştur.

## 1. Bu web sitesi ne işe yarıyor?

Kampüste kaybolan bir eşya bugün çoğu zaman şöyle aranıyor: WhatsApp gruplarına mesaj, panolara
not, güvenlik masasına tek tek sorma. Bulan kişi de eşyayı kime vereceğini bilmiyor. Sonuçta eşyalar
dağınık yerlerde birikiyor, sahibine ulaşmıyor; bazen de "o benim" diyen yanlış kişiye veriliyor.

**Buluntu**, bu süreci tek bir yerde toplayan bir kayıp eşya yönetim sistemidir:

- **Arayan öğrenci/personel**, bulunan eşyaları kategori, konum ve duruma göre arar; kaybettiği
  eşyayı "Kayıp bildir" formuyla kaydeder.
- **Bulan kişi**, "Buldum" formuyla eşyayı kaydeder ve en yakın **teslim noktasına** (güvenlik,
  öğrenci işleri, kütüphane) bırakır. Bulan ile kaybeden birbirinin telefonunu ya da adresini
  görmez; bu, dolandırıcılık ve kişisel veri riskini azaltır.
- **Sahibi**, eşyanın kaydında "Bu benim" der ve yalnızca sahibinin bilebileceği bir ayırt edici
  özellik yazar. **Görevli**, bunu gizli kayıtla karşılaştırıp onaylar ve eşyayı tek adımda teslim
  eder.
- **Yönetim**, rapor ekranında hangi konumlarda daha çok eşya kaybolduğunu, hangi kategorilerin
  sahibine ne oranda ve kaç günde ulaştığını görür; önlemi buna göre alır.

Projenin ders açısından amacı, bu gerçek hayat problemini **ilişkisel bir veritabanı** üzerinde
çözmek: tablolar arası ilişkiler (PK/FK), kuralların veritabanında zorunlu olması (CHECK,
tetikleyici), JOIN/GROUP BY/CTE sorguları, View'lar ve satır düzeyinde güvenlik (RLS). Uygulama bu
veritabanını gösteren ince bir arayüzdür; iş kurallarının asıl yeri veritabanıdır.

Uygulama bir prototiptir; üniversitenin resmî sistemi değildir. Tüm eşya, konum ve teslim kayıtları
kurgusaldır, gerçek kişi bilgisi içermez.

## 2. Sprint hedefi tuttu mu?

**Evet.** Supabase'de `buluntu` projesi (Frankfurt, `eu-central-1`) açıldı; şema, güvenlik ve örnek
veri SQL Editor'da hatasız çalıştı. `sprint1_checks.sql` **15/15 GEÇTİ**: 4 tablo, 46 satır, 3 FK,
4 tabloda RLS, anon'un yazma yetkisi yok. Uygulama tarayıcıdan yalnızca publishable key ile gerçek
veritabanını okuyor: `npm run test:live` 6/6, gerçek Supabase'e karşı E2E 30 geçti / 2 bilerek
atlandı (bağlantı hatası senaryosu yalnızca sahte API ile üretilebiliyor).

## 3. Bu sprintte ne yaptım?

### 3.1 Veri modeli ve ER diyagramı (BLT-14, BLT-15)

Problemi dört varlığa böldüm:

| Tablo      | Ne tutar                                                      | Önemli kısıtlar                                                 |
| ---------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| `kategori` | Elektronik, Kırtasiye, Çanta ve cüzdan…                       | `ad` UNIQUE                                                     |
| `yer`      | Kampüsteki konum (Kütüphane, B Blok koridoru…) ve binası      | (`ad`, `bina`) birlikte UNIQUE                                  |
| `esya`     | Kayıp ya da bulunan her eşya: başlık, tür, durum, olay tarihi | `kategori_id` → kategori, `yer_id` → yer (FK)                   |
| `teslim`   | Eşyanın sahibine teslim kaydı ve tarihi                       | `esya_id` UNIQUE + FK → bir eşya en fazla bir kez teslim edilir |

Tasarım kararları:

- **PK'ler `bigint generated always as identity`**: değeri veritabanı üretir, elle yazılamaz.
- `teslim.esya_id` hem FK hem UNIQUE: eşya ile teslim arasında **bire-bir (0..1)** ilişki. Durum ile
  teslim kaydının hiç çelişmemesi Sprint 3'te tetikleyiciyle zorunlu hale geldi.
- Her FK kolonuna **index** eklendi (PostgreSQL FK'ler için otomatik index açmaz; JOIN'ler ve silme
  kontrolü hızlanır).
- Tür ve durum için CHECK kuralları bilerek Sprint 3'e bırakıldı (PDF planı); bu sprintte kurallar
  doğrulama sorgusuyla kontrol edildi (karar D3).

**ER diyagramı (Sprint 1 şeması, 2 Aralık 2026):**

![Sprint 1 ER diyagramı: kategori, yer, esya, teslim](../database/er-diagram-sprint1.png)

`kategori` 1:N `esya` · `yer` 1:N `esya` · `esya` 1:0..1 `teslim`. Sonraki sprintlerde eklenen
tablolarla birlikte güncel diyagram `docs/database/er-diagram.png`; veri sözlüğü
`docs/database/README.md`.

### 3.2 Örnek veri (BLT-16)

`supabase/seed.sql`: 6 kategori + 8 yer + 24 eşya + 8 teslim = **46 satır**. Veriler kurgusal ama
gerçekçi (ör. "Siyah deri cüzdan", "Kütüphane / Kütüphane Binası"). Seed **tekrar
çalıştırılabilir**: `on conflict do nothing` ve `where not exists` ile doğal anahtarlar üzerinden
eşleştirilir; iki kez çalıştırılınca kopya satır oluşmaz, hiçbir satır silinmez.

### 3.3 Erken güvenlik: RLS ve salt okuma (BLT-9)

PDF'te RLS Sprint 3'te; ama veritabanı ilk günden internete açık olduğu için bu sprintte kapattım
(karar D2):

- 4 tablonun hepsinde `enable row level security`.
- `anon` ve `authenticated` rollerinin tüm yetkileri geri alındı, yalnızca `select` verildi.
- Her tabloda yalnızca okuma politikası var; yazma politikası yok. Anon'un INSERT/UPDATE/DELETE
  denemesi reddediliyor (canlı testte doğrulandı).
- Supabase'in "Grant API access to new tables automatically" seçeneği kapalı; her yetki migration
  dosyasında açıkça yazılı (karar D14).

### 3.4 Supabase projesi ve bağlantı (BLT-8, BLT-17, BLT-11)

- Proje: `buluntu`, Frankfurt (Türkiye'ye en yakın AB bölgesi). Veritabanı şifresi Supabase'in
  "Generate password" düğmesiyle üretildi; hiçbir dosyaya yazılmadı.
- Dosyalar sırayla SQL Editor'da çalıştırıldı: `001_sprint1_schema.sql` → `002_sprint1_rls.sql` →
  `seed.sql` → `tests/sprint1_checks.sql`. Gönderilen SQL'in depodaki dosyayla aynı olduğu SHA-256
  ile doğrulandı.
- `.env.local` dosyasına yalnızca proje adresi ve **publishable key** yazıldı; dosya Git'e girmez.
  Secret / service_role anahtarına hiç dokunulmadı.
- `src/lib/supabase.js` tek bir istemci oluşturur; sayfalar veriye yalnızca `src/services/`
  katmanından erişir.

### 3.5 Proje iskeleti (BLT-12)

Vite + Vanilla JS (ES Modules), ESLint, Prettier, Vitest, Playwright. React/Tailwind/ORM/sunucu yok.
`npm run check` tek komutta lint + format + test + build çalıştırır. Veritabanından gelen metin hiçbir
zaman `innerHTML`'e yazılmaz (`src/utils/dom.js`); böylece XSS riski kapanır.

### 3.6 Doğrulama sorgusu (BLT-10)

`supabase/tests/sprint1_checks.sql` 15 kontrol yapar ve her biri için GEÇTİ/KALDI döndürür: tablo
sayısı, satır sayıları (46), FK sayısı, her tabloda RLS, anon'un yazma yetkisinin olmaması, tür–durum
uyumu, teslim edilen her eşyanın teslim kaydı bulunması vb. Aynı dosya hem yerelde (PGlite) hem
Supabase'de çalışır.

## 4. Jira işleri

| Kod    | İş                                       | Durum                         |
| ------ | ---------------------------------------- | ----------------------------- |
| BLT-7  | Story: Güvenli eşya veritabanı           | ✅ Tamam                      |
| BLT-8  | Supabase projesi + migration'lar + seed  | ✅                            |
| BLT-9  | RLS + salt okunur yetkiler               | ✅                            |
| BLT-10 | Sprint 1 doğrulama sorgusu (15 kontrol)  | ✅                            |
| BLT-11 | Canlı bağlantı + yetki testi (6/6)       | ✅                            |
| BLT-12 | Proje iskeleti ve araçlar                | ✅                            |
| BLT-13 | Story: Bulunan eşyaları görmek           | Kısmen → Sprint 2'ye devretti |
| BLT-14 | ER diyagramı                             | ✅                            |
| BLT-15 | 4 tablolu şema, PK/FK, UNIQUE, index'ler | ✅                            |
| BLT-16 | 46 satır örnek veri                      | ✅                            |
| BLT-17 | Supabase JS bağlantı katmanı             | ✅                            |

## 5. Testler ve doğrulama (2 Aralık 2026)

| Ne                                    | Sonuç                                       |
| ------------------------------------- | ------------------------------------------- |
| `sprint1_checks.sql` (Supabase)       | ✅ 15/15 GEÇTİ                              |
| `npm run test:live` (gerçek Supabase) | ✅ 6/6 — okuma var, anon yazma reddediliyor |
| SQL testleri (PGlite, yerel)          | ✅ şema, seed ve RLS testleri geçti         |
| Canlı E2E                             | ✅ 30 geçti, 2 bilerek atlandı              |

Ayrıntı: `docs/handover/TEST_RESULTS.md`.

## 6. Demo

- ER diyagramı: `docs/database/er-diagram-sprint1.png` (yukarıda, 3.1)
- Gerçek veriyle eşya listesi: `docs/screenshots/sprint-1/01-esyalar-gercek-veri.png`
  (görüntü 8 Aralık 2026'da, güncel arayüzle canlı Supabase verisinden alındı)
- `sprint1_checks.sql` SQL Editor sonucu: 15/15 GEÇTİ

## 7. Veritabanında ne değişti? (SQL)

```sql
create table kategori (id bigint generated always as identity primary key,
                       ad text not null unique, aciklama text);
create table yer      (id bigint generated always as identity primary key,
                       ad text not null, bina text not null, unique (ad, bina));
create table esya     (id bigint generated always as identity primary key,
                       kategori_id bigint not null references kategori (id),
                       yer_id bigint not null references yer (id),
                       baslik text not null, aciklama text,
                       bildirim_turu text not null, durum text not null,
                       olay_tarihi date not null, kayit_zamani timestamptz default now());
create table teslim   (id bigint generated always as identity primary key,
                       esya_id bigint not null unique references esya (id),
                       teslim_tarihi timestamptz not null, teslim_notu text);

alter table esya enable row level security;              -- 4 tablonun hepsinde
revoke all on kategori, yer, esya, teslim from anon, authenticated;
grant select on kategori, yer, esya, teslim to anon, authenticated;
create policy "Herkes eşyaları okuyabilir" on esya for select to anon, authenticated using (true);
```

## 8. Karşılaşılan sorunlar ve çözümler

- Supabase, 001'i çalıştırırken "Run and enable RLS" öneriyordu; "Run without RLS" seçildi. RLS'yi
  bilinçli olarak 002 açıyor, dosyalar olduğu gibi çalışsın diye (karar D15).
- Playwright'ın önbellekteki Chromium sürümü uyumsuzdu; ~150 MB indirmek yerine sistemdeki Chrome
  kullanıldı (karar D7).

## 9. Retro

- **Devam:** Her SQL değişikliğini önce yerel testle doğrulamak; doğrulama sorgusunu SQL Editor'da
  da çalıştırmak.
- **Bırak:** İşi sprint sonuna yığmak (bu sprintte olan buydu).
- **Başla:** Her gün daily'yi Jira'da kart olarak göndermek; Jira'yı gün içinde güncellemek.

## 10. Gelecek sprintin hedefi

İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve responsive listeleme
ekranlarında göstermek.
