-- Buluntu · Sprint 1 · Erken güvenlik: RLS + salt okunur erişim
-- Publishable key tarayıcıda görünür; asıl kilit bu dosyadaki kurallardır.
-- Yazma politikaları Sprint 3'te Supabase Auth ile birlikte gelecek.

alter table kategori enable row level security;
alter table yer      enable row level security;
alter table esya     enable row level security;
alter table teslim   enable row level security;

-- Supabase varsayılan olarak anon/authenticated rollerine tüm yetkileri verir.
-- Önce hepsini geri alıp yalnızca okumayı açıyoruz.
revoke all on kategori, yer, esya, teslim from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on kategori, yer, esya, teslim to anon, authenticated;

drop policy if exists "Herkes kategorileri okuyabilir" on kategori;
create policy "Herkes kategorileri okuyabilir"
  on kategori for select to anon, authenticated using (true);

drop policy if exists "Herkes yerleri okuyabilir" on yer;
create policy "Herkes yerleri okuyabilir"
  on yer for select to anon, authenticated using (true);

drop policy if exists "Herkes eşyaları okuyabilir" on esya;
create policy "Herkes eşyaları okuyabilir"
  on esya for select to anon, authenticated using (true);

drop policy if exists "Herkes teslim kayıtlarını okuyabilir" on teslim;
create policy "Herkes teslim kayıtlarını okuyabilir"
  on teslim for select to anon, authenticated using (true);
