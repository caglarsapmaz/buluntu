# Görev kuyruğu

Öncelik sırasıyla. 👤 = kullanıcı işlemi. Sprint planı değişmiyor; yeni akış Sprint 3 story'leri içinde
(D18). Her şey Jira'ya gerçek tarihle girer.

1. REF-T22 görevli: `gorevli` tablosu + `is_gorevli()` + Supabase Auth giriş ekranı
   (👤 görevli olacak e-posta adresi; hesabı kullanıcı onayıyla davet ederek açıyorum, şifreyi kullanıcı belirler)
2. REF-T23 yazma politikaları (`to authenticated using (is_gorevli())`); `sprint1_checks` #10
   Sprint 1'e daraltılacak
3. Başvurular: `bildirim` (Buldum / Kayıp bildir, onay bekler) + `sahiplik_talebi` (Bu benim) tabloları,
   anon için yalnızca doğrulamalı RPC'ler; iletişim bilgisini yalnızca görevli görür
4. Formlar: Buldum, Kayıp bildir (+ olası eşleşmeler sorgusu), Bu benim (talep numarası + nokta bilgisi)
5. Görevli paneli: bekleyen başvuruları onayla/reddet, eşya düzenle/sil (REF-T26), `teslim_et` RPC (REF-T27)
6. REF-T28 güvenlik testleri (anon / görevli / başka kullanıcı) — PGlite + canlı
7. Yayına hazırlık: Vercel (👤 hesap + onay), Supabase Auth adres ayarları
8. Gerçek veriyle ekran görüntüleri → `docs/screenshots/`
9. 👤 Jira: site, issue'lar (CSV), sprintler gerçek tarihle, `issue-mapping.md`; daily formu
10. Raporlardaki kalan `[BEKLİYOR]` alanları; tag'ler ve GitHub push (👤 onayıyla)

Notlar: " 2" ekli kopya dosyalar kalacak, commit edilmez (D16).

Bitti (2 Aralık 2026): Supabase + 001–005 + seed'ler + doğrulamalar · yeni arayüz (D17, D19) ·
teslim noktaları (REF-T24 CHECK dahil) · `test:live` 8/8 · E2E mock 40/40, canlı 38 + 2 atlandı.
