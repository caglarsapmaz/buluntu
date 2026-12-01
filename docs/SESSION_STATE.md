# Oturum durumu

_Son oturum: 2 Aralık 2026, 00:45–02:15_

- **Sprint / aşama:** Sprint 3 başladı (kullanıcı isteğiyle erken; sprint planı değişmedi, D18)
- **Son tamamlanan:** Sade kurumsal arayüz (D22); 006 görevli rolü (yerel + Supabase, 11/11); Auth: Site URL
  `http://localhost:5190`, genel kayıt kapalı; kullanıcının e-postasına görevli daveti, `gorevli` satırı; giriş ve
  şifre belirleme ekranları
- **Üzerinde çalışılan:** Kullanıcı daveti kabul edip şifre belirleyecek (dev sunucusu 5190'da açık olmalı)
- **Yarım kalan:** Yok
- **Son başarılı testler:** `npm test` 87/87, `test:live` 8/8, E2E mock 40/40, canlı 36 + 4 atlandı (02:10)
- **Çözülmemiş hata:** `npm run check` → `format:check` yalnızca takip edilmeyen " 2" kopyalar ve
  `NEXT_SESSION_PROMPT.md` yüzünden uyarı veriyor (D16)
- **Onay bekleyen:** Görevli hesabı daveti; GitHub repo + push; Vercel
- **Kullanıcıdan beklenen:** Davet e-postasındaki bağlantıyla şifre belirleme; veritabanı şifresinin
  parola yöneticisine kaydı; hocanın e-postası; Jira sitesi
- **Not:** Supabase organizasyonundaki diğer proje `son-bilet`; dokunulmadı. Dev sunucusu
  (`npm run dev`) açıkken Playwright çalışmaz (Vite 8 command-lock) — testten önce kapat.
- **Sonraki görev:** TASK_QUEUE.md #2 (yazma politikaları); görevli girişi canlıda doğrulanınca #1 tamam
