# 5 dakikalık demo senaryosu (taslak — Sprint 4'te güncellenecek)

| Süre      | Ne gösterilir                                      | Söylenecek                                                                                          |
| --------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 0:00–0:30 | Ana sayfa                                          | "Buluntu, kampüste kaybolan/bulunan eşyaların kaydı. Veriler Supabase'deki PostgreSQL'den geliyor." |
| 0:30–1:15 | İstatistik şeridi + liste                          | "Bu dört sayı `v_kategori_ozet` View'ından; liste `v_esya_detay`'dan. View 4 tabloyu JOIN'liyor."   |
| 1:15–2:00 | Arama "ŞEMSİYE", Konum + Durum filtresi, temizle   | "Türkçe büyük/küçük harf doğru eşleşiyor; filtreler birlikte çalışıyor."                            |
| 2:00–2:30 | Detay penceresi (teslim edilmiş ve edilmemiş eşya) | "Teslim tarihi LEFT JOIN'den geliyor; teslim edilmemişte NULL."                                     |
| 2:30–3:00 | Teslim Kayıtları                                   | "Sadece gerçek teslimler: `v_teslim_detay`, INNER JOIN."                                            |
| 3:00–4:00 | Supabase SQL Editor: `sprint1_checks.sql` + Q03    | "15 kontrol GEÇTİ. GROUP BY + HAVING ile 4+ kaydı olan kategoriler."                                |
| 4:00–4:45 | RLS                                                | "Publishable key herkese açık; anon yazma denemesi `42501` ile reddediliyor (test:live)."           |
| 4:45–5:00 | Jira panosu                                        | "Süreç Jira'da; Sprint 3'te ekleme/güncelleme ve giriş geliyor."                                    |

Olası sorular → `SQL_STUDY_GUIDE.md`.
