# Görev kuyruğu

Öncelik sırasıyla. 👤 = kullanıcı işlemi.

1. 👤 Supabase projesi → SQL Editor'da 001, 002, seed, sprint1_checks, 003, sprint2_checks, Q01–Q05
2. 👤 `.env.local` (veya değerleri Claude'a ver)
3. `npm run test:live` → 6/6 · `E2E_LIVE=1 npm run test:e2e`
4. Gerçek veriyle ekran görüntüleri → `docs/screenshots/sprint-1`, `sprint-2` (Playwright)
5. `docs/database/query-results-supabase.md` — kullanıcının SQL Editor çıktılarıyla
6. 👤 Jira: site, issue'lar (CSV), Sprint 1–2 gerçek tarihle, `issue-mapping.md`
7. Raporlardaki `[BEKLİYOR]` alanları → REQUIREMENTS/PROJECT_STATUS güncelle
8. Tag: `v0.1.0-sprint1`, `v0.2.0-sprint2` (yalnızca canlı doğrulamadan sonra)
9. 👤 onayıyla GitHub repo + push
10. Sprint 3 başlangıcı: REF-T24 CHECK migration → REF-T22 Auth (`gorevli` tablosu) → REF-T27 `teslim_et` RPC
