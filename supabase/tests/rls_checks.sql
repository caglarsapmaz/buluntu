-- Buluntu · RLS kontrolü (salt okunur, veri değiştirmez)
-- Supabase SQL Editor'da çalıştır; her satırın "sonuc" kolonu GEÇTİ olmalı.
--
-- 1) Tablo: public şemasındaki her tabloda RLS açık mı ve en az bir politikası var mı?
--    RLS açık ama politika yoksa uygulama boş liste görür; RLS kapalıysa publishable key
--    ile herkes tabloya erişebilir.
-- 2) View: her View security_invoker = true mu? Değilse View, sahibinin yetkisiyle çalışıp
--    tabloların RLS kurallarını atlayabilir.
-- 3) Genel: anonim kullanıcıya (anon) açık bir yazma politikası ya da tablo yazma yetkisi
--    olmamalı; anonim kullanıcı yalnızca okur, bildirim ve talebi fonksiyonlarla gönderir.

with tablolar as (
  select c.relname as nesne,
         c.relrowsecurity as rls_acik,
         count(p.policyname) as politika_sayisi,
         string_agg(p.cmd || ' (' || array_to_string(p.roles, ', ') || ')', ' · '
                    order by p.cmd, p.policyname) as politikalar
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  left join pg_policies p on p.schemaname = n.nspname and p.tablename = c.relname
  where n.nspname = 'public' and c.relkind = 'r'
  group by c.relname, c.relrowsecurity
),
viewlar as (
  select c.relname as nesne,
         exists (select 1 from unnest(c.reloptions) o
                 where o in ('security_invoker=true', 'security_invoker=on', 'security_invoker=1'))
           as invoker
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'v'
),
anon_yazma_politikasi as (
  select count(*) as n from pg_policies
  where schemaname = 'public' and cmd <> 'SELECT'
    and ('anon' = any (roles) or 'public' = any (roles))
),
anon_yazma_yetkisi as (
  select count(distinct table_name) as n from information_schema.role_table_grants
  where grantee = 'anon' and table_schema = 'public'
    and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')
)
select 1 as grup, 'Tablo' as tur, nesne,
       case when rls_acik then 'RLS açık' else 'RLS KAPALI' end as durum,
       politika_sayisi || ' politika: ' || coalesce(politikalar, '-') as ayrinti,
       case when rls_acik and politika_sayisi > 0 then 'GEÇTİ' else 'KALDI' end as sonuc
from tablolar
union all
select 2, 'View', nesne,
       case when invoker then 'security_invoker = true' else 'security_invoker YOK' end,
       'Sorgulayanın yetkisiyle çalışır; tabloların RLS kuralları geçerli',
       case when invoker then 'GEÇTİ' else 'KALDI' end
from viewlar
union all
select 3, 'Genel', 'anon yazma politikası', n || ' adet', 'anon/public rolüne INSERT, UPDATE, DELETE politikası (0 olmalı)',
       case when n = 0 then 'GEÇTİ' else 'KALDI' end
from anon_yazma_politikasi
union all
select 3, 'Genel', 'anon tablo yazma yetkisi', n || ' tablo', 'anon rolünün INSERT, UPDATE, DELETE, TRUNCATE yetkisi (0 olmalı)',
       case when n = 0 then 'GEÇTİ' else 'KALDI' end
from anon_yazma_yetkisi
order by grup, nesne;
