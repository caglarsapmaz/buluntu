-- Buluntu · Sprint 3 · Görevli rolü (REF-T22)
-- Görevli = Supabase Auth kullanıcısı + gorevli tablosunda satırı olan kişi.
-- Yetki user_metadata ile verilmez (kullanıcı onu kendisi değiştirebilir).
-- Hesaplar yalnızca davetle açılır; genel kayıt Supabase Auth ayarlarından kapatılır.

create table if not exists gorevli (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  ad                 text not null,
  teslim_noktasi_id  bigint references teslim_noktasi (id),
  eklenme_zamani     timestamptz not null default now(),
  constraint gorevli_ad_check check (length(btrim(ad)) > 0)
);

create index if not exists gorevli_teslim_noktasi_id_idx on gorevli (teslim_noktasi_id);

-- RLS: görevli yalnızca kendi satırını görür; anon hiç göremez; kimse istemciden yazamaz
alter table gorevli enable row level security;
revoke all on gorevli from anon, authenticated;
grant select on gorevli to authenticated;

drop policy if exists "Görevli kendi kaydını görür" on gorevli;
create policy "Görevli kendi kaydını görür"
  on gorevli for select to authenticated
  using (user_id = (select auth.uid()));

-- Oturumdaki kullanıcı görevli mi? Yazma politikaları (REF-T23) bunu kullanacak.
-- security definer: gorevli tablosunu RLS'ye takılmadan okur; search_path sabitlenir.
create or replace function is_gorevli()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.gorevli g where g.user_id = (select auth.uid())
  );
$$;

revoke all on function is_gorevli() from public;
grant execute on function is_gorevli() to anon, authenticated;
