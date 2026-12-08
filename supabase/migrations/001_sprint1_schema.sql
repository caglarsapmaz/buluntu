-- Buluntu · Sprint 1 · Temel şema
-- 4 tablo, PK/FK ilişkileri, UNIQUE kısıtları ve FK index'leri.
-- Kapsamlı CHECK kuralları Sprint 3 backlog'unda (BL-S3-01).

create table if not exists kategori (
  id        bigint generated always as identity primary key,
  ad        text not null unique,
  aciklama  text
);

create table if not exists yer (
  id    bigint generated always as identity primary key,
  ad    text not null,
  bina  text not null,
  constraint yer_ad_bina_key unique (ad, bina)
);

create table if not exists esya (
  id             bigint generated always as identity primary key,
  kategori_id    bigint not null references kategori (id),
  yer_id         bigint not null references yer (id),
  baslik         text not null,
  aciklama       text,
  bildirim_turu  text not null,   -- kayip | bulunan
  durum          text not null,   -- araniyor | teslim_bekliyor | teslim_edildi
  olay_tarihi    date not null,
  kayit_zamani   timestamptz default now()
);

-- Bir eşyanın en fazla bir teslim kaydı olabilir (1 : 0..1).
create table if not exists teslim (
  id             bigint generated always as identity primary key,
  esya_id        bigint not null unique references esya (id),
  teslim_tarihi  timestamptz not null,
  teslim_notu    text
);

-- PostgreSQL FK kolonlarına otomatik index açmaz.
-- teslim.esya_id için UNIQUE kısıtı zaten index oluşturur.
create index if not exists esya_kategori_id_idx on esya (kategori_id);
create index if not exists esya_yer_id_idx on esya (yer_id);
