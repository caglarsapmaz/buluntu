# 5 dakikalık demo senaryosu

Canlı adres: **https://buluntu.vercel.app** · Görevli girişi için kendi hesabınla önceden giriş yap
(şifreyi demoda yazma). Supabase SQL Editor ve Jira panosu ayrı sekmelerde açık olsun.

| Süre      | Ne gösterilir                                             | Söylenecek                                                                                                |
| --------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 0:00–0:30 | Ana sayfa, "Nasıl çalışır?"                               | "Kampüste kaybolan/bulunan eşyalar tek yerde. Bulan ile kaybeden birbirinin iletişim bilgisini görmüyor." |
| 0:30–1:10 | Liste + arama "ŞEMSİYE" + filtre, detayda "Şu an nerede?" | "Liste `v_esya_detay` View'ından; 4 tabloyu JOIN'liyor. Eşya bir teslim noktasında bekliyor."             |
| 1:10–1:50 | "Buldum" formu (gönderme) ve "Bu benim"                   | "Anon tablolara yazamaz; form `bildirim_gonder` fonksiyonundan geçiyor, kurallar veritabanında."          |
| 1:50–2:50 | Görevli paneli: başvuru, talep (gizli özellik), Teslim et | "`teslim_et` tek transaction: teslim kaydı + durum. Tetikleyici ikisinin çelişmesine izin vermiyor."      |
| 2:50–3:40 | Raporlar ekranı                                           | "`v_rapor_konum` CTE ile; teslim oranı Q07, ortalama 3 gün Q08 (GROUPING SETS). Karar destek için."       |
| 3:40–4:30 | Supabase SQL Editor: `sprint4_checks.sql` + Q06           | "Tüm kontroller GEÇTİ; 8 tablo, CHECK kuralları, RLS her tabloda, View'lar `security_invoker`."           |
| 4:30–5:00 | Jira panosu                                               | "4 sprint, rapor kartları İnceleme'de; Sprint 1–2 COP31 nedeniyle 2 Aralık'ta telafi edildi."             |

Canlıda gerçek veri değişmesin diye demoda **Onayla / Teslim et düğmelerine basmadan** göstermek
yeterli; basılacaksa sonrasında örnek veri değişir (geri almak için yeni seed gerekir).

Olası sorular → `SQL_STUDY_GUIDE.md`.
