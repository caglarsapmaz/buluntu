-- Buluntu · Sprint 2 View doğrulama sorgusu (salt okunur)

with kontroller (sira, kontrol, beklenen, gercek) as (
  values
  (1, 'v_esya_detay satır sayısı = esya', (select count(*)::text from esya),
      (select count(*)::text from v_esya_detay)),
  (2, 'v_esya_detay teslim tarihi dolu satır = teslim', (select count(*)::text from teslim),
      (select count(*)::text from v_esya_detay where teslim_tarihi is not null)),
  (3, 'v_kategori_ozet satır sayısı = kategori', (select count(*)::text from kategori),
      (select count(*)::text from v_kategori_ozet)),
  (4, 'v_kategori_ozet toplamı = esya', (select count(*)::text from esya),
      (select sum(toplam)::text from v_kategori_ozet)),
  (5, 'Özet: toplam = aranan + bekleyen + edilen', '0',
      (select count(*)::text from v_kategori_ozet
        where toplam <> kayip_sayisi + teslim_bekleyen + teslim_edilen)),
  (6, 'v_teslim_detay satır sayısı = teslim', (select count(*)::text from teslim),
      (select count(*)::text from v_teslim_detay)),
  (7, 'security_invoker açık View sayısı', '3',
      (select count(*)::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'v'
          and c.relname in ('v_esya_detay', 'v_kategori_ozet', 'v_teslim_detay')
          and 'security_invoker=true' = any (c.reloptions)))
)
select sira, kontrol, beklenen, gercek,
       case when beklenen = gercek then 'GEÇTİ' else 'KALDI' end as sonuc
from kontroller
order by sira;
