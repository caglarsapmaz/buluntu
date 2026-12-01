# Bilinen sorunlar ve eksikler

| #   | Konu                                               | Etki                                                                         | Plan                                                                  |
| --- | -------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| K1  | Supabase projesi yok → canlı doğrulama yapılmadı   | Sprint 1–2 "bitti" sayılamaz                                                 | Kullanıcı Supabase'i açınca `test:live` + SQL Editor                  |
| K2  | CHECK kısıtları yok                                | Yetkili yazma gelene kadar risk yok (anon yazamıyor)                         | Sprint 3, REF-T24                                                     |
| K3  | Jira ve daily henüz yok                            | Süreç puanı (30) bunlara bağlı                                               | Kullanıcı bugün açmalı                                                |
| K4  | Tek kişilik ekip onaysız                           | Rol dönüşümü PDF'e uymuyor                                                   | Hocaya sorulacak                                                      |
| K5  | Ağ hatasında hata ekranı ~7 sn sonra çıkıyor       | supabase-js 3 kez yeniden deniyor (1+2+4 sn); bu sürede "yükleniyor" görünür | Kabul edildi (geçici kesintilere dayanıklılık)                        |
| K6  | JS paketi 237 KB (gzip 64 KB)                      | Çoğu supabase-js (auth/realtime dahil)                                       | Sprint 4 performans kontrolünde değerlendirilecek                     |
| K7  | Playwright sistem Chrome'una bağlı                 | Chrome yoksa E2E başlamaz                                                    | `PW_CHANNEL= npx playwright install chromium` ile indirilmiş tarayıcı |
| K8  | Supabase Free proje 1 hafta kullanılmazsa duraklar | Demo günü veri gelmeyebilir                                                  | Demo öncesi panelden "Restore"                                        |
