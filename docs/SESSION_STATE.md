# Oturum durumu

_Son oturum: 8 Aralık 2026_

- **Sprint / aşama:** Sprint 4 bitti; proje yayında (https://buluntu.vercel.app)
- **Son tamamlanan:** GitHub push (private), Vercel yayını, Supabase Auth Site URL, og:image, yayındaki
  adrese E2E 38 + 14, Jira BLT-58/59/37 Tamam
- **Üzerinde çalışılan:** Yok
- **Yarım kalan:** Yok
- **Son başarılı testler:** `npm test` 107/107, `test:live` 12/12, E2E mock 52/52, yayındaki adres 38 + 14 atlandı
- **Çözülmemiş hata:** `npm run check` → `format:check` yalnızca takip edilmeyen " 2" kopyalar ve
  `NEXT_SESSION_PROMPT.md` yüzünden uyarı veriyor (D16)
- **Onay bekleyen:** Sprint tag'leri; repoyu herkese açma / hocayı ekleme
- **Kullanıcıdan beklenen:** Görevli şifresini değiştirmek; veritabanı şifresini parola yöneticisine
  kaydetmek; demo provası
- **Not:** `main`'e push = otomatik yayın. Dev sunucusu açıkken Playwright çalışmaz (Vite 8
  command-lock). Yayındaki adrese test: `E2E_LIVE=1 E2E_BASE_URL=https://buluntu.vercel.app npx playwright test`
- **Sonraki görev:** TASK_QUEUE.md #1
