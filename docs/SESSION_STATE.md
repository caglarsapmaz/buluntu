# Oturum durumu

_Son oturum: 2 Aralık 2026, 00:45–01:55_

- **Sprint / aşama:** Sprint 3 başladı (kullanıcı isteğiyle erken; sprint planı değişmedi, D18)
- **Son tamamlanan:** 004 CHECK + 005 teslim noktaları + `seed_sprint3` (yerel ve Supabase'de),
  uygulama düzeni (sol menü, kartlar, sağ sütun, mobil alt sekme), Teslim Noktaları sayfası,
  detayda "Şu an nerede?" kartı
- **Üzerinde çalışılan:** Yok (kullanıcıdan görevli e-postası bekleniyor)
- **Yarım kalan:** Yok
- **Son başarılı testler:** `npm test` 78/78, `test:live` 8/8, E2E mock 40/40, canlı 38 + 2 atlandı (01:50)
- **Çözülmemiş hata:** `npm run check` → `format:check` yalnızca takip edilmeyen " 2" kopyalar ve
  `NEXT_SESSION_PROMPT.md` yüzünden uyarı veriyor (D16)
- **Onay bekleyen:** Görevli hesabı daveti; GitHub repo + push; Vercel
- **Kullanıcıdan beklenen:** Görevli e-postası; veritabanı şifresinin parola yöneticisine kaydı;
  hocanın e-postası; Jira sitesi
- **Not:** Supabase organizasyonundaki diğer proje `son-bilet`; dokunulmadı. Dev sunucusu
  (`npm run dev`) açıkken Playwright çalışmaz (Vite 8 command-lock) — testten önce kapat.
- **Sonraki görev:** TASK_QUEUE.md #1
