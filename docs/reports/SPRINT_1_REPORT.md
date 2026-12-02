# Haftalık Rapor — Sprint 1 · Temel

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi; Scrum Master + Developer) · **Product Owner:** öğretim görevlisi
**Sprint hedefi:** Dört ilişkisel tabloyu, örnek verileri ve Supabase bağlantısını oluşturarak
uygulamanın gerçek veritabanından veri okuyabildiğini kanıtlamak.

> **Durum notu:** Önceki haftalarda COP31 nedeniyle şehir dışında olduğum için Sprint 1 zamanında
> başlamadı. İşler
> **2 Aralık 2026'da telafi çalışması** olarak yapıldı. Ekip tek kişiden oluşuyor; bu uyarlama
> öğretim görevlisinin onayına sunulmuştur, henüz onaylanmamıştır.
>
> ⚠️ TASLAK — Supabase doğrulaması 2 Aralık 2026'da yapıldı ve işlendi. Jira kodları işlendi. Kalan `[BEKLİYOR]` yer:
> ekran görüntüleri.

## 1. Sprint hedefi tuttu mu?

**Evet (teknik hedef), 2 Aralık 2026'da canlı doğrulandı.** Supabase'de `buluntu` projesi
(Frankfurt, `eu-central-1`) açıldı; 001 şema, 002 RLS ve seed SQL Editor'da hatasız çalıştı.
`sprint1_checks.sql` 15/15 GEÇTİ: 4 tablo, 46 satır, 3 FK, 4 tabloda RLS, anon'un yazma yetkisi
yok. Uygulama publishable key ile gerçek veritabanından okuyor: `npm run test:live` 6/6, canlı
E2E 30 geçti / 2 bilerek atlandı (bkz. `docs/handover/TEST_RESULTS.md`).
Jira'da `BLT Sprint 1` 2 Aralık 2026'da açılıp kapatıldı; bu rapor Jira'da kart olarak (BLT-33) incelemeye gönderildi.

## 2. Biten işler (Jira kodlarıyla)

Jira: `BLT Sprint 1` (story BLT-7 ✓; BLT-13 kısmen, Sprint 2'ye devretti).

- ER diyagramı (BLT-14)
- 4 tablolu şema, PK/FK, UNIQUE, FK index'leri (BLT-15)
- 46 satır kurgusal örnek veri, tekrar çalıştırılabilir (BLT-16)
- Supabase JS bağlantı katmanı (BLT-17)
- RLS + salt okunur yetkiler — erken güvenlik (BLT-9)
- Sprint 1 doğrulama sorgusu, 15 kontrol (BLT-10)
- Proje iskeleti: Vite, ESLint, Prettier, Vitest, Playwright (BLT-12)
- Supabase projesi `buluntu` + migration'lar + seed (BLT-8) — 2 Aralık 2026
- Canlı bağlantı + yetki testi, 6/6 (BLT-11) — 2 Aralık 2026

## 3. Bitmeyen işler ve nedeni

- Supabase Table Editor ekran görüntüsü — henüz alınmadı.
- BLT-13 story'si plan gereği Sprint 2'ye devrediyor.

## 4. Demo

- ER diyagramı: `docs/database/er-diagram.png`
- `sprint1_checks.sql` Supabase SQL Editor sonucu: 15/15 GEÇTİ (`docs/handover/TEST_RESULTS.md`).
- Uygulamadan ilk okuma: `test:live` "en az bir gerçek satır okunuyor" ✅; canlı E2E'de ana sayfa
  24 kaydı gerçek Supabase'den listeledi ✅.
- `[BEKLİYOR]` Supabase Table Editor (4 tablo) ve SQL Editor ekran görüntüleri.

## 5. Veritabanında ne değişti? (SQL)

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

Örnek veri: 6 kategori + 8 yer + 24 eşya + 8 teslim = **46 satır**.

## 6. Retro

- **Devam:** Her SQL değişikliğini önce yerel testle doğrulamak; doğrulama sorgusunu SQL Editor'da da çalıştırmak.
- **Bırak:** İşi sprint sonuna yığmak (bu sprintte olan buydu).
- **Başla:** Her gün daily'yi Jira'da kart olarak göndermek; Jira'yı gün içinde güncellemek.

## 7. Gelecek sprintin hedefi

İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve responsive listeleme
ekranlarında göstermek.
