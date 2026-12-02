# Geçici referans → Jira kodu eşlemesi

Jira'da issue oluşturdukça sağ kolonu doldur. Daily ve haftalık raporlarda **yalnızca gerçek
Jira kodları** kullanılır; `REF-…` kodları rapora yazılmaz.

| Geçici ref | Tür      | Başlık                         | Jira kodu |
| ---------- | -------- | ------------------------------ | --------- |
| REF-E1     | Epic     | Veritabanı ve Proje Altyapısı  | BLT-5     |
| REF-E2     | Epic     | Eşya Keşfi ve Listeleme        | BLT-6     |
| REF-E3     | Epic     | Eşya ve Teslim Yönetimi        |           |
| REF-E4     | Epic     | Raporlama ve Final Teslim      |           |
| REF-US0    | Story    | Güvenli eşya veritabanı        | BLT-7     |
| REF-US1    | Story    | Bulunan eşyaları görmek        | BLT-13    |
| REF-US2    | Story    | Eşyaları aramak ve filtrelemek | BLT-21    |
| REF-US3    | Story    | Teslim kayıtlarını görmek      | BLT-25    |
| REF-US4    | Story    | Durum özetini görmek           | BLT-29    |
| REF-T01    | Sub-task | bkz. backlog.md                | BLT-8     |
| REF-T02    | Sub-task | bkz. backlog.md                | BLT-9     |
| REF-T03    | Sub-task | bkz. backlog.md                | BLT-10    |
| REF-T04    | Sub-task | bkz. backlog.md                | BLT-11    |
| REF-T05    | Sub-task | bkz. backlog.md                | BLT-12    |
| REF-T06    | Sub-task | bkz. backlog.md                | BLT-14    |
| REF-T07    | Sub-task | bkz. backlog.md                | BLT-15    |
| REF-T08    | Sub-task | bkz. backlog.md                | BLT-16    |
| REF-T09    | Sub-task | bkz. backlog.md                | BLT-17    |
| REF-T10    | Sub-task | bkz. backlog.md                | BLT-18    |
| REF-T11    | Sub-task | bkz. backlog.md                | BLT-19    |
| REF-T12    | Sub-task | bkz. backlog.md                | BLT-20    |
| REF-T13    | Sub-task | bkz. backlog.md                | BLT-22    |
| REF-T14    | Sub-task | bkz. backlog.md                | BLT-23    |
| REF-T15    | Sub-task | bkz. backlog.md                | BLT-24    |
| REF-T16    | Sub-task | bkz. backlog.md                | BLT-26    |
| REF-T17    | Sub-task | bkz. backlog.md                | BLT-27    |
| REF-T18    | Sub-task | bkz. backlog.md                | BLT-28    |
| REF-T19    | Sub-task | bkz. backlog.md                | BLT-30    |
| REF-T20    | Sub-task | bkz. backlog.md                | BLT-31    |
| REF-T21    | Sub-task | bkz. backlog.md                | BLT-32    |

## Raporlar (Jira kartı, İnceleme)

| Kart                                     | Kod    |
| ---------------------------------------- | ------ |
| Sprint 1 Raporu (ek: SPRINT_1_REPORT.md) | BLT-33 |
| Sprint 2 Raporu (ek: SPRINT_2_REPORT.md) | BLT-34 |
| Daily Report — 2 Aralık 2026             | BLT-35 |

Rapor göndermek = kartı açıp açıklamaya raporu yazmak, dosyayı eklemek ve **İnceleme**'ye taşımak.
Hoca okuyunca Done'a alır.

Jira: `buluntu.atlassian.net`, proje **Buluntu (BLT)** (ekip tarafından yönetilen Scrum). Şablonun
örnek işleri ve "Sprint 0" kullanıcı onayıyla silindi. `BLT Sprint 1` ve `BLT Sprint 2` 2 Aralık 2026'da
gerçek tarihle açıldı (telafi). Rapor kartları kapanmış sprinte eklenemediği için iki sprint kaydı
silinip aynı gün yeniden kuruldu: Sprint 1 kapandı; Sprint 2 **aktif**, raporlar onun içinde
İnceleme'de — hoca inceledikten sonra kapatılacak. US1 (BLT-13) Sprint 1'de bitmedi, Sprint 2'ye devretti.
Sprint 3–4 işleri henüz Jira'ya girilmedi.

## Hocaya gösterilecek yerler (2 Aralık 2026)

- **Tüm işler:** `buluntu.atlassian.net` → Buluntu → Kapsam / Liste (BLT-5 … BLT-32)
- **Raporlar → Sprint burndown grafiği:** Sprint seçiminde `BLT Sprint 1` ve `BLT Sprint 2`
  (tarih 2–9 Aralık 2026, sprint hedefi görünür; işler aynı gün kapandığı için grafik tek adımda düşer)
- **Raporlar → Hız raporu:** iki sprintin tamamlanan story puanları
- **Zaman çizelgesi:** 2 epic ve altındaki story'ler

Not: Jira kayıtları 2 Aralık 13:23'te girildi; iş aynı gün 00:05–02:45 arasında yapılmıştı.
Jira'ya geçmiş saat girilmedi.

Öğretim görevlisi 2 Aralık 2026'da Jira sitesine eklendi; Buluntu projesinde rolü **Member**
(e-posta adresi repoya yazılmaz).
