# Buluntu — Claude çalışma notları

Kampüs kayıp eşya yönetim sistemi. Veri Tabanı 2 dönem projesi (İzmir Tınaztepe Üni.), geliştirici
Çağlar Sapmaz, tek kişilik ekip. Kullanıcıyla **Türkçe** konuş.

## Oturum başında (kurtarma protokolü)

1. Bu dosya → 2. `docs/PROJECT_STATUS.md` → 3. `docs/SESSION_STATE.md` → 4. `docs/TASK_QUEUE.md`
   → 5. `docs/DECISIONS.md` → 6. `git status` + `git log --oneline -10` → 7. yarım işin gerçek
   durumunu doğrula → 8. kuyruktaki en öncelikli açık işten devam et.

Master promptu tekrar isteme; cevaplanmış soruları tekrar sorma. Anlamlı her adımdan sonra
PROJECT_STATUS / SESSION_STATE / TASK_QUEUE güncelle.

## Yığın

HTML + CSS + Vanilla JS (ES Modules) · Vite · Supabase (PostgreSQL) · supabase-js v2 ·
Vitest (+ PGlite SQL testleri) · Playwright (sistem Chrome) · ESLint · Prettier.
React/Vue/Tailwind/ORM/backend sunucusu **yok**.

## Akademik zorunluluklar

Tam liste ve durum: `docs/REQUIREMENTS.md`. Sprint planı: `docs/jira/sprint-plan.md`.
Mevcut sprint: **4** (8 Aralık 2026'da açıldı). Sprint 1–3 bitti; kalan: canlı yayın (BLT-58, onayla).

## Kurallar

- Uydurma yok: sahte commit tarihi, sahte daily, sahte Jira geçmişi, çalışmamış testi geçti
  gösterme, hocanın vermediği onay/geri bildirim yok. Çalışmayan buton/sahte sayfa yok.
- Güvenlik: tarayıcıda yalnızca publishable key; secret/service_role asla. `.env.local` Git'e
  girmez. View'lar `security_invoker = true`. DB verisi `innerHTML`'e gitmez (`src/utils/dom.js`).
- SQL: PostgreSQL sözdizimi, snake_case, Türkçe karaktersiz isimler. Kullanıcı onayı olmadan
  veri silen/şema düşüren komut yok. Seed tekrar çalıştırılabilir kalmalı.
- Git: Conventional Commits; Co-Authored-By/Claude atfı **ekleme**; geçmişi yeniden yazma yok;
  push ve deploy kullanıcı onayıyla.
- Hesap açma, davet, push, deploy, global kurulum → önce onay.

## Komutlar

`npm run dev` (5190) · `npm run check` (lint+format+test+build) · `npm test` · `npm run test:e2e`
· `npm run test:live` (Supabase) · `npm run db:fixtures` (SQL değişince çalıştır) · `npm run db:results`

## Önemli yollar

`supabase/migrations/` (sıra: docs/database/README.md) · `src/services/` · `src/pages/` ·
`tests/sql/` · `docs/handover/MANUAL_STEPS.md`
