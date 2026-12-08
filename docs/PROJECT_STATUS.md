# Proje durumu

_Son güncelleme: 8 Aralık 2026_

## Özet

**Proje yayında: https://buluntu.vercel.app.** Sprint 1–4'ün tüm teknik işleri bitti, Supabase'de
ve yayındaki adreste doğrulandı, Jira'da kayıtlı. Kalan: demo provası ve hoca incelemesinden sonra
sprintlerin kapatılması.

## Tamamlanan

- **Sprint 1 (2 Ara, telafi):** 4 tablo, PK/FK, 46 satır seed, RLS salt okuma; sprint1_checks 15/15
- **Sprint 2 (2 Ara, telafi):** Q01–Q05, 3 View (`security_invoker`), listeleme ekranları; sprint2_checks 7/7
- **Sprint 3 (kod 2 Ara, Jira 8 Ara):** 004–008 (CHECK, teslim noktaları, görevli + Auth, yazma
  politikaları, başvurular, `teslim_et`, tetikleyici, tarih düzeltmesi); görevli paneli; sprint3_checks 18/18
- **Sprint 4 (8 Ara):** 009 rapor View'ları, Q06–Q08, Raporlar ekranı, ER 8 tablo; sprint4_checks 7/7
- **Yayın (8 Ara):** GitHub `caglarsapmaz/buluntu` (private), Vercel `buluntu.vercel.app` (`main`'den
  otomatik), Supabase Auth Site URL canlı adres, og:image paylaşım görseli
- **Testler (8 Ara):** `npm test` 107/107 · `test:live` 12/12 · E2E mock 52/52 · canlı E2E 38 + 14 ·
  yayındaki adrese E2E 38 + 14
- **Belgeler:** Sprint 1–4 raporları, ekran görüntüleri, veri sözlüğü, sorgu belgeleri, demo senaryosu
- **Jira:** Tüm story'ler Tamam (BLT-58/59 dahil). İnceleme'de: BLT-33, 34, 35, 60, 61, 62.
  Sprint 1 kapalı; Sprint 2, 3, 4 aktif (paralel, D31).

## Bekleyen

| İş                                              | Durum                                       |
| ----------------------------------------------- | ------------------------------------------- |
| Demo provası (5 dk)                             | 👤 `docs/handover/DEMO_GUIDE.md`            |
| Görevli girişini canlı adreste deneme           | Yeni davet gerekir (Site URL değişti)       |
| Sprintleri kapatma (2, 3, 4)                    | Hoca rapor kartlarını Done'a aldıktan sonra |
| Repo herkese açık mı olacak / hoca eklenecek mi | 👤 karar (D33)                              |
| Sprint tag'leri                                 | 👤 onay                                     |
| " 2" ekli kopya dosyalar                        | Kalacak (D16); dokunulmaz                   |

## Gerçek test sonuçları

`docs/handover/TEST_RESULTS.md`

## Engeller

1. Tek kişilik ekip için hoca onayı yok (raporlarda yazılı).

## Sıradaki adım

Demo provası; hoca incelemesinden sonra Jira'da sprintleri kapatma.
