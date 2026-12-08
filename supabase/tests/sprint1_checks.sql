-- Buluntu · Sprint 1 doğrulama sorgusu (salt okunur)
-- Supabase SQL Editor'da çalıştır; her satırın "sonuc" kolonu GEÇTİ olmalı.

with kontroller (sira, kontrol, beklenen, gercek) as (
  values
  (1, 'Tablo sayısı (kategori, yer, esya, teslim)', '4',
      (select count(*)::text from information_schema.tables
        where table_schema = 'public' and table_type = 'BASE TABLE'
          and table_name in ('kategori', 'yer', 'esya', 'teslim'))),
  (2, 'kategori satır sayısı', '6',  (select count(*)::text from kategori)),
  (3, 'yer satır sayısı',      '8',  (select count(*)::text from yer)),
  (4, 'esya satır sayısı',     '24', (select count(*)::text from esya)),
  (5, 'teslim satır sayısı',   '8',  (select count(*)::text from teslim)),
  (6, 'Toplam örnek veri',     '46',
      (select ((select count(*) from kategori) + (select count(*) from yer)
             + (select count(*) from esya) + (select count(*) from teslim))::text)),
  (7, 'Sprint 1 foreign key sayısı (esya.kategori_id, esya.yer_id, teslim.esya_id)', '3',
      (select count(*)::text from information_schema.table_constraints tc
        join information_schema.key_column_usage k
          on k.constraint_name = tc.constraint_name and k.table_schema = tc.table_schema
        where tc.table_schema = 'public' and tc.constraint_type = 'FOREIGN KEY'
          and (tc.table_name, k.column_name) in
              (('esya', 'kategori_id'), ('esya', 'yer_id'), ('teslim', 'esya_id')))),
  (8, 'RLS açık tablo sayısı', '4',
      (select count(*)::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname in ('kategori', 'yer', 'esya', 'teslim')
          and c.relrowsecurity)),
  (9, 'SELECT politikası olan tablo sayısı', '4',
      (select count(distinct tablename)::text from pg_policies
        where schemaname = 'public' and cmd = 'SELECT'
          and tablename in ('kategori', 'yer', 'esya', 'teslim'))),
  (10, 'anon''a açık yazma politikası sayısı (0 olmalı)', '0',
      (select count(*)::text from pg_policies
        where schemaname = 'public' and cmd <> 'SELECT' and 'anon' = any (roles))),
  (11, 'anon rolünün yazma yetkisi olan tablo sayısı', '0',
      (select count(distinct table_name)::text from information_schema.role_table_grants
        where grantee = 'anon' and table_schema = 'public'
          and privilege_type <> 'SELECT'
          and privilege_type not in ('REFERENCES', 'TRIGGER'))),
  (12, 'Teslim kaydı olup durumu teslim_edildi olmayan eşya', '0',
      (select count(*)::text from teslim t join esya e on e.id = t.esya_id
        where e.durum <> 'teslim_edildi')),
  (13, 'Durumu teslim_edildi olup teslim kaydı olmayan eşya', '0',
      (select count(*)::text from esya e
        where e.durum = 'teslim_edildi'
          and not exists (select 1 from teslim t where t.esya_id = e.id))),
  (14, 'Teslim tarihi olay tarihinden önce olan kayıt', '0',
      (select count(*)::text from teslim t join esya e on e.id = t.esya_id
        where t.teslim_tarihi::date < e.olay_tarihi)),
  (15, 'Tür/durum uyumsuz eşya (araniyor→kayip, teslim_bekliyor→bulunan)', '0',
      (select count(*)::text from esya
        where bildirim_turu not in ('kayip', 'bulunan')
           or durum not in ('araniyor', 'teslim_bekliyor', 'teslim_edildi')
           or (durum = 'araniyor' and bildirim_turu <> 'kayip')
           or (durum = 'teslim_bekliyor' and bildirim_turu <> 'bulunan')))
)
select sira, kontrol, beklenen, gercek,
       case when beklenen = gercek then 'GEÇTİ' else 'KALDI' end as sonuc
from kontroller
order by sira;
