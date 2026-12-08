# Proje durumu

_Son güncelleme: 8 Aralık 2026_

## Özet

Sprint 1–3 bitti, Supabase'de doğrulandı ve Jira'da kayıtlı. Sprint 4'ün teknik kapsamı (rapor
View'ları, Q06–Q08, Raporlar ekranı, ER/veri sözlüğü, ekran görüntüleri) bitti. **Kalan tek iş:
canlı yayın (BLT-58 / BLT-59)** — Vercel hesabı ve GitHub push kullanıcı onayı bekliyor.

## Tamamlanan

- **Sprint 1 (2 Ara, telafi):** 4 tablo, PK/FK, 46 satır seed, RLS salt okuma, Supabase `buluntu`
  (Frankfurt); sprint1_checks 15/15
- **Sprint 2 (2 Ara, telafi):** Q01–Q05, 3 View (`security_invoker`), listeleme / filtre / detay /
  teslim ekranları; sprint2_checks 7/7
- **Sprint 3 (kod 2 Ara, Jira 8 Ara):** 004 CHECK, 005 teslim noktaları, 006 görevli + Auth, 007 yazma
  politikaları / başvurular / `teslim_et` / tetikleyici, 008 tarih düzeltmesi; görevli paneli;
  sprint3_checks 18/18
- **Sprint 4 (8 Ara):** 009 `v_rapor_konum` (CTE), `v_rapor_kategori`; Q06–Q08; Raporlar ekranı;
  ER diyagramı 8 tablo; sprint4_checks 7/7
- **Testler (8 Ara):** `npm test` 107/107 · `test:live` 12/12 · E2E mock 52/52 · canlı E2E 38 + 14 atlandı
- **Belgeler:** Sprint 1–4 raporları (ayrıntılı; Sprint 1'de sitenin amacı), ekran görüntüleri
  (`docs/screenshots/sprint-1…4`), veri sözlüğü, sorgu belgeleri
- **Jira (`buluntu.atlassian.net`, BLT):** Sprint 1 kapalı; Sprint 2, 3, 4 aktif (paralel, D31).
  İnceleme'de: BLT-33, 34, 35 (Sprint 1–2 raporları, 2 Ara daily), BLT-60, 61 (Sprint 3–4 raporları),
  BLT-62 (8 Ara daily). Hoca Member olarak ekli.

## Bekleyen

| İş                                                       | Durum                                          |
| -------------------------------------------------------- | ---------------------------------------------- |
| Canlı yayın: Vercel + Supabase Site URL (BLT-58, BLT-59) | 👤 hesap açma ve onay                          |
| GitHub repo + push, sprint tag'leri                      | 👤 onay                                        |
| Sprintleri kapatma (2, 3, 4)                             | Hoca rapor kartlarını Done'a aldıktan sonra    |
| Demo provası (5 dk)                                      | Yayından sonra (`docs/handover/DEMO_GUIDE.md`) |
| " 2" ekli kopya dosyalar                                 | Kalacak (D16); dokunulmaz                      |

## Gerçek test sonuçları

`docs/handover/TEST_RESULTS.md`

## Engeller

1. Tek kişilik ekip için hoca onayı yok (raporlarda yazılı).
2. Yayın için kullanıcı onayı.

## Sıradaki adım

Kullanıcı onay verirse: GitHub'a push → Vercel'de proje → Supabase Auth Site URL → canlı adreste
testler → BLT-58/59 Tamam → demo provası.
