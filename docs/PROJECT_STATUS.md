# Proje durumu

_Son güncelleme: 2 Aralık 2026, 02:45_

## Özet

Sprint 1 ve 2'nin kodu, SQL'i, testleri ve dokümanları hazır. **Supabase'de canlı doğrulandı**
(2 Aralık 2026). Jira ve daily kurulmadığı için sprintler süreç açısından henüz "bitti" değil.

## Tamamlanan

- **Sprint 3 teknik kapsamı:** görevli yazma politikaları, Kayıp bildir / Buldum / "Bu benim", görevli paneli
  (onay, talep, teslim, ekle/düzenle/kaldır), `teslim_et` tek transaction, tutarlılık tetikleyicisi; Supabase'de
  18/18; canlı uçtan uca deneme bir saat dilimi hatası buldu ve 008 ile düzeltildi

- **Sade kurumsal arayüz** (D22) ve **görevli rolü** (006: `gorevli`, `is_gorevli()`; Supabase'de 11/11);
  genel kayıt kapalı, görevli daveti gönderildi (canlı giriş, davet kabul edilince doğrulanacak)

- **Sprint 3 (kısmi):** 004 CHECK kuralları, 005 `teslim_noktasi` + `v_teslim_noktasi_ozet`, Supabase'de
  sprint3_checks 9/9; yeni uygulama düzeni (sol menü, kartlar, sağ sütun, mobil alt sekme), Teslim
  Noktaları sayfası, detayda "Şu an nerede?" kartı · `test:live` 8/8 · E2E mock 40/40, canlı 38 + 2 atlandı

- Proje iskeleti: Vite 8.4, supabase-js 2.120, Vitest 5.1, Playwright 1.65, ESLint 10, Prettier 3.10
- SQL: 001 şema, 002 RLS, 003 View'lar, seed (46 satır), doğrulama SQL'leri, Q01–Q05
- Uygulama: eşya listesi, arama/filtre/sıralama, detay penceresi, istatistikler, teslim kayıtları,
  hakkında, yükleniyor/boş/hata durumları, responsive
- **Supabase projesi `buluntu`** (Frankfurt `eu-central-1`, Free plan): 001 → 002 → seed →
  sprint1_checks **15/15** → 003 → sprint2_checks **7/7** → Q01–Q05 (çıktılar yerelle aynı)
- `.env.local` (URL + publishable key; Git dışında)
- Testler: `test:live` **6/6** · canlı E2E **30 geçti, 2 bilerek atlandı** · unit+mock+SQL 65/65 ·
  lint ✅ · build ✅
- ER diyagramı, veri sözlüğü, sorgu belgeleri (`query-results-local.md`,
  `query-results-supabase.md`), SQL çalışma rehberi, Jira rehberi, backlog, sprint planı, daily
  rehberi, Sprint 1–2 raporları (Supabase kısmı işlendi)

## Devam eden

- **Sprint 3** (erken başladı, plan değişmedi — D18): teslim noktaları ve CHECK kuralları bitti;
  sırada görevli girişi, yazma politikaları, Buldum / Kayıp bildir / Bu benim akışı

## Bekleyen

| İş                                                                         | Durum                                                            |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Gerçek veriyle ekran görüntüleri                                           | Claude (Playwright) — sıradaki                                   |
| Jira sitesi, issue'lar, sprintler                                          | 👤                                                               |
| Daily formu                                                                | 👤                                                               |
| Raporlardaki kalan `[BEKLİYOR]` alanları (Jira kodları, ekran görüntüleri) | Jira + ekran görüntüsü sonrası                                   |
| " 2" ekli takip edilmeyen kopya dosyalar                                   | Kalacak (kullanıcı kararı, 2 Ara); dokunulmaz                    |
| `npm run check` tam yeşil                                                  | " 2" kopyalar ve `NEXT_SESSION_PROMPT.md` format uyarısı veriyor |
| GitHub repo + push                                                         | Kullanıcı onayı bekliyor                                         |
| Sprint 1 / 2 tag'leri                                                      | Kullanıcı onayıyla                                               |

## Gerçek test sonuçları

`docs/handover/TEST_RESULTS.md`

## Engeller

1. ~~Hocanın e-postası bilinmiyor~~ → 2 Aralık 2026'da Jira'ya davet edildi (Member).
2. Tek kişilik ekip için hoca onayı yok.

## Sıradaki adım

Gerçek veriyle ekran görüntüleri (`docs/screenshots/sprint-1`, `sprint-2`) → kopya dosyalar
hakkında kullanıcı kararı → Jira kurulumu (👤).
