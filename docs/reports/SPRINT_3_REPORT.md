# Haftalık Rapor — Sprint 3 · Değiştirmek

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi) · **Product Owner:** öğretim görevlisi
**Çalışma tarihi:** kod 2 Aralık 2026 (01:30–02:45, çıkış düğmesi 13:36); Jira kaydı 8 Aralık 2026
**Jira:** `BLT Sprint 3`, epic BLT-36, story'ler BLT-38, BLT-41, BLT-46, BLT-48
**Sprint hedefi:** Yetkili görevlinin eşya ve teslim kaydı ekleyip değiştirebilmesi; kuralların
veritabanında zorunlu olması.

> **Tarih notu:** Sprint 3'ün kodu, Sprint 1–2 telafisinin hemen ardından 2 Aralık 2026 gecesi
> yazıldı ve Supabase'e uygulandı (commit saatleri Git geçmişinde). Jira'ya ise 8 Aralık 2026'da
> girildi; sprint Jira'da o tarihle açıldı. Geçmiş tarihli kayıt açılmadı.

## 1. Sprint hedefi tuttu mu?

**Evet.** Görevli girişi, eşya ekleme/düzenleme/kaldırma, başvuru onayı ve tek adımda teslim
çalışıyor. Kurallar uygulamada değil **veritabanında** zorunlu: CHECK kısıtları, RLS yazma
politikaları, tetikleyici ve doğrulamalı fonksiyonlar. Supabase'de `sprint3_checks.sql` **18/18
GEÇTİ**, `sprint1_checks.sql` 15/15 ve `sprint2_checks.sql` 7/7 yeniden geçti.

Bu sprintte ayrıca sistem gerçek hayattaki akışa göre genişletildi (karar D18): teslim noktaları,
"Buldum", "Kayıp bildir", "Bu benim" ve görevli onayı. Sprint planı değişmedi; bu parçalar US6 ve
US8'in içinde yapıldı.

## 2. Bu sprintte ne yaptım?

### 2.1 CHECK kuralları (BLT-42 · migration 004)

Sprint 1–2'de yalnızca doğrulama sorgusuyla kontrol edilen kurallar artık veritabanında zorunlu:

- `bildirim_turu` yalnızca `kayip` / `bulunan`; `durum` yalnızca `araniyor` / `teslim_bekliyor` /
  `teslim_edildi`.
- **Tür–durum uyumu:** `araniyor` yalnızca kayıp bildiriminde, `teslim_bekliyor` yalnızca bulunan
  eşyada olabilir.
- Başlık 2–120 karakter (boşluk kırpılarak), açıklama en fazla 1000 karakter; kategori, konum ve
  bina adları boş olamaz.

Migration tekrar çalıştırılabilir: her kısıt önce `drop constraint if exists` ile kaldırılıp yeniden
ekleniyor; veri silinmiyor.

### 2.2 Teslim noktaları (BLT-51 · migration 005)

Bulunan eşya kampüsteki bir teslim noktasında bekler; sahibi oradan alır. Böylece bulan ile kaybeden
kişi birbirinin iletişim bilgisini görmez.

- Yeni tablo `teslim_noktasi` (konuma FK, ad UNIQUE, çalışma saatleri, açıklama). Örnek veri: Kütüphane
  Danışma Bankosu, Öğrenci İşleri Kayıp Eşya Masası, Ana Giriş Güvenlik Noktası.
- `esya.teslim_noktasi_id` FK'si + kural: **aranan (kayıp) eşyanın teslim noktası olamaz**.
- Telefon alanı bilerek boş: uydurma numara gerçek bir kişiye denk gelebilir (karar D20).
- "Teslim noktaları" sayfası ve eşya detayında "Şu an nerede?" kartı.

### 2.3 Görevli rolü ve giriş (BLT-38, BLT-39, BLT-40 · migration 006)

- Görevli = Supabase Auth kullanıcısı **+** `gorevli` tablosunda satırı olan kişi. Rol, kullanıcının
  kendi değiştirebildiği `user_metadata`'da tutulmuyor (karar D23).
- `is_gorevli()` fonksiyonu `security definer` ve `search_path = ''` ile yazıldı (arama yolu
  saldırısına kapalı).
- Supabase'de genel kayıt kapatıldı; hesaplar yalnızca davetle açılıyor. Kendi e-postama görevli
  daveti gönderildi, kabul edildi ve giriş canlıda çalıştı.
- Giriş, şifre belirleme (davet bağlantısı) ve görevli paneli sayfaları; panelde **Çıkış yap**
  düğmesi. Davet belirteci adres çubuğundan hemen silinir (karar D24).

### 2.4 Yazma yetkileri ve başvurular (BLT-40, BLT-43, BLT-44, BLT-52 · migration 007)

- **RLS yazma politikaları:** `esya` ve `teslim` tablolarına yalnızca `to authenticated using
(is_gorevli())` ile yazılabiliyor. Giriş yapmış ama görevli olmayan biri de yazamıyor.
- **Anon hiçbir tabloya doğrudan yazamıyor.** Herkese açık formlar iki `security definer`
  fonksiyondan geçiyor (karar D25):
  - `bildirim_gonder` — "Buldum" ve "Kayıp bildir" formları. Tarih, e-posta biçimi, uzunluklar ve
    teslim noktası kontrol edilir; basit taşma koruması vardır. Başvuru `bildirim` tablosuna
    **beklemede** olarak düşer, görevli onaylamadan listede görünmez.
  - `talep_gonder` — "Bu benim" sahiplik talebi. Talep `sahiplik_talebi` tablosuna düşer.
- İletişim e-postası ve **gizli ayırt edici özellik** yalnızca görevliye görünür (`v_bildirim_detay`,
  `v_talep_detay`, ikisi de `security_invoker`).

### 2.5 Görevli işlemleri ve tek adımda teslim (BLT-46, BLT-47, BLT-48, BLT-49)

- `bildirim_onayla`: başvuruyu gerçek bir `esya` kaydına çevirir.
- `teslim_et`: **tek transaction** içinde teslim kaydı ekler ve eşyanın durumunu `teslim_edildi`
  yapar; talep üzerinden teslim edildiyse o talebi `teslim_edildi`, aynı eşyaya ait diğer bekleyen
  talepleri `reddedildi` yapar.
- **Tetikleyici `esya_teslim_tutarlilik`:** `teslim_edildi` durumu ile teslim kaydının varlığı hiçbir
  zaman çelişemez (ya ikisi birden var ya hiçbiri).
- Görevli işlemleri `security invoker`: RLS ve yetkiler bu fonksiyonların içinde de aynen geçerli
  (karar D26).
- Panelde: bekleyen başvurular (Onayla ve yayınla / Reddet), sahiplik talepleri (gizli özellik ile
  karşılaştırma, Teslim et / Reddet), eşya ekleme formu, kayıt **düzenleme** ve **kaldırma**.
  Kaldırma onay penceresi ister; teslim kaydı olan eşya FK nedeniyle kaldırılamaz ve kullanıcıya
  anlaşılır mesaj gösterilir.
- Veritabanı hata kodları (22023, 54000, 23505, 23514, 23503, 42501) Türkçe mesajlara çevriliyor
  (`src/utils/errors.js`).

### 2.6 Canlı denemede bulunan hata ve düzeltmesi (BLT-45 · migration 008)

"Buldum" formunu canlıda bugünün tarihiyle gönderdiğimde "Tarih bugünden sonra olamaz" hatası
aldım. Neden: Supabase sunucusu **UTC**'de çalışıyor; Türkiye'de gece yarısından sonra sunucunun
`current_date`'i bir gün geride kalıyordu. Çözüm: `bugun_tr()` fonksiyonu, "bugün"ü
`Europe/Istanbul` saatine göre hesaplıyor (karar D27). Uygulanmış 007 değiştirilmedi; düzeltme ayrı
bir migration (008) olarak eklendi. Düzeltmeden sonra başvuru `B-0001` olarak kaydedildi.

### 2.7 Arayüz

- Kullanıcı geri bildirimiyle arayüz iki kez yenilendi; son hali sade, kurumsal bir görünüm (beyaz üst
  bant, ince çerçeveler, yeşil tema, düşük renk; karar D22).
- Masaüstünde sol menü, mobilde alt sekme çubuğu. Ana sayfada "Nasıl çalışır?" adımları.
- Formlarda zorunlu alan ve uzunluk kontrolü, gönderim sırasında düğme kilidi, başarı/hata mesajı
  (asıl doğrulama yine veritabanında).

### 2.8 Testler (BLT-50)

- `sprint3-rules` (13 test): CHECK kuralları geçersiz veriyi reddediyor.
- `sprint3-gorevli` (6 test): görevli olmayan kullanıcı yazamıyor, `is_gorevli()` doğru çalışıyor.
- `sprint3-yazma` (16 test): anon / görevli / görevli olmayan kullanıcı ayrımı; `teslim_et`'in tek
  transaction'da çalışması; tetikleyicinin çelişkili durumu reddetmesi; başvuru doğrulamaları.
- PGlite'ta `auth.users` ve `auth.uid()` taklit edildi; testler gerçek PostgreSQL üzerinde, farklı
  kullanıcı kimlikleriyle çalışıyor.
- Canlı testler: anon başvuru ve talep tablolarını okuyamıyor; anon teslim/onay yapamıyor; geçersiz
  başvuru reddediliyor.

## 3. Jira işleri

| Kod    | İş                                                                  | Durum    |
| ------ | ------------------------------------------------------------------- | -------- |
| BLT-36 | Epic: Eşya ve Teslim Yönetimi                                       | ✅ Tamam |
| BLT-38 | Story: Görevli olarak e-posta ve şifreyle giriş yapmak (3 SP)       | ✅ Tamam |
| BLT-39 | Supabase Auth + giriş ekranı; `gorevli` tablosu ile rol (006)       | ✅       |
| BLT-40 | RLS yazma politikaları: `to authenticated using (is_gorevli())`     | ✅       |
| BLT-41 | Story: Yeni bulunan eşyayı kaydetmek (5 SP)                         | ✅ Tamam |
| BLT-42 | CHECK migration: tür, durum, tür–durum uyumu, boş başlık (004)      | ✅       |
| BLT-43 | Ekleme formu + doğrulama + başarı/hata bildirimi                    | ✅       |
| BLT-44 | Kayıp bildir / Buldum formları ve `bildirim_gonder` RPC (007)       | ✅       |
| BLT-45 | Tarih düzeltmesi: `bugun_tr()` Europe/Istanbul (008)                | ✅       |
| BLT-46 | Story: Hatalı kaydı düzeltmek veya silmek (3 SP)                    | ✅ Tamam |
| BLT-47 | Güncelleme formu, silme onayı (teslimi olan eşya silinemez)         | ✅       |
| BLT-48 | Story: Eşyayı tek adımda teslim etmek (5 SP)                        | ✅ Tamam |
| BLT-49 | `teslim_et` RPC: tek transaction içinde teslim INSERT + esya UPDATE | ✅       |
| BLT-50 | Yetki ve güvenlik testleri (anon / görevli / başka kullanıcı)       | ✅       |
| BLT-51 | Teslim noktaları tablosu ve sayfası (005)                           | ✅       |
| BLT-52 | "Bu benim" sahiplik talebi ve görevli paneli (`talep_gonder`)       | ✅       |

Toplam 16 story puanı; hepsi tamamlandı.

## 4. Testler ve doğrulama (2 Aralık 2026)

| Ne                                          | Sonuç                                                                                           |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 004, 005, 006, 007, 008 + `seed_sprint3`    | ✅ Supabase'de hatasız; gönderilen SQL SHA-256 ile doğrulandı                                   |
| `sprint3_checks.sql` (Supabase)             | ✅ 18/18 GEÇTİ                                                                                  |
| `sprint1_checks.sql` / `sprint2_checks.sql` | ✅ 15/15 / 7/7 (yeniden)                                                                        |
| `npm test` (unit + mock + SQL)              | ✅ 102/102 (SQL testleri 59)                                                                    |
| `npm run test:live`                         | ✅ 11/11                                                                                        |
| Playwright E2E (sahte API)                  | ✅ 50/50                                                                                        |
| E2E gerçek Supabase                         | ✅ 36 geçti, 14 atlandı (gönderim testleri canlıya kayıt bırakmasın diye yalnızca sahte API'de) |

**Canlı uçtan uca deneme** (görevlinin kendi açık oturumuyla): Buldum → `B-0001` → paneldeki
listede göründü → Reddet ✅. "Bu benim" → `T-0001` → panelde gizli özellikle listelendi → Reddet ✅.
**Onayla** ve **Teslim et** canlıda denenmedi, çünkü örnek veriyi kalıcı olarak değiştirirdi; bu
yollar PGlite testleriyle doğrulandı.

## 5. Demo (ekran görüntüleri, 8 Aralık 2026, canlı veri)

- `docs/screenshots/sprint-3/01-teslim-noktalari.png` — teslim noktaları
- `docs/screenshots/sprint-3/02-su-an-nerede-ve-bu-benim.png` — eşya detayında "Şu an nerede?" ve "Bu benim"
- `docs/screenshots/sprint-3/03-kayip-bildir.png` — kayıp bildirim formu
- `docs/screenshots/sprint-3/04-buldum.png` — "Buldum" formu
- `docs/screenshots/sprint-3/05-gorevli-girisi.png` — görevli girişi

## 6. Veritabanında ne değişti? (SQL özeti)

```sql
-- 004: kurallar veritabanında
alter table esya add constraint esya_tur_durum_check check (
     (durum = 'araniyor'        and bildirim_turu = 'kayip')
  or (durum = 'teslim_bekliyor' and bildirim_turu = 'bulunan')
  or  durum = 'teslim_edildi');

-- 005: teslim noktaları
create table teslim_noktasi (id bigint generated always as identity primary key,
  yer_id bigint not null references yer (id), ad text not null unique,
  calisma_saatleri text not null, telefon text, aciklama text);
alter table esya add column teslim_noktasi_id bigint references teslim_noktasi (id);

-- 006: görevli rolü
create table gorevli (user_id uuid primary key references auth.users (id) on delete cascade,
  ad text not null, teslim_noktasi_id bigint references teslim_noktasi (id), ...);
create function is_gorevli() returns boolean security definer set search_path = '' ...;

-- 007: yalnızca görevli yazar; anon yalnızca doğrulamalı fonksiyonla başvuru bırakır
create policy "Görevli eşya ekler" on esya for insert to authenticated
  with check ((select is_gorevli()));
create table bildirim (...);  create table sahiplik_talebi (...);
create function bildirim_gonder(...) security definer ...;   -- anon formları
create function teslim_et(...) security invoker ...;         -- tek transaction
create trigger esya_teslim_tutarlilik ...;                    -- durum ⇔ teslim kaydı

-- 008: "bugün" kampüs saatine göre
create function bugun_tr() returns date
  as $$ select (now() at time zone 'Europe/Istanbul')::date $$;
```

Tam dosyalar: `supabase/migrations/004…008`. Tablo sayısı 4 → 8 (teslim_noktasi, gorevli, bildirim,
sahiplik_talebi). Güncel ER diyagramı: `docs/database/er-diagram.png`.

## 7. Retro

- **Devam:** Canlı ortamda gerçek bir akışı baştan sona denemek — UTC hatası ancak böyle bulundu.
- **Devam:** Uygulanmış migration'ı değiştirmek yerine yeni migration ile düzeltmek.
- **Bırak:** Jira kaydını işten günler sonra girmek; bu sprintte kod 2 Aralık'ta bitti, Jira 8
  Aralık'ta güncellendi.
- **Başla:** Arayüz kararlarını baştan bir referansla netleştirmek (iki kez yeniden tasarım gerekti).

## 8. Gelecek sprintin hedefi

View'lardan beslenen rapor ekranı, son sorgular (Q06–Q08), canlı yayın ve demo.
