-- Buluntu · Sprint 3 · Tarih düzeltmesi
-- Hata (canlı denemede bulundu): Supabase sunucusu UTC'de çalışıyor. Türkiye'de gece yarısından
-- sonra (UTC+3) "bugün" tarihiyle gönderilen başvuru, sunucunun current_date'i bir gün geride
-- kaldığı için "tarih bugünden sonra olamaz" diye reddediliyordu.
-- Çözüm: "bugün" kampüs saatine (Europe/Istanbul) göre hesaplanır.

create or replace function bugun_tr()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Europe/Istanbul')::date;
$$;

revoke all on function bugun_tr() from public;
grant execute on function bugun_tr() to anon, authenticated;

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
  if p_olay_tarihi is null or p_olay_tarihi > public.bugun_tr()
     or p_olay_tarihi < public.bugun_tr() - 365 then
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
