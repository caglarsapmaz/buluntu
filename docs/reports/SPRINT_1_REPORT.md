# Haftalık Rapor — Sprint 1 · Temel

**Proje:** Buluntu — Kampüs Kayıp Eşya Yönetim Sistemi · **Ders:** Veri Tabanı 2
**Ekip:** Çağlar Sapmaz (tek kişi; Scrum Master + Developer) · **Product Owner:** öğretim görevlisi
**Sprint hedefi:** Dört ilişkisel tabloyu, örnek verileri ve Supabase bağlantısını oluşturarak
uygulamanın gerçek veritabanından veri okuyabildiğini kanıtlamak.

> **Durum notu:** Şehir dışında olduğum için Sprint 1 zamanında başlamadı. İşler
> **2 Aralık 2026'da telafi çalışması** olarak yapıldı. Ekip tek kişiden oluşuyor; bu uyarlama
> öğretim görevlisinin onayına sunulmuştur, henüz onaylanmamıştır.
>
> ⚠️ TASLAK — `[BEKLİYOR]` işaretli yerler Supabase/Jira kurulumu sonrası doldurulacak.

## 1. Sprint hedefi tuttu mu?

**Kısmen — [BEKLİYOR].** Şema, RLS, örnek veri ve uygulama bağlantı kodu hazır ve yerelde
(PostgreSQL/PGlite) test edildi. Gerçek Supabase projesinde çalıştırma ve uygulamadan ilk satırı
okuma, Supabase hesabı açıldıktan sonra doğrulanacak.

## 2. Biten işler (Jira kodlarıyla)

`[BEKLİYOR: Jira kodları]` — geçici referanslarla:

- ER diyagramı (REF-T06)
- 4 tablolu şema, PK/FK, UNIQUE, FK index'leri (REF-T07)
- 46 satır kurgusal örnek veri, tekrar çalıştırılabilir (REF-T08)
- Supabase JS bağlantı katmanı (REF-T09)
- RLS + salt okunur yetkiler — erken güvenlik (REF-T02)
- Sprint 1 doğrulama sorgusu, 15 kontrol (REF-T03)
- Proje iskeleti: Vite, ESLint, Prettier, Vitest, Playwright (REF-T05)

## 3. Bitmeyen işler ve nedeni

- Supabase projesinin açılması ve migration'ların çalıştırılması (REF-T01) — hesap işlemi kullanıcıda.
- Canlı bağlantı testi (REF-T04) — Supabase URL/anahtarı bekleniyor.
- Jira panosu — site henüz açılmadı.
- REF-US1 story'si plan gereği Sprint 2'ye devrediyor.

## 4. Demo

- ER diyagramı: `docs/database/er-diagram.png`
- `[BEKLİYOR]` Supabase Table Editor (4 tablo), `sprint1_checks.sql` sonucu, uygulamadan ilk okuma.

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
- **Başla:** Her gün daily formunu doldurmak; Jira'yı gün içinde güncellemek.

## 7. Gelecek sprintin hedefi

İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve responsive listeleme
ekranlarında göstermek.
