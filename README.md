# buluntu.

**Kampüs Kayıp Eşya Yönetim Sistemi** — Veri Tabanı 2 dönem projesi.
İzmir Tınaztepe Üniversitesi · 2026–2027 güz · Geliştirici: Çağlar Sapmaz

> Eğitim amaçlı bir prototiptir; üniversitenin resmî sistemi değildir. Tüm eşya, konum ve teslim
> kayıtları kurgusaldır.

**Canlı:** https://buluntu.vercel.app

Kampüste kaybolan ve bulunan eşyaları kategori, konum ve durum bilgileriyle listeler; sahibine
teslim edilen eşyaların kaydını tutar. Veriler Supabase üzerindeki PostgreSQL'den, View'lar
aracılığıyla okunur.

![ER diyagramı](docs/database/er-diagram.png)

## Durum

| Sprint          | Hedef                                         | Durum                                                              |
| --------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| 1 · Temel       | 4 tablo, örnek veri, Supabase bağlantısı      | Bitti, Supabase'de doğrulandı (2 Aralık 2026) · Jira: BLT Sprint 1 |
| 2 · Görmek      | JOIN sorguları, View'lar, listeleme ekranları | Bitti, Supabase'de doğrulandı (2 Aralık 2026) · Jira: BLT Sprint 2 |
| 3 · Değiştirmek | CHECK, Auth, ekle/güncelle/sil                | Bitti, Supabase'de doğrulandı (kod 2 Ara, Jira 8 Ara)              |
| 4 · Parlatmak   | Rapor ekranı, Q06–Q08, deployment, demo       | Bitti, yayında (8 Aralık 2026)                                     |

Ayrıntı: [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) ·
gereksinimler: [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)

## Teknolojiler

HTML · CSS · Vanilla JavaScript (ES Modules) · Vite · Supabase (PostgreSQL) ·
@supabase/supabase-js v2 · Vitest + PGlite · Playwright · ESLint · Prettier.
Yazı tipleri Bricolage Grotesque, IBM Plex Sans/Mono (OFL, yerel); ikonlar Phosphor Icons (MIT).

## Veritabanı

4 tablo (`kategori`, `yer`, `esya`, `teslim`) · 3 View (`v_esya_detay`, `v_kategori_ozet`,
`v_teslim_detay`, hepsi `security_invoker = true`) · 4 tabloda RLS, anonim kullanıcıya yalnızca
okuma · 46 satır örnek veri · Q01–Q05 sorguları.
Bkz. [`docs/database/`](docs/database/README.md).

## Kurulum

Sıfırdan adım adım rehber: [`docs/SETUP.md`](docs/SETUP.md).

```bash
npm ci
cp .env.example .env.local   # VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev                  # http://localhost:5190
```

### Ortam değişkenleri

| Değişken                        | Nereden                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Supabase → Connect / Project Settings → Data API            |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (`sb_publishable_…`) |

Publishable key tarayıcıda görünür; güvenliği PostgreSQL yetkileri ve RLS sağlar.
**Secret / service_role anahtarı asla kullanılmaz** — uygulama böyle bir anahtarı reddeder.

## Komutlar

| Komut                                               |                                         |
| --------------------------------------------------- | --------------------------------------- |
| `npm run dev` · `npm run build` · `npm run preview` | Geliştirme / üretim paketi / önizleme   |
| `npm run lint` · `npm run format:check`             | Kod kalitesi                            |
| `npm test`                                          | Unit + mock entegrasyon + SQL (PGlite)  |
| `npm run test:e2e`                                  | Playwright, masaüstü + mobil (mock API) |
| `npm run test:live` · `E2E_LIVE=1 npm run test:e2e` | Gerçek Supabase'e karşı                 |
| `npm run check`                                     | Hepsi bir arada                         |

Son sonuçlar: [`docs/handover/TEST_RESULTS.md`](docs/handover/TEST_RESULTS.md).

## Deployment

Vercel'de statik site: Framework **Vite**, build `npm run build`, çıktı `dist`, iki ortam
değişkeni. Ayrıntı: [`docs/SETUP.md`](docs/SETUP.md) (C bölümü). Yayında: https://buluntu.vercel.app
(`main` dalına her push otomatik yayınlanır). Supabase Auth Site URL bu adres.

## Belgeler

- [Mimari](docs/ARCHITECTURE.md) · [Kararlar](docs/DECISIONS.md)
- [Jira kurulumu ve backlog](docs/jira/) · [Daily formu](docs/daily/GOOGLE_FORM.md)
- [Sprint raporları](docs/reports/) · [SQL çalışma rehberi](docs/handover/SQL_STUDY_GUIDE.md)
- [Yapılacak elle işlemler](docs/handover/MANUAL_STEPS.md) · [Bilinen sorunlar](docs/handover/KNOWN_ISSUES.md)

## Geliştirici

Çağlar Sapmaz · [GitHub](https://github.com/caglarsapmaz) ·
[LinkedIn](https://linkedin.com/in/caglarsapmaz)
