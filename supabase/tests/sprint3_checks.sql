-- Buluntu · Sprint 3 doğrulama sorgusu (salt okunur)
-- 004 + 005 + seed_sprint3 + 006 + 007 sonrası SQL Editor'da çalıştır; her satır GEÇTİ olmalı.

with kontroller (sira, kontrol, beklenen, gercek) as (
  values
  (1, 'esya CHECK kısıtı sayısı', '6',
      (select count(*)::text from pg_constraint
        where conrelid = 'public.esya'::regclass and contype = 'c')),
  (2, 'teslim_noktasi satır sayısı', '3', (select count(*)::text from teslim_noktasi)),
  (3, 'Teslim noktası olmayan, bekleyen eşya', '0',
      (select count(*)::text from esya
        where durum = 'teslim_bekliyor' and teslim_noktasi_id is null)),
  (4, 'Teslim noktası olan, aranan eşya', '0',
      (select count(*)::text from esya
        where durum = 'araniyor' and teslim_noktasi_id is not null)),
  (5, 'teslim_noktasi RLS açık', 'true',
      (select relrowsecurity::text from pg_class where oid = 'public.teslim_noktasi'::regclass)),
  (6, 'v_teslim_noktasi_ozet bekleyen toplamı = bekleyen eşya',
      (select count(*)::text from esya where durum = 'teslim_bekliyor'),
      (select sum(bekleyen_sayisi)::text from v_teslim_noktasi_ozet)),
  (7, 'v_esya_detay nokta adı dolu satır = noktası olan eşya',
      (select count(*)::text from esya where teslim_noktasi_id is not null),
      (select count(*)::text from v_esya_detay where nokta_adi is not null)),
  (8, 'Sprint 1–3 View''larında security_invoker açık', '6',
      (select count(*)::text from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'v'
          and c.relname in ('v_esya_detay', 'v_kategori_ozet', 'v_teslim_detay',
                            'v_teslim_noktasi_ozet', 'v_bildirim_detay', 'v_talep_detay')
          and 'security_invoker=true' = any (c.reloptions))),
  (9, 'anon rolünün yazma yetkisi olan tablo sayısı', '0',
      (select count(distinct table_name)::text from information_schema.role_table_grants
        where grantee = 'anon' and table_schema = 'public'
          and privilege_type not in ('SELECT', 'REFERENCES', 'TRIGGER'))),
  (10, 'gorevli RLS açık', 'true',
      (select relrowsecurity::text from pg_class where oid = 'public.gorevli'::regclass)),
  (11, 'is_gorevli() security definer ve search_path sabit', 'true',
      (select (prosecdef and proconfig is not null)::text from pg_proc
        where oid = 'public.is_gorevli'::regproc)),
  (12, 'anon''a açık yazma politikası', '0',
      (select count(*)::text from pg_policies
        where schemaname = 'public' and cmd <> 'SELECT' and 'anon' = any (roles))),
  (13, 'Görevli yazma politikası (esya 3, teslim 2, bildirim 1, talep 1)', '7',
      (select count(*)::text from pg_policies
        where schemaname = 'public' and cmd <> 'SELECT'
          and tablename in ('esya', 'teslim', 'bildirim', 'sahiplik_talebi'))),
  (14, 'bildirim ve sahiplik_talebi RLS açık', '2',
      (select count(*)::text from pg_class
        where oid in ('public.bildirim'::regclass, 'public.sahiplik_talebi'::regclass)
          and relrowsecurity)),
  (15, 'anon bildirim / talep tablosunu okuyamaz', 'false',
      (select (has_table_privilege('anon', 'public.bildirim', 'select')
            or has_table_privilege('anon', 'public.sahiplik_talebi', 'select'))::text)),
  (16, 'Başvuru fonksiyonları security definer', '2',
      (select count(*)::text from pg_proc
        where oid in ('public.bildirim_gonder'::regproc, 'public.talep_gonder'::regproc)
          and prosecdef)),
  (17, 'Görevli fonksiyonları security invoker', '2',
      (select count(*)::text from pg_proc
        where oid in ('public.bildirim_onayla'::regproc, 'public.teslim_et'::regproc)
          and not prosecdef)),
  (18, 'Teslim tutarlılık tetikleyicisi', '1',
      (select count(*)::text from pg_trigger
        where tgrelid = 'public.esya'::regclass and tgname = 'esya_teslim_tutarlilik'))
)
select sira, kontrol, beklenen, gercek,
       case when beklenen = gercek then 'GEÇTİ' else 'KALDI' end as sonuc
from kontroller
order by sira;
