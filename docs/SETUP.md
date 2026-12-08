# Kurulum — sıfırdan

Hiçbir şey kurulu değilmiş gibi yazıldı. Sıra: **Supabase → yerel proje → bağlantı testi →
(isteğe bağlı) Vercel**. Jira için ayrı rehber: [`jira/setup.md`](jira/setup.md).

Şifre, CAPTCHA, e-posta doğrulaması ve MFA adımlarını sen yapacaksın; Claude bunları yapamaz.

---

## A. Supabase

### 1. Hesap

supabase.com → **Start your project** → **Continue with GitHub** (`caglarsapmaz`) ya da e-posta.

### 2. Organization

İlk girişte bir organization ister. Ad: `caglarsapmaz` (ya da hazır gelen kişisel org).
Plan: **Free**. Başka projelerin olduğu bir org varsa yine kullanabilirsin; Free planda en çok
**2 aktif proje** olur.

### 3. New project

**New project** butonu.

### 4. Ad

Project name: `buluntu`.

### 5. Veritabanı şifresi

**Generate a password** → kopyala → parola yöneticine (iCloud Anahtar Zinciri vb.) kaydet.
Bu şifre uygulamada **kullanılmaz**, koda veya `.env` dosyasına yazılmaz.

### 6. Bölge

Region: **Central EU (Frankfurt)** — Türkiye'ye en yakın seçeneklerden biri.
Diğer seçenekleri (Data API vb.) varsayılan bırak → **Create new project**. 1–2 dk bekle.

### 7. SQL Editor

Sol menü **SQL Editor** → **New query**.

### 8. Migration'ları sırayla çalıştır

Her dosyanın içeriğini kopyala → editöre yapıştır → **Run** (⌘ + Enter). Her biri için yeni
sorgu sekmesi aç.

| Sıra | Dosya                                        | Beklenen sonuç                                                                      |
| ---- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1    | `supabase/migrations/001_sprint1_schema.sql` | Success. No rows returned                                                           |
| 2    | `supabase/migrations/002_sprint1_rls.sql`    | Success. No rows returned                                                           |
| 3    | `supabase/seed.sql`                          | Success. No rows returned                                                           |
| 4    | `supabase/tests/sprint1_checks.sql`          | 15 satır, hepsi **GEÇTİ** → ekran görüntüsü al                                      |
| 5    | `supabase/migrations/003_sprint2_views.sql`  | Success. No rows returned                                                           |
| 6    | `supabase/tests/sprint2_checks.sql`          | 7 satır, hepsi **GEÇTİ** → ekran görüntüsü al                                       |
| 7    | `supabase/queries/q01…q05`                   | Her birinin sonucunu `docs/database/queries.md` ile karşılaştır, ekran görüntüsü al |

Supabase bazı komutlarda "destructive operation" uyarısı gösterebilir (`revoke`, `drop policy if
exists`). Bu dosyalarda veri silen komut yoktur; uyarıyı okuyup onaylayabilirsin.

**Doğru projede olduğunu kontrol et:** Sol üstte proje adı `buluntu` yazmalı.

### 9. Table Editor

Sol menü **Table Editor** → `kategori` (6), `yer` (8), `esya` (24), `teslim` (8) satır.
Tablo adlarının yanında RLS rozetinin açık olduğunu gör. Ekran görüntüsü al.

### 10. Örnek veriler

`esya` tablosunda `durum` kolonuna göre filtrele: 12 teslim_bekliyor, 8 teslim_edildi, 4 araniyor.

### 11–12. Project URL ve publishable key

Üstteki **Connect** butonu ya da **Project Settings → API Keys / Data API**:

- **Project URL:** `https://<proje-kodu>.supabase.co`
- **Publishable key:** `sb_publishable_…` ile başlar (eski projelerde "anon public" JWT).

> ⚠️ **Secret key** (`sb_secret_…`) veya **service_role** anahtarını **asla** kopyalama.
> Uygulama bu anahtarları görürse çalışmayı reddeder (`src/config/env.js`).

### 13. Öğretim görevlisini davet et

**Organization settings → Team → Invite** → hocanın e-postası → rol **Developer** (Free planda
Read-only rolü varsa onu tercih et). Hocanın e-postası bilinmeden bu adım yapılmaz.

### 14. Bağlantıyı doğrula

Aşağıdaki B bölümünü tamamla, sonra `npm run test:live` → 6 testin hepsi **passed** olmalı.

---

## B. Yerel geliştirme

Gereken: Node.js ≥ 22.12 (bu makinede 26.13.1 var), npm, Git. Google Chrome (E2E testleri
sistemdeki Chrome'u kullanır).

```bash
cd ~/Documents/buluntu
npm ci                      # package-lock.json'daki sabit sürümlerle kurar
cp .env.example .env.local  # sonra iki değeri doldur
npm run dev                 # http://localhost:5190
```

`.env.local`:

```
VITE_SUPABASE_URL=https://<proje-kodu>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

`.env.local` Git'e girmez (`.gitignore`).

### Neden publishable key tarayıcıda durabilir?

Vite `VITE_` ile başlayan değişkenleri JavaScript paketine gömer; sayfayı açan herkes bu
anahtarı görebilir. Bu bilinçli bir tasarım: anahtar yalnızca "anon" rolüyle bağlanmayı sağlar.
Ne yapılabileceğine **PostgreSQL** karar verir: `002_sprint1_rls.sql` anon rolüne sadece SELECT
yetkisi ve okuma politikası verir. Yazma denemeleri `42501 permission denied` ile reddedilir
(`npm run test:live` bunu gerçekten dener).

### Komutlar

| Komut                                        | Ne yapar                                               |
| -------------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                                | Geliştirme sunucusu (5190)                             |
| `npm run build` / `npm run preview`          | Üretim paketi (`dist/`) / önizleme (5191)              |
| `npm run lint` / `npm run format:check`      | ESLint / Prettier                                      |
| `npm test`                                   | Unit + mock entegrasyon + SQL (PGlite) testleri        |
| `npm run test:live`                          | Gerçek Supabase'e karşı testler (`.env.local` gerekir) |
| `npm run test:e2e`                           | Playwright (mock API, masaüstü + mobil)                |
| `E2E_LIVE=1 npm run test:e2e`                | Playwright gerçek Supabase'e karşı                     |
| `npm run check`                              | lint + format + test + build                           |
| `npm run db:fixtures` / `npm run db:results` | Test fixture'larını / sorgu çıktılarını SQL'den üretir |

---

## C. Vercel (Sprint 4'te zorunlu, şimdilik isteğe bağlı)

1. vercel.com → **Continue with GitHub**.
2. **Add New → Project** → `caglarsapmaz/buluntu` reposunu seç (önce GitHub'a push edilmiş olmalı).
3. Framework Preset: **Vite** · Build Command: `npm run build` · Output Directory: `dist`.
4. **Environment Variables:** `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY`
   (yalnızca bu ikisi; secret key yok).
5. **Deploy.** Hash yönlendirme (`#/teslimler`) kullanıldığı için ek rewrite ayarı gerekmez.
