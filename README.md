<p align="center"><img src="public/favicon.svg" width="96" alt="buluntu. logosu"></p>

<h1 align="center">buluntu.</h1>

<p align="center"><strong>Kampüste kaybolan her eşya için tek bir yer.</strong></p>

<p align="center">
  <a href="https://buluntu.vercel.app"><img alt="Canlı demo" src="https://img.shields.io/badge/CANLI_DEMO-254438?style=for-the-badge&logo=vercel&logoColor=white"></a>
  <a href="https://www.postgresql.org"><img alt="PostgreSQL" src="https://img.shields.io/badge/POSTGRESQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white"></a>
  <a href="https://supabase.com"><img alt="Supabase" src="https://img.shields.io/badge/SUPABASE-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white"></a>
  <a href="https://developer.mozilla.org/docs/Web/JavaScript"><img alt="Vanilla JS" src="https://img.shields.io/badge/VANILLA_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/VITE_8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://vitest.dev"><img alt="Vitest" src="https://img.shields.io/badge/VITEST-6E9F18?style=for-the-badge&logo=vitest&logoColor=white"></a>
  <a href="https://playwright.dev"><img alt="Playwright" src="https://img.shields.io/badge/PLAYWRIGHT-2EAD33?style=for-the-badge&logo=playwright&logoColor=white"></a>
  <a href="https://vercel.com"><img alt="Vercel" src="https://img.shields.io/badge/VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://buluntu.vercel.app"><b>buluntu.vercel.app</b></a> ·
  <a href="docs/reports/">Sprint raporları</a> ·
  <a href="docs/database/README.md">Veritabanı</a> ·
  <a href="docs/handover/DEMO_GUIDE.md">Demo rehberi</a>
</p>

Kampüste kaybolan bir eşya bugün çoğu zaman WhatsApp gruplarında, panolardaki notlarda ve güvenlik
masasında tek tek sorularak aranıyor. Bulan kişi eşyayı kime vereceğini bilmiyor, eşyalar dağınık
yerlerde birikiyor, bazen de yanlış kişiye teslim ediliyor. **buluntu.** bu süreci tek bir yerde
toplar: bulunan eşyalar aranabilir bir listede durur, sahibi eşyayı yalnızca kendisinin bilebileceği
bir ayrıntıyla ister, görevli doğrulayıp teslim eder, yönetim de hangi konumda ne kaybolduğunu görür.

İzmir Tınaztepe Üniversitesi **Veri Tabanı 2** dersi için 4 sprintte geliştirilmiş bir dönem
projesidir. İş kurallarının asıl yeri veritabanıdır; arayüz o veritabanını gösteren ince bir
katmandır.

<img width="1200" alt="buluntu. tanıtım görseli" src="public/og-image.png" />

> [!NOTE]
> Eğitim amaçlı bir prototiptir; üniversitenin resmî sistemi değildir. Tüm eşya, konum ve teslim
> kayıtları kurgusaldır, gerçek kişi bilgisi içermez.

<details>
<summary><b>Ekran görüntüleri</b></summary>
<br>

| Eşyalar                                                                                   | Filtre                                                                                                          |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| <img alt="Eşya listesi" src="docs/screenshots/sprint-2/01-esyalar-tam-sayfa.png" />       | <img alt="Elektronik ve bekleyen filtresi" src="docs/screenshots/sprint-2/02-filtre-elektronik-bekleyen.png" /> |
| **Şu an nerede / Bu benim**                                                               | **Buldum formu**                                                                                                |
| <img alt="Eşya detayı" src="docs/screenshots/sprint-3/02-su-an-nerede-ve-bu-benim.png" /> | <img alt="Buldum formu" src="docs/screenshots/sprint-3/04-buldum.png" />                                        |
| **Teslim noktaları**                                                                      | **Raporlar**                                                                                                    |
| <img alt="Teslim noktaları" src="docs/screenshots/sprint-3/01-teslim-noktalari.png" />    | <img alt="Raporlar ekranı" src="docs/screenshots/sprint-4/01-raporlar.png" />                                   |

</details>

## Özellikler

- **Eşya arama:** bulunan ve kayıp eşyalar kategori, konum ve duruma göre filtrelenir; her
  eşyanın "şu an nerede" bilgisi ve teslim noktası görünür
- **Kayıp bildir / Buldum:** iki ayrı form; bildirim görevli onayından sonra listeye eklenir
- **"Bu benim" talebi:** sahibi eşyayı yalnızca kendisinin bilebileceği bir ayırt edici özellikle
  ister; görevli bunu gizli kayıtla karşılaştırır
- **Mahremiyet:** bulan ile kaybeden birbirinin iletişim bilgisini görmez; bu bilgiler yalnızca
  görevli panelinde açılır
- **Görevli paneli:** bekleyen bildirimleri ve talepleri onayla / reddet, eşyayı tek adımda
  teslim et
- **Raporlar:** konum yoğunluğu, kategori bazında teslim oranı ve ortalama teslim süresi
- **Davetle giriş:** görevli hesapları yalnızca davetle açılır, siteden kendi kendine kayıt yok
- **Masaüstü ve mobil:** responsive düzen, Türkçe arayüz

## Veritabanı

Projenin merkezi PostgreSQL şemasıdır. Kurallar arayüzde değil veritabanında zorunlu tutulur;
arayüz atlansa bile tutarsız veri yazılamaz.

<img width="1200" alt="ER diyagramı" src="docs/database/er-diagram.png" />

| Katman           | İçerik                                                                                                                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tablolar (8)** | `kategori`, `yer`, `teslim_noktasi`, `esya`, `teslim`, `gorevli`, `bildirim`, `sahiplik_talebi`                                                                                         |
| **View'lar (8)** | `v_esya_detay`, `v_kategori_ozet`, `v_teslim_detay`, `v_teslim_noktasi_ozet`, `v_bildirim_detay`, `v_talep_detay`, `v_rapor_konum`, `v_rapor_kategori`; hepsi `security_invoker = true` |
| **Kısıtlar**     | PK/FK, UNIQUE, CHECK (tür, durum, tür–durum uyumu, durum–teslim noktası uyumu, metin uzunlukları), tutarlılık tetikleyicisi `esya_teslim_tutarlilik`                                    |
| **Fonksiyonlar** | `bildirim_gonder`, `talep_gonder`, `bildirim_onayla`, `teslim_et`, `is_gorevli`, `eposta_gecerli`, `bugun_tr` (tarih kontrolü Europe/Istanbul'a göre)                                   |
| **Güvenlik**     | Tüm tablolarda RLS; anonim kullanıcı yalnızca okur, bildirim ve talebi fonksiyonlar üzerinden gönderir; onaylama, teslim ve tablolara yazma yalnızca görevliye açık                     |
| **Sorgular**     | Q01–Q08: INNER/LEFT JOIN, GROUP BY + HAVING, CASE, alt sorgu, CTE, teslim oranı ve ortalama teslim süresi                                                                               |

Migration'lar `supabase/migrations/` altında sırayla (001–009) çalışır; iki kez çalıştırılsalar
bile hata vermez ve veri silmezler. Her sprintin doğrulama betiği `supabase/tests/` altındadır.
Çalıştırma sırası, veri sözlüğü ve sorgu açıklamaları: [`docs/database/`](docs/database/README.md).

## Teknoloji yığını

| Parça             | Seçim                                                                               |
| ----------------- | ----------------------------------------------------------------------------------- |
| Arayüz            | HTML, CSS, Vanilla JavaScript (ES Modules); framework yok                           |
| Derleme           | Vite 8                                                                              |
| Veritabanı        | PostgreSQL (Supabase, Frankfurt)                                                    |
| Veri erişimi      | `@supabase/supabase-js` v2; View'lar ve RPC fonksiyonları üzerinden                 |
| Kimlik            | Supabase Auth, davetle açılan görevli hesapları                                     |
| Testler           | Vitest (unit + mock), PGlite ile gerçek SQL testleri, Playwright (masaüstü + mobil) |
| Kod kalitesi      | ESLint, Prettier                                                                    |
| Yayın             | Vercel; `main` dalına her push otomatik yayınlanır                                  |
| Yazı tipi ve ikon | Bricolage Grotesque, IBM Plex Sans/Mono (OFL, yerel); Phosphor Icons (MIT)          |

React, Vue, Tailwind, ORM ya da ayrı bir backend sunucusu kullanılmadı.

## Mimari

```
Tarayıcı (Vanilla JS)
  └─ src/pages/          ekranlar: Eşyalar, Kayıp bildir, Buldum, Teslim Noktaları, Raporlar, Panel …
      └─ src/services/   tablo / View başına bir servis modülü
          └─ supabase-js (publishable key)
              └─ PostgreSQL: RLS → View'lar (security_invoker) → tablolar
                             RPC fonksiyonları → CHECK + tetikleyici
```

- Veritabanından gelen metin hiçbir zaman `innerHTML`'e yazılmaz; DOM `src/utils/dom.js` ile
  güvenli biçimde kurulur.
- Tarayıcıda yalnızca **publishable** anahtar bulunur. Uygulama `sb_secret_…` ya da
  `service_role` anahtarıyla açılmayı reddeder.

Ayrıntı: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · kararlar:
[`docs/DECISIONS.md`](docs/DECISIONS.md)

## Kurulum

Node.js 22.12 ya da üstü ve bir Supabase projesi gerekir. Sıfırdan adım adım rehber:
[`docs/SETUP.md`](docs/SETUP.md).

```bash
git clone https://github.com/caglarsapmaz/buluntu.git
cd buluntu
npm ci
cp .env.example .env.local
npm run dev
```

Uygulama http://localhost:5190 adresinde açılır. Veritabanını kurmak için `supabase/` altındaki
dosyaları [`docs/database/README.md`](docs/database/README.md) içindeki sırayla Supabase SQL
Editor'da çalıştır.

### Ortam değişkenleri

| Değişken                        | Nereden                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Supabase → Connect / Project Settings → Data API            |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (`sb_publishable_…`) |

Publishable key tarayıcıda görünür; veriyi koruyan şey PostgreSQL yetkileri ve RLS'tir.
`.env.local` Git'e girmez.

## Komutlar

| Komut                                                      | Ne yapar                                         |
| ---------------------------------------------------------- | ------------------------------------------------ |
| `npm run dev`                                              | Geliştirme sunucusu (port 5190)                  |
| `npm run build` · `npm run preview`                        | Üretim paketi ve önizleme                        |
| `npm test`                                                 | Unit, mock entegrasyon ve PGlite SQL testleri    |
| `npm run test:e2e`                                         | Playwright, masaüstü + mobil (mock API)          |
| `npm run test:live`                                        | Gerçek Supabase'e karşı entegrasyon testleri     |
| `E2E_BASE_URL=https://buluntu.vercel.app npm run test:e2e` | Uçtan uca testleri canlı adrese karşı çalıştırır |
| `npm run check`                                            | Lint + format + test + build, hepsi bir arada    |
| `npm run db:fixtures`                                      | SQL değişince test fixture'larını yeniden üretir |

## Testler

Son çalıştırmanın sonuçları (8 Aralık 2026):

| Takım                          | Sonuç                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| `npm test` (unit + mock + SQL) | 107/107 geçti                                                                                 |
| `npm run test:e2e` (mock)      | 52/52 geçti                                                                                   |
| `npm run test:live` (Supabase) | 12/12 geçti                                                                                   |
| Canlı adreste uçtan uca        | 38 geçti, 14 atlandı (form gönderen testler canlı veriyi değiştirmesin diye yalnızca mock'ta) |
| Supabase doğrulama betikleri   | Sprint 1: 15/15 · Sprint 2: 7/7 · Sprint 3: 18/18 · Sprint 4: 7/7                             |

Tüm kayıt: [`docs/handover/TEST_RESULTS.md`](docs/handover/TEST_RESULTS.md).

## Sprintler

| Sprint          | Hedef                                         | Durum             |
| --------------- | --------------------------------------------- | ----------------- |
| 1 · Temel       | Tablolar, örnek veri, Supabase bağlantısı     | ✅ Bitti          |
| 2 · Görmek      | JOIN sorguları, View'lar, listeleme ekranları | ✅ Bitti          |
| 3 · Değiştirmek | CHECK, Auth, bildirim/talep, görevli paneli   | ✅ Bitti          |
| 4 · Parlatmak   | Rapor ekranı, Q06–Q08, yayın                  | ✅ Bitti, yayında |

Proje Jira'da Scrum ile yönetildi. Her sprintin ayrıntılı raporu (amaç, yapılanlar, karşılaşılan
sorunlar, testler, Jira kartları) [`docs/reports/`](docs/reports/) altında.

## Proje yapısı

```
buluntu/
├── src/
│   ├── pages/          # Ekranlar (hash router: #/, #/kayip, #/buldum, #/raporlar, #/panel …)
│   ├── services/       # Supabase erişimi, tablo / View başına bir modül
│   ├── components/     # İkonlar, durum rozetleri, boş / hata durumları
│   ├── utils/          # Güvenli DOM, filtre, biçimlendirme
│   └── styles/         # Tasarım token'ları, düzen, bileşenler
├── supabase/
│   ├── migrations/     # 001–009, sırayla çalışır
│   ├── queries/        # Q01–Q08
│   ├── tests/          # Sprint doğrulama betikleri
│   └── seed*.sql       # Kurgusal örnek veri (tekrar çalıştırılabilir)
├── tests/              # unit · integration (mock + live) · sql (PGlite) · e2e (Playwright)
├── scripts/            # Fixture üretimi, sorgu çıktıları, paylaşım görseli
└── docs/               # Mimari, kararlar, veritabanı, Jira, sprint raporları, teslim belgeleri
```

## Belgeler

- [Mimari](docs/ARCHITECTURE.md) · [Kararlar](docs/DECISIONS.md) · [Gereksinimler](docs/REQUIREMENTS.md)
- [Veritabanı ve sorgular](docs/database/README.md) · [SQL çalışma rehberi](docs/handover/SQL_STUDY_GUIDE.md)
- [Sprint raporları](docs/reports/) · [Jira kurulumu ve backlog](docs/jira/)
- [Demo rehberi](docs/handover/DEMO_GUIDE.md) · [Bilinen sorunlar](docs/handover/KNOWN_ISSUES.md)

---

<p align="center"><sub><b>Çağlar Sapmaz</b> tarafından geliştirildi · İzmir Tınaztepe Üniversitesi · Veri Tabanı 2 · 2026–2027 Güz<br>
<a href="https://github.com/caglarsapmaz">GitHub</a> · <a href="https://linkedin.com/in/caglarsapmaz">LinkedIn</a></sub></p>
