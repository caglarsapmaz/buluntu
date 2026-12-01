# SQL çalışma rehberi — Buluntu üzerinden

Demo sırasında hoca bu konulardan soru sorabilir. Her başlık kendi projemizdeki kodla anlatılıyor.
Dosya yolları tıklanabilir; açıp yanında oku.

---

## 1. Primary Key (birincil anahtar) nedir?

Bir satırı **tek başına ve kesin olarak** tanımlayan kolon. Boş olamaz, tekrar edemez.

```sql
id bigint generated always as identity primary key
```

`generated always as identity` → numarayı PostgreSQL verir (1, 2, 3…). SQL Server'daki
`INT IDENTITY(1,1)` ile aynı fikir. Arayüzdeki `BL-016`, `esya.id = 16` demektir.

## 2. Foreign Key (yabancı anahtar) nedir?

Bir tablodaki kolonun **başka bir tablonun PK'sına** işaret etmesi. Var olmayan bir şeye
işaret edilemez.

```sql
kategori_id bigint not null references kategori (id)
```

`esya.kategori_id = 9999` yazmaya çalışırsan PostgreSQL reddeder (`foreign key violation`) —
`tests/sql/sprint1.test.js` bunu gerçekten dener.

**Soru gelebilir:** "Teslimi olan bir eşyayı silersen ne olur?" → Silinmez, FK hatası verir.
`ON DELETE CASCADE` bilerek kullanılmadı; teslim geçmişi yanlışlıkla kaybolmasın.

## 3. Tablolar neden ayrıldı? (Normalizasyon)

"Elektronik" kelimesini 6 eşyanın her birine yazsaydık, adı değiştirmek için 6 satırı
güncellemek gerekirdi; biri unutulursa veri tutarsızlaşır. Bunun yerine kategori **bir kez**
`kategori` tablosunda durur, eşyalar onun `id`'sini tutar. Bu 3NF'nin özü: her bilgi tek yerde.

İlişkiler (ER diyagramı `docs/database/er-diagram.png`):

- kategori **1 : N** esya — bir kategoride çok eşya
- yer **1 : N** esya
- esya **1 : 0..1** teslim — bir eşya en fazla bir kez teslim edilir (`esya_id unique`)

## 4. INNER JOIN ve LEFT JOIN farkı

- **INNER JOIN:** Yalnızca iki tarafta da eşi olan satırlar.
- **LEFT JOIN:** Soldaki tablonun **tüm** satırları; sağda eşi yoksa kolonlar `NULL`.

Projede: `esya LEFT JOIN teslim` (Q02) → 24 satır, 16'sında teslim tarihi NULL.
`esya INNER JOIN teslim` olsaydı → sadece 8 satır. Teslim edilmemiş eşyalar listeden kaybolurdu.
Bu yüzden `v_esya_detay` içinde kategori/yer için INNER, teslim için LEFT kullanıldı.

## 5. GROUP BY ve HAVING farkı

- **GROUP BY:** Satırları gruplar (her kategori bir grup) → `count(*)` her grup için hesaplanır.
- **WHERE:** Gruplamadan **önce** satırları süzer.
- **HAVING:** Gruplamadan **sonra** grupları süzer.

```sql
select k.ad, count(*) from esya e join kategori k on k.id = e.kategori_id
group by k.ad
having count(*) >= 4;      -- WHERE count(*) >= 4 yazılamaz: o anda count henüz yok
```

Sonuç (Q03): Elektronik 6, Kırtasiye 5, Giyim 4, Kişisel eşya 4.

## 6. CASE WHEN ne işe yarar?

SQL'in if/else'i. Q04'te kodu etikete çevirir:

```sql
case e.durum when 'teslim_bekliyor' then 'Teslim bekliyor' ... else 'Bilinmiyor' end
```

`v_kategori_ozet` içindeki `count(...) filter (where ...)` da aynı işi yapar; klasik yazımı
`sum(case when e.durum = 'araniyor' then 1 else 0 end)`.

## 7. Alt sorgu nedir?

Sorgu içinde sorgu. Q05:

```sql
having count(e.id) > (select count(*)::numeric / (select count(*) from kategori) from esya)
```

İçteki sorgu önce **4** (24 eşya / 6 kategori) değerini üretir; dıştaki sorgu bu değerden fazla
eşyası olan kategorileri (Elektronik, Kırtasiye) döndürür.

## 8. CTE (WITH) nedir?

Sorgunun başında isim verilmiş geçici sonuç. Okunabilirliği artırır.

```sql
with kontroller (sira, kontrol, beklenen, gercek) as ( values ... )
select ... from kontroller;
```

`supabase/tests/sprint1_checks.sql` bir CTE'dir. Sprint 4'te Q06 da CTE ile yazılacak.

## 9. View nedir?

Kaydedilmiş bir SELECT. Tablo gibi sorgulanır ama veri tutmaz; her okunduğunda alttaki
sorgu çalışır.

```sql
select * from v_esya_detay;   -- arkada 4 tabloluk JOIN çalışır
```

Uygulama karmaşık JOIN'i bilmez, sadece `from('v_esya_detay')` der. Ekim'de SQL Server'da
gördüğümüz View'ın aynısı (PDF s.20).

**`security_invoker = true` neden?** Olmazsa View, sahibinin (yönetici) yetkisiyle çalışır ve
RLS'i atlayabilir. Açıkken View'ı okuyanın yetkisiyle çalışır. Test: esya politikası kaldırılınca
View da 0 satır döndürüyor (`tests/sql/sprint2-views.test.js`).

## 10. RLS (Row Level Security) nedir?

Her tabloya "kim hangi satırları görebilir / değiştirebilir" kuralı. PDF s.21: "her satırın bir
bekçisi var".

```sql
alter table esya enable row level security;
create policy "Herkes eşyaları okuyabilir" on esya for select to anon, authenticated using (true);
```

- `for select` → yalnızca okuma için kural. INSERT/UPDATE/DELETE kuralı yok → yazma reddedilir.
- **Tuzak:** RLS açık ama politika yoksa uygulama **hata almaz, boş liste görür**. Testte gösterildi.

Ek olarak `revoke all … grant select` ile tablo yetkileri de daraltıldı (iki kat kilit).

## 11. CHECK constraint nedir?

Kolona yazılabilecek değeri sınırlayan kural. Sprint 3'te eklenecek:

```sql
alter table esya add constraint esya_durum_check
  check (durum in ('araniyor', 'teslim_bekliyor', 'teslim_edildi'));
alter table esya add constraint esya_baslik_bos_degil check (btrim(baslik) <> '');
```

Şu an bu kurallar `sprint1_checks.sql` ile **kontrol ediliyor** ama veritabanı tarafından
**zorlanmıyor**; Sprint 3'ün işi bu farkı kapatmak.

## 12. Supabase API nasıl çalışır?

Supabase, PostgreSQL'in önüne **PostgREST** koyar: her tablo/View otomatik olarak bir HTTP
adresi olur. `GET https://<proje>.supabase.co/rest/v1/v_esya_detay?select=*` →
`SELECT * FROM v_esya_detay`. İstekle gelen anahtar hangi rolle (anon) bağlanılacağını belirler;
sonra RLS devreye girer.

## 13. JavaScript veritabanından nasıl okuyor?

```js
// src/services/esya.service.js
getClient().from('v_esya_detay').select('*').order('olay_tarihi', { ascending: false });
```

| JavaScript                                    | SQL                         |
| --------------------------------------------- | --------------------------- |
| `.from('v_esya_detay')`                       | `FROM v_esya_detay`         |
| `.select('*')`                                | `SELECT *`                  |
| `.order('olay_tarihi', { ascending: false })` | `ORDER BY olay_tarihi DESC` |
| `.eq('durum', 'araniyor')`                    | `WHERE durum = 'araniyor'`  |

## 14. Publishable key neden tarayıcıda olabilir?

Çünkü kilidi o değil, veritabanı tutuyor. Anahtar sadece "anon olarak bağlan" der; anon'un ne
yapabileceğine `002_sprint1_rls.sql` karar verir (yalnızca SELECT). **Secret / service_role**
anahtarı ise RLS'i atlar — o yüzden asla tarayıcıya veya GitHub'a konmaz.

## 15. SQL Server → PostgreSQL farkları (PDF s.19)

| SQL Server               | PostgreSQL (bu projede)                       |
| ------------------------ | --------------------------------------------- |
| `SELECT TOP 10`          | `SELECT … LIMIT 10`                           |
| `INT IDENTITY(1,1)`      | `bigint generated always as identity`         |
| `NVARCHAR(MAX)`          | `text`                                        |
| `BIT`                    | `boolean`                                     |
| `DATETIME2`, `GETDATE()` | `timestamptz`, `now()`                        |
| `'a' + 'b'`              | `'a' \|\| 'b'`                                |
| `GO`                     | gerek yok                                     |
| —                        | `count(*) filter (where …)` PostgreSQL'e özgü |

JOIN, GROUP BY, HAVING, CASE, alt sorgu, CTE, VIEW: ikisinde de aynı.
