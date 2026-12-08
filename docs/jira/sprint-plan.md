# Sprint planı

Ekip: **tek kişi** (Çağlar Sapmaz) — Scrum Master + Developer. Product Owner: öğretim görevlisi.
PDF iki kişilik ekip ve dönüşümlü Scrum Master öngörüyor; tek kişilik çalışma **öğretim
görevlisinin onayına sunulacak**, henüz onaylanmış değildir.

Sprint süresi: 1 hafta. Jira'da sprintler **gerçek açılış tarihleriyle** başlatılır; geçmiş
tarihli sprint açılmaz.

| Sprint          | Hedef (Jira "Sprint goal")                                                                                                                    | Story'ler                        | Durum                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------- |
| 1 · Temel       | Dört ilişkisel tabloyu, örnek verileri ve Supabase bağlantısını oluşturarak uygulamanın gerçek veritabanından veri okuyabildiğini kanıtlamak. | REF-US0, REF-US1 (T06–T09)       | Telafi çalışması, 2 Aralık 2026 |
| 2 · Görmek      | İlişkisel verileri JOIN sorguları ve View'lar üzerinden, kullanılabilir ve responsive listeleme ekranlarında göstermek.                       | REF-US1 (T10–T12), US2, US3, US4 | Telafi çalışması, 2 Aralık 2026 |
| 3 · Değiştirmek | Yetkili görevlinin eşya ve teslim kaydı ekleyip değiştirebilmesi; kuralların veritabanında zorunlu olması.                                    | US5–US8                          | Bitti (kod 2 Ara, Jira 8 Ara)   |
| 4 · Parlatmak   | View'lardan beslenen rapor ekranı, son sorgular, canlı yayın ve demo.                                                                         | US9–US11                         | Aktif (8 Aralık 2026)           |

## Telafi notu

Sprint 1 ve 2'nin işleri, şehir dışında olunduğu için zamanında başlatılamadı ve
**2 Aralık 2026'da telafi çalışması** olarak yapıldı. Raporlar ve Jira kayıtları bu gerçek
tarihi kullanır.

## Definition of Done

**Sprint 1:** 4 tablo Supabase'de · PK/FK çalışıyor · 46 satır doğrulandı · ER = şema ·
uygulama gerçek Supabase'den en az 1 satır okuyor · anon yazma engelli · belgelendi.

**Sprint 2:** Uygulama View'lardan gerçek veri okuyor · JOIN sorguları çalışıyor · arama,
filtre, sıralama doğru · yükleniyor/boş/hata durumları var · mobil + masaüstü kullanılabilir ·
build başarılı · test sonuçları belgelendi · rapor hazır.
