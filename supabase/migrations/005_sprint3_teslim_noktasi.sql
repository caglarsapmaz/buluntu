-- Buluntu · Sprint 3 · Teslim noktaları
-- Bulunan eşya kampüsteki bir teslim noktasında (güvenlik, öğrenci işleri, kütüphane) bekler.
-- Sahibi eşyayı oradan alır; bulan ve kaybeden kişi birbirinin iletişim bilgisini görmez.

create table if not exists teslim_noktasi (
  id                bigint generated always as identity primary key,
  yer_id            bigint not null references yer (id),
  ad                text not null unique,
  calisma_saatleri  text not null,
  telefon           text,            -- yalnızca kurumsal numara; kişisel numara yazılmaz
  aciklama          text,
  constraint teslim_noktasi_ad_check check (length(btrim(ad)) > 0),
  constraint teslim_noktasi_saat_check check (length(btrim(calisma_saatleri)) > 0)
);

create index if not exists teslim_noktasi_yer_id_idx on teslim_noktasi (yer_id);

-- Eşyanın şu an (ya da teslim edildiğinde) bulunduğu nokta
alter table esya add column if not exists teslim_noktasi_id bigint references teslim_noktasi (id);
create index if not exists esya_teslim_noktasi_id_idx on esya (teslim_noktasi_id);

-- Hâlâ aranan (bulunmamış) bir eşya bir teslim noktasında olamaz
alter table esya
  drop constraint if exists esya_nokta_durum_check,
  add constraint esya_nokta_durum_check
    check (durum <> 'araniyor' or teslim_noktasi_id is null);

-- RLS: herkes okuyabilir, yazma yok (görevli yazma politikaları Auth ile gelecek)
alter table teslim_noktasi enable row level security;
revoke all on teslim_noktasi from anon, authenticated;
grant select on teslim_noktasi to anon, authenticated;

drop policy if exists "Herkes teslim noktalarını okuyabilir" on teslim_noktasi;
create policy "Herkes teslim noktalarını okuyabilir"
  on teslim_noktasi for select to anon, authenticated using (true);

-- v_esya_detay: yeni kolonlar sona eklenir (create or replace view kolon sırasını korumalı)
create or replace view v_esya_detay
with (security_invoker = true) as
select
  e.id,
  e.baslik,
  e.aciklama,
  e.kategori_id,
  k.ad  as kategori_adi,
  e.yer_id,
  y.ad  as yer_adi,
  y.bina,
  e.bildirim_turu,
  e.durum,
  e.olay_tarihi,
  t.teslim_tarihi,
  e.teslim_noktasi_id,
  n.ad                as nokta_adi,
  n.calisma_saatleri  as nokta_saatleri,
  n.telefon           as nokta_telefon,
  ny.ad               as nokta_yer_adi,
  ny.bina             as nokta_bina
from esya e
join kategori k on k.id = e.kategori_id
join yer y      on y.id = e.yer_id
left join teslim t          on t.esya_id = e.id
left join teslim_noktasi n  on n.id = e.teslim_noktasi_id
left join yer ny            on ny.id = n.yer_id;

-- Teslim noktaları ve her noktada sahibini bekleyen eşya sayısı (LEFT JOIN + filter)
create or replace view v_teslim_noktasi_ozet
with (security_invoker = true) as
select
  n.id,
  n.ad,
  n.calisma_saatleri,
  n.telefon,
  n.aciklama,
  y.ad    as yer_adi,
  y.bina,
  count(e.id) filter (where e.durum = 'teslim_bekliyor')  as bekleyen_sayisi,
  count(e.id) filter (where e.durum = 'teslim_edildi')    as teslim_edilen_sayisi
from teslim_noktasi n
join yer y on y.id = n.yer_id
left join esya e on e.teslim_noktasi_id = n.id
group by n.id, n.ad, n.calisma_saatleri, n.telefon, n.aciklama, y.ad, y.bina;

revoke all on v_esya_detay, v_teslim_noktasi_ozet from anon, authenticated;
grant select on v_esya_detay, v_teslim_noktasi_ozet to anon, authenticated;
