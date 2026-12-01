# Görev kuyruğu

Öncelik sırasıyla. 👤 = kullanıcı işlemi.

1. Sprint 3 (kullanıcı isteğiyle erken başlıyor, Jira'ya gerçek tarihle): REF-T24 CHECK migration →
   REF-T22 Auth + `gorevli` tablosu (👤 görevli e-postası gerekli) → REF-T23 yazma politikaları →
   REF-T27 `teslim_et` RPC → REF-T25/T26 formlar → REF-T28 güvenlik testleri
2. Yayına hazırlık: Vercel (👤 hesap + onay), Supabase Auth adres ayarları
3. Gerçek veriyle ekran görüntüleri → `docs/screenshots/sprint-1`, `sprint-2` (Playwright, canlı)
4. " 2" ekli kopya dosyalar **kalacak** (kullanıcı kararı, 2 Aralık 2026). Dokunulmaz, commit edilmez;
   `npm run check` bu yüzden format adımında uyarı verir
5. 👤 Jira: site, issue'lar (CSV), Sprint 1–2 gerçek tarihle, `issue-mapping.md`
6. Raporlardaki kalan `[BEKLİYOR]` alanları (Jira kodları, ekran görüntüleri)
7. Tag: `v0.1.0-sprint1`, `v0.2.0-sprint2` (canlı doğrulama yapıldı; kullanıcı onayıyla)
8. 👤 onayıyla GitHub repo + push
9. Sprint 3 başlangıcı: REF-T24 CHECK migration → REF-T22 Auth (`gorevli` tablosu) → REF-T27 `teslim_et` RPC

Bitti (2 Aralık 2026): Supabase projesi + 001/002/seed/003 + doğrulama SQL'leri + Q01–Q05 ·
`.env.local` · `test:live` 6/6 · canlı E2E · `query-results-supabase.md`.
