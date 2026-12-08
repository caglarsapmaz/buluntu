-- Buluntu · Sprint 4 doğrulama sorgusu (salt okunur)
-- 009 sonrası SQL Editor'da çalıştır; her satır GEÇTİ olmalı.

with kontroller (sira, kontrol, beklenen, gercek) as (
  values
  (1, 'v_rapor_konum satır sayısı = yer', (select count(*)::text from yer),
      (select count(*)::text from v_rapor_konum)),
  (2, 'v_rapor_konum toplamı = esya', (select count(*)::text from esya),
      (select sum(toplam)::text from v_rapor_konum)),
  (3, 'v_rapor_konum yüzdeleri toplamı ≈ 100', 'true',
      (select (abs(sum(yuzde) - 100) <= 1)::text from v_rapor_konum)),
  (4, 'v_rapor_kategori satır sayısı = kategori', (select count(*)::text from kategori),
      (select count(*)::text from v_rapor_kategori)),
  (5, 'v_rapor_kategori teslim toplamı = teslim', (select count(*)::text from teslim),
      (select sum(teslim_edilen)::text from v_rapor_kategori)),
  (6, 'Negatif teslim süresi yok', '0',
      (select count(*)::text from v_rapor_kategori where ortalama_teslim_gun < 0)),
  (7, 'Rapor View''ları security_invoker', '2',
      (select count(*)::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname in ('v_rapor_konum', 'v_rapor_kategori')
          and 'security_invoker=true' = any (c.reloptions)))
)
select sira, kontrol, beklenen, gercek,
       case when beklenen = gercek then 'GEÇTİ' else 'KALDI' end as sonuc
from kontroller
order by sira;
