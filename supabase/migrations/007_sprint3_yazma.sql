-- Buluntu · Sprint 3 · Görevli yazma yetkileri, başvurular ve teslim (REF-T23, T25–T27)
-- Herkes (anon) yalnızca doğrulamalı fonksiyonlarla başvuru bırakabilir; tablolara doğrudan yazamaz.
-- İletişim e-postası ve gizli ayırt edici özellik yalnızca görevliye görünür.

-- 1) Görevli yazma politikaları ---------------------------------------------------------------
grant insert, update, delete on esya to authenticated;
grant insert, update on teslim to authenticated;

drop policy if exists "Görevli eşya ekler" on esya;
create policy "Görevli eşya ekler" on esya
  for insert to authenticated with check ((select is_gorevli()));
drop policy if exists "Görevli eşya günceller" on esya;
create policy "Görevli eşya günceller" on esya
  for update to authenticated using ((select is_gorevli())) with check ((select is_gorevli()));
drop policy if exists "Görevli eşya siler" on esya;
create policy "Görevli eşya siler" on esya
  for delete to authenticated using ((select is_gorevli()));

drop policy if exists "Görevli teslim ekler" on teslim;
create policy "Görevli teslim ekler" on teslim
  for insert to authenticated with check ((select is_gorevli()));
drop policy if exists "Görevli teslim günceller" on teslim;
create policy "Görevli teslim günceller" on teslim
  for update to authenticated using ((select is_gorevli())) with check ((select is_gorevli()));

-- Eşya durumu ile teslim kaydı hiç çelişmesin: teslim_edildi ⇔ teslim kaydı var
create or replace function esya_teslim_tutarlilik()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  var_mi boolean := exists (select 1 from public.teslim t where t.esya_id = new.id);
begin
  if new.durum = 'teslim_edildi' and not var_mi then
    raise exception 'Teslim kaydı olmadan eşya "teslim edildi" yapılamaz; teslim_et() kullanın.'
      using errcode = '23514';
  end if;
  if new.durum <> 'teslim_edildi' and var_mi then
    raise exception 'Teslim kaydı olan eşyanın durumu değiştirilemez.' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists esya_teslim_tutarlilik on esya;
create trigger esya_teslim_tutarlilik
  before update of durum on esya
  for each row execute function esya_teslim_tutarlilik();

-- 2) Başvurular: "Buldum" ve "Kayıp bildir" --------------------------------------------------
create table if not exists bildirim (
  id                 bigint generated always as identity primary key,
  tur                text not null,
  kategori_id        bigint not null references kategori (id),
  yer_id             bigint not null references yer (id),
  teslim_noktasi_id  bigint references teslim_noktasi (id),  -- bulunan eşyanın bırakıldığı nokta
  baslik             text not null,
  aciklama           text,
  ayirt_edici        text,     -- gizli: sahipliği doğrulamak için, listede gösterilmez
  olay_tarihi        date not null,
  iletisim_eposta    text,     -- yalnızca görevli görür
  durum              text not null default 'beklemede',
  esya_id            bigint unique references esya (id),     -- onaylanınca oluşan kayıt
  olusturma_zamani   timestamptz not null default now(),
  karar_zamani       timestamptz,
  constraint bildirim_tur_check check (tur in ('kayip', 'bulunan')),
  constraint bildirim_durum_check check (durum in ('beklemede', 'onaylandi', 'reddedildi')),
  constraint bildirim_baslik_check check (length(btrim(baslik)) between 2 and 120),
  constraint bildirim_aciklama_check check (aciklama is null or length(aciklama) <= 1000),
  constraint bildirim_ayirt_check check (ayirt_edici is null or length(ayirt_edici) <= 500),
  constraint bildirim_nokta_check check ((tur = 'bulunan') = (teslim_noktasi_id is not null)),
  constraint bildirim_eposta_check check (iletisim_eposta is null or length(iletisim_eposta) <= 254),
  constraint bildirim_onay_check check ((durum = 'onaylandi') = (esya_id is not null))
);

create index if not exists bildirim_durum_idx on bildirim (durum, olusturma_zamani);
create index if not exists bildirim_kategori_id_idx on bildirim (kategori_id);
create index if not exists bildirim_yer_id_idx on bildirim (yer_id);
create index if not exists bildirim_teslim_noktasi_id_idx on bildirim (teslim_noktasi_id);

-- 3) Sahiplik talepleri: "Bu benim" ----------------------------------------------------------
create table if not exists sahiplik_talebi (
  id                bigint generated always as identity primary key,
  esya_id           bigint not null references esya (id),
  iletisim_eposta   text not null,
  aciklama          text not null,   -- sahibin eşyayı tarifi; görevli ayırt edici özellikle karşılaştırır
  durum             text not null default 'beklemede',
  olusturma_zamani  timestamptz not null default now(),
  karar_zamani      timestamptz,
  constraint talep_durum_check check (durum in ('beklemede', 'reddedildi', 'teslim_edildi')),
  constraint talep_aciklama_check check (length(btrim(aciklama)) between 10 and 1000),
  constraint talep_eposta_check check (length(iletisim_eposta) <= 254)
);

create index if not exists sahiplik_talebi_esya_id_idx on sahiplik_talebi (esya_id);
create index if not exists sahiplik_talebi_durum_idx on sahiplik_talebi (durum, olusturma_zamani);

-- RLS: yalnızca görevli okur ve günceller; anon hiçbir şey göremez
alter table bildirim enable row level security;
alter table sahiplik_talebi enable row level security;
revoke all on bildirim, sahiplik_talebi from anon, authenticated;
grant select, update on bildirim, sahiplik_talebi to authenticated;

drop policy if exists "Görevli bildirimleri görür" on bildirim;
create policy "Görevli bildirimleri görür" on bildirim
  for select to authenticated using ((select is_gorevli()));
drop policy if exists "Görevli bildirimleri günceller" on bildirim;
create policy "Görevli bildirimleri günceller" on bildirim
  for update to authenticated using ((select is_gorevli())) with check ((select is_gorevli()));

drop policy if exists "Görevli talepleri görür" on sahiplik_talebi;
create policy "Görevli talepleri görür" on sahiplik_talebi
  for select to authenticated using ((select is_gorevli()));
drop policy if exists "Görevli talepleri günceller" on sahiplik_talebi;
create policy "Görevli talepleri günceller" on sahiplik_talebi
  for update to authenticated using ((select is_gorevli())) with check ((select is_gorevli()));

-- 4) Herkese açık başvuru fonksiyonları (doğrulama + basit taşma koruması) -------------------
create or replace function eposta_gecerli(p text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p is not null and length(p) <= 254 and p ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$';
$$;

create or replace function bildirim_gonder(
  p_tur text,
  p_baslik text,
  p_kategori_id bigint,
  p_yer_id bigint,
  p_olay_tarihi date,
  p_aciklama text default null,
  p_ayirt_edici text default null,
  p_teslim_noktasi_id bigint default null,
  p_eposta text default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  yeni_id bigint;
  eposta text := nullif(lower(btrim(p_eposta)), '');
begin
  if p_tur not in ('kayip', 'bulunan') then
    raise exception 'Geçersiz bildirim türü.' using errcode = '22023';
  end if;
  if p_olay_tarihi is null or p_olay_tarihi > current_date
     or p_olay_tarihi < current_date - 365 then
    raise exception 'Tarih bugünden sonra ya da bir yıldan eski olamaz.' using errcode = '22023';
  end if;
  if p_tur = 'kayip' and not public.eposta_gecerli(eposta) then
    raise exception 'Kayıp bildirimi için geçerli bir e-posta gerekli.' using errcode = '22023';
  end if;
  if eposta is not null and not public.eposta_gecerli(eposta) then
    raise exception 'E-posta adresi geçersiz.' using errcode = '22023';
  end if;
  if p_tur = 'bulunan' and p_teslim_noktasi_id is null then
    raise exception 'Eşyayı bıraktığın teslim noktasını seç.' using errcode = '22023';
  end if;
  if (select count(*) from public.bildirim
      where olusturma_zamani > now() - interval '10 minutes') >= 30 then
    raise exception 'Şu an çok fazla bildirim var; birkaç dakika sonra tekrar dene.'
      using errcode = '54000';
  end if;
  if eposta is not null and (select count(*) from public.bildirim
      where iletisim_eposta = eposta and durum = 'beklemede') >= 5 then
    raise exception 'Bu e-postayla bekleyen çok sayıda bildirim var.' using errcode = '54000';
  end if;

  insert into public.bildirim (tur, kategori_id, yer_id, teslim_noktasi_id, baslik, aciklama,
                               ayirt_edici, olay_tarihi, iletisim_eposta)
  values (p_tur, p_kategori_id, p_yer_id,
          case when p_tur = 'bulunan' then p_teslim_noktasi_id end,
          btrim(p_baslik), nullif(btrim(p_aciklama), ''), nullif(btrim(p_ayirt_edici), ''),
          p_olay_tarihi, eposta)
  returning id into yeni_id;
  return yeni_id;
end;
$$;

create or replace function talep_gonder(p_esya_id bigint, p_eposta text, p_aciklama text)
returns table (talep_id bigint, nokta_adi text, nokta_saatleri text, nokta_yer text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  eposta text := lower(btrim(p_eposta));
  mevcut bigint;
begin
  if not public.eposta_gecerli(eposta) then
    raise exception 'Geçerli bir e-posta gerekli.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.esya e
                 where e.id = p_esya_id and e.durum = 'teslim_bekliyor') then
    raise exception 'Bu eşya için talep oluşturulamaz (teslim beklemiyor).' using errcode = '22023';
  end if;
  select t.id into mevcut from public.sahiplik_talebi t
   where t.esya_id = p_esya_id and t.iletisim_eposta = eposta and t.durum = 'beklemede';
  if mevcut is not null then
    raise exception 'Bu eşya için zaten bekleyen bir talebin var (T-%).', lpad(mevcut::text, 4, '0')
      using errcode = '23505';
  end if;
  if (select count(*) from public.sahiplik_talebi
      where olusturma_zamani > now() - interval '10 minutes') >= 30 then
    raise exception 'Şu an çok fazla talep var; birkaç dakika sonra tekrar dene.'
      using errcode = '54000';
  end if;

  insert into public.sahiplik_talebi (esya_id, iletisim_eposta, aciklama)
  values (p_esya_id, eposta, btrim(p_aciklama))
  returning id into mevcut;

  return query
    select mevcut, n.ad, n.calisma_saatleri, y.ad || ' · ' || y.bina
    from public.esya e
    join public.teslim_noktasi n on n.id = e.teslim_noktasi_id
    join public.yer y on y.id = n.yer_id
    where e.id = p_esya_id;
end;
$$;

-- 5) Görevli işlemleri (security invoker: RLS ve yetkiler aynen uygulanır) -------------------
create or replace function bildirim_onayla(p_bildirim_id bigint)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  b public.bildirim%rowtype;
  yeni_esya bigint;
begin
  if not public.is_gorevli() then
    raise exception 'Bu işlem için görevli yetkisi gerekli.' using errcode = '42501';
  end if;
  select * into b from public.bildirim where id = p_bildirim_id for update;
  if not found or b.durum <> 'beklemede' then
    raise exception 'Bildirim bulunamadı ya da zaten sonuçlandı.' using errcode = '22023';
  end if;

  insert into public.esya (kategori_id, yer_id, baslik, aciklama, bildirim_turu, durum,
                           olay_tarihi, teslim_noktasi_id)
  values (b.kategori_id, b.yer_id, b.baslik, b.aciklama, b.tur,
          case b.tur when 'kayip' then 'araniyor' else 'teslim_bekliyor' end,
          b.olay_tarihi, b.teslim_noktasi_id)
  returning id into yeni_esya;

  update public.bildirim
     set durum = 'onaylandi', esya_id = yeni_esya, karar_zamani = now()
   where id = p_bildirim_id;
  return yeni_esya;
end;
$$;

-- Tek transaction: teslim kaydı + eşya durumu + (varsa) talebin kapanması
create or replace function teslim_et(
  p_esya_id bigint,
  p_not text default null,
  p_talep_id bigint default null,
  p_teslim_noktasi_id bigint default null
)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  e public.esya%rowtype;
  yeni_teslim bigint;
begin
  if not public.is_gorevli() then
    raise exception 'Bu işlem için görevli yetkisi gerekli.' using errcode = '42501';
  end if;
  select * into e from public.esya where id = p_esya_id for update;
  if not found or e.durum = 'teslim_edildi' then
    raise exception 'Eşya bulunamadı ya da zaten teslim edildi.' using errcode = '22023';
  end if;
  if p_talep_id is not null and not exists (
       select 1 from public.sahiplik_talebi t
        where t.id = p_talep_id and t.esya_id = p_esya_id and t.durum = 'beklemede') then
    raise exception 'Talep bu eşyaya ait değil ya da zaten sonuçlandı.' using errcode = '22023';
  end if;

  insert into public.teslim (esya_id, teslim_tarihi, teslim_notu)
  values (p_esya_id, now(), nullif(btrim(p_not), ''))
  returning id into yeni_teslim;

  update public.esya
     set durum = 'teslim_edildi',
         teslim_noktasi_id = coalesce(p_teslim_noktasi_id, e.teslim_noktasi_id)
   where id = p_esya_id;

  update public.sahiplik_talebi
     set durum = case when id = p_talep_id then 'teslim_edildi' else 'reddedildi' end,
         karar_zamani = now()
   where esya_id = p_esya_id and durum = 'beklemede';

  return yeni_teslim;
end;
$$;

revoke all on function eposta_gecerli(text) from public;
revoke all on function bildirim_gonder(text, text, bigint, bigint, date, text, text, bigint, text) from public;
revoke all on function talep_gonder(bigint, text, text) from public;
revoke all on function bildirim_onayla(bigint) from public;
revoke all on function teslim_et(bigint, text, bigint, bigint) from public;
grant execute on function eposta_gecerli(text) to anon, authenticated;
grant execute on function bildirim_gonder(text, text, bigint, bigint, date, text, text, bigint, text)
  to anon, authenticated;
grant execute on function talep_gonder(bigint, text, text) to anon, authenticated;
grant execute on function bildirim_onayla(bigint) to authenticated;
grant execute on function teslim_et(bigint, text, bigint, bigint) to authenticated;

-- 6) Görevli paneli için View'lar (security_invoker: RLS atlanamaz) --------------------------
create or replace view v_bildirim_detay
with (security_invoker = true) as
select
  b.id, b.tur, b.durum, b.baslik, b.aciklama, b.ayirt_edici, b.olay_tarihi,
  b.iletisim_eposta, b.olusturma_zamani, b.karar_zamani, b.esya_id,
  k.ad as kategori_adi, y.ad as yer_adi, y.bina,
  n.ad as nokta_adi
from bildirim b
join kategori k on k.id = b.kategori_id
join yer y      on y.id = b.yer_id
left join teslim_noktasi n on n.id = b.teslim_noktasi_id;

create or replace view v_talep_detay
with (security_invoker = true) as
select
  t.id, t.esya_id, t.durum, t.aciklama, t.iletisim_eposta, t.olusturma_zamani, t.karar_zamani,
  e.baslik, e.durum as esya_durum, k.ad as kategori_adi,
  n.ad as nokta_adi,
  b.ayirt_edici
from sahiplik_talebi t
join esya e     on e.id = t.esya_id
join kategori k on k.id = e.kategori_id
left join teslim_noktasi n on n.id = e.teslim_noktasi_id
left join bildirim b on b.esya_id = e.id;

revoke all on v_bildirim_detay, v_talep_detay from anon, authenticated;
grant select on v_bildirim_detay, v_talep_detay to authenticated;
