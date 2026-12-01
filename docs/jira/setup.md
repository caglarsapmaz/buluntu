# Jira kurulumu — adım adım

İlk kez Jira kullanan biri için yazıldı. Atlassian arayüzü zaman zaman değişir; menü adları
birebir tutmazsa aynı anlamdaki seçeneği ara. Takıldığın ekranın görüntüsünü al, birlikte bakalım.

**Kararlar:** Proje adı `Buluntu` · anahtar `BLT` · site `buluntu-vt2.atlassian.net` (alınmışsa
`buluntu-caglar` gibi bir varyant) · şablon Scrum.

## 1. Atlassian hesabı

1. atlassian.com/software/jira/free adresine git → **Get it free / Ücretsiz edinin**.
2. **Continue with Google** → `caglarsapmaz43@gmail.com`. (E-posta doğrulaması gelirse onayla.)

## 2. Jira Free

Ürün seçimi sorulursa yalnızca **Jira** seç. Plan: **Free** (10 kullanıcıya kadar ücretsiz,
kredi kartı istemez). Ücretli deneme (trial) önerilirse geç.

## 3. Site

Site adı alanına `buluntu-vt2` yaz → adres `buluntu-vt2.atlassian.net` olur. Bu adresi
`docs/handover/MANUAL_STEPS.md` içine not et.

## 4. Şablon: Software development → Scrum

Proje oluşturma ekranında **Software development** → **Scrum** → **Use template**.
Proje türü sorulursa **Team-managed** seç (tek kişilik ekip için en sade olanı).

## 5. Proje adı ve anahtar

Name: `Buluntu` · Key: `BLT`. Issue kodları `BLT-1`, `BLT-2` … şeklinde oluşur.

## 6. Öğretim görevlisini davet etme

Sağ üst **⚙ / Settings → User management** veya proje içinde **Add people** →
hocanın e-postası → rol **Member** (ya da Viewer). _Hocanın e-postası henüz bilinmiyor;
öğrenince ekle._

## 7. Epic oluşturma

Sol menü **Backlog** (veya **Timeline**) → **+ Create epic** → `docs/jira/epics.md`'deki 4 epic'i
sırayla gir.

## 8. User Story oluşturma

**+ Create** → Issue type **Story** → Summary: story başlığı → Description: "Bir … olarak …"
cümlesi + kabul kriterleri (`backlog.md`'den kopyala) → **Parent**: ilgili epic →
**Story point estimate**: backlog'daki SP.

## 9. Sub-task oluşturma

Story'yi aç → **Add subtask / + Create subtask** → `backlog.md`'deki alt görev tablosunu gir.

> Alternatif: `backlog.csv` dosyasını toplu içe aktar (bkz. aşağıda "CSV ile içe aktarma").

## 10. Backlog düzenleme

Story'leri öncelik sırasına sürükle: US0, US1 en üstte; US2–US4 altında; Sprint 3–4 story'leri
en altta.

## 11. Sprint oluşturma

Backlog'da **Create sprint** → adı `BLT Sprint 1`. US0 ve US1'i sprint kutusuna sürükle.

## 12. Sprint hedefi ve başlatma

**Start sprint** → Duration **1 week** → Start date: **bugünün tarihi** (geçmiş tarih seçme) →
Sprint goal: `sprint-plan.md`'deki Sprint 1 hedef cümlesi.

## 13. İşleri kendine atama

Her issue'da **Assignee → Assign to me**.

## 14. To Do / In Progress / Done

**Active sprints / Board** ekranında kartı sütunlar arasında sürükle. Bir işe başlarken
In Progress'e, kabul kriterleri sağlanınca Done'a taşı. Done'a sadece gerçekten biten iş gider.

## 15. Sprint tamamlama ve rapor

Board sağ üst **Complete sprint** → bitmeyen işleri sonraki sprinte aktar. **Reports → Sprint
report / Burndown** ekranının görüntüsünü al → `docs/screenshots/sprint-N/jira-…png` ve haftalık
rapora ekle.

---

## CSV ile içe aktarma (isteğe bağlı)

1. **⚙ Settings → System → External System Import → CSV** (team-managed projede proje
   ayarlarında **Import** seçeneği de olabilir).
2. Dosya: `docs/jira/backlog.csv` (UTF-8, virgülle ayrılmış).
3. Hedef proje: `Buluntu (BLT)`.
4. Alan eşleme:

| CSV kolonu   | Jira alanı                               |
| ------------ | ---------------------------------------- |
| Issue ID     | Issue Id                                 |
| Parent ID    | Parent Id (Epic → Story → Sub-task bağı) |
| Issue Type   | Issue Type (Epic, Story, Sub-task)       |
| Summary      | Summary                                  |
| Description  | Description                              |
| Priority     | Priority                                 |
| Story Points | Story point estimate (veya Story Points) |
| Labels       | Labels                                   |

5. `Issue ID` yalnızca içe aktarma sırasında ilişki kurmak için kullanılır; Jira yeni `BLT-n`
   kodları verir. Sprint kolonu bilerek yok: sprintler Jira'da gerçek tarihle açılıp işler elle
   sürüklenir.
6. Sonrasında `issue-mapping.md` tablosunu gerçek kodlarla doldur.

Sub-task türünün adı sitende farklıysa (`Subtask`) CSV'de `Sub-task` değerlerini ona göre
değiştir.
