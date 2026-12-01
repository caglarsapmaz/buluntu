# Mimari

## Genel akış (PDF s.17)

```
Tarayıcı (Vite paketi)          Supabase                         PostgreSQL
┌──────────────────────┐  HTTPS  ┌─────────────────────┐  SQL  ┌──────────────────────────┐
│ pages → services ────┼────────▶│ Data API (PostgREST)│──────▶│ tablolar · View'lar · RLS │
│ supabase-js + pub key│ ◀────── │ rol: anon           │ ◀──── │ security_invoker = true   │
└──────────────────────┘  JSON   └─────────────────────┘       └──────────────────────────┘
```

Sunucu kodu yok. Uygulama statik dosyalardır; güvenlik kararları veritabanındadır.

## Katmanlar

| Katman       | Klasör                      | Sorumluluk                                          | Kural                                   |
| ------------ | --------------------------- | --------------------------------------------------- | --------------------------------------- |
| Yapılandırma | `src/config/env.js`         | `.env` okuma ve doğrulama                           | Secret/service_role anahtarını reddeder |
| İstemci      | `src/lib/supabase.js`       | Tek Supabase istemcisi, `{data, error}` → exception | Başka yerde `createClient` yok          |
| Servisler    | `src/services/*.service.js` | Tablo/View başına okuma fonksiyonları               | UI kodu içermez                         |
| Yardımcılar  | `src/utils/`                | Biçimlendirme, filtre, hata mesajı, güvenli DOM     | Saf fonksiyonlar, unit test'li          |
| Bileşenler   | `src/components/`           | Rozet, durum ekranları, detay penceresi, ikon       | Veri çekmez                             |
| Sayfalar     | `src/pages/`                | Servisleri çağırır, bileşenleri yerleştirir         | Sorgu yazmaz                            |
| Yönlendirme  | `src/app.js`                | Hash router, üst/alt bant                           |                                         |

Veri akışı tek yönlü: sayfa → servis → supabase-js → View. Filtreleme istemci tarafında yapılır
(24 kayıt için ek sorgu gereksiz; KISS). Kayıt sayısı büyürse filtreler servis katmanında
`.eq()/.ilike()` ile sunucuya taşınır; sayfa kodu değişmez.

## Güvenlik

- Tüm metinler `textContent` ile yazılır (`src/utils/dom.js`); veritabanı verisi `innerHTML`'e
  gitmez. İkon SVG'leri paketle gelen sabit dosyalardır.
- Tarayıcıda yalnızca publishable key. Yetki: `revoke` + `grant select` + RLS.
- View'lar `security_invoker = true`.

## Sprint 3–4 için genişleme noktaları

- **Yazma:** `services/esya.service.js` içine `createEsya / updateEsya / deleteEsya`; teslim için
  `rpc('teslim_et')` (tek transaction). Sayfalar mevcut `h()` + `states` ile form ekler.
- **Auth:** `lib/supabase.js` istemcisi oturumu zaten destekler; `src/lib/auth.js` + router'da
  korumalı rota eklenir.
- **Rapor:** `pages/rapor.js` + `services/rapor.service.js` → yeni rapor View'ları.

## Dosya yapısı

```
buluntu/
├── index.html · vite.config.js · vitest.config.js · playwright.config.js · eslint.config.js
├── src/        config/ lib/ services/ utils/ components/ pages/ styles/ app.js main.js
├── supabase/   migrations/ (001–003) · seed.sql · queries/ (Q01–Q05) · tests/ (doğrulama SQL)
├── tests/      unit/ · integration/{mock,live}/ · sql/ (PGlite) · e2e/ · fixtures/ · helpers/
├── scripts/    build-fixtures.js · dump-query-results.js · er-diagram.py · svg-to-png.js
└── docs/       REQUIREMENTS · SETUP · ARCHITECTURE · database/ jira/ reports/ daily/ handover/ …
```

Önerilen yapıdan sapmalar `docs/DECISIONS.md`'de.
