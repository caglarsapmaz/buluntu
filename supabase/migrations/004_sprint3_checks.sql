-- Buluntu · Sprint 3 · CHECK kuralları (REF-T24 / BL-S3-01)
-- Sprint 1–2'de sprint1_checks.sql ile doğrulanan kurallar artık veritabanında zorunlu.
-- Tekrar çalıştırılabilir: her kısıt önce "if exists" ile kaldırılıp yeniden eklenir (veri silinmez).

alter table esya
  drop constraint if exists esya_bildirim_turu_check,
  add constraint esya_bildirim_turu_check
    check (bildirim_turu in ('kayip', 'bulunan')),
  drop constraint if exists esya_durum_check,
  add constraint esya_durum_check
    check (durum in ('araniyor', 'teslim_bekliyor', 'teslim_edildi')),
  -- araniyor yalnızca kayıp bildiriminde, teslim_bekliyor yalnızca bulunan eşyada olur
  drop constraint if exists esya_tur_durum_check,
  add constraint esya_tur_durum_check
    check (
      (durum = 'araniyor' and bildirim_turu = 'kayip')
      or (durum = 'teslim_bekliyor' and bildirim_turu = 'bulunan')
      or durum = 'teslim_edildi'
    ),
  drop constraint if exists esya_baslik_check,
  add constraint esya_baslik_check
    check (length(btrim(baslik)) between 2 and 120),
  drop constraint if exists esya_aciklama_check,
  add constraint esya_aciklama_check
    check (aciklama is null or length(aciklama) <= 1000);

alter table kategori
  drop constraint if exists kategori_ad_check,
  add constraint kategori_ad_check check (length(btrim(ad)) > 0);

alter table yer
  drop constraint if exists yer_ad_check,
  add constraint yer_ad_check check (length(btrim(ad)) > 0 and length(btrim(bina)) > 0);
