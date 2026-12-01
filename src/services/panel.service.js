import { getClient, rows } from '../lib/supabase.js';

// Görevli işlemleri. Yetki veritabanında (RLS + is_gorevli) denetlenir; burası yalnızca çağırır.

export const listBekleyenBildirim = async () =>
  rows(
    getClient()
      .from('v_bildirim_detay')
      .select('*')
      .eq('durum', 'beklemede')
      .order('olusturma_zamani')
  );

export const listBekleyenTalep = async () =>
  rows(
    getClient().from('v_talep_detay').select('*').eq('durum', 'beklemede').order('olusturma_zamani')
  );

export const bildirimOnayla = async (id) =>
  rows(getClient().rpc('bildirim_onayla', { p_bildirim_id: Number(id) }));

export const bildirimReddet = async (id) =>
  rows(
    getClient()
      .from('bildirim')
      .update({ durum: 'reddedildi', karar_zamani: new Date().toISOString() })
      .eq('id', id)
      .eq('durum', 'beklemede')
      .select('id')
  );

export const talepReddet = async (id) =>
  rows(
    getClient()
      .from('sahiplik_talebi')
      .update({ durum: 'reddedildi', karar_zamani: new Date().toISOString() })
      .eq('id', id)
      .eq('durum', 'beklemede')
      .select('id')
  );

export const teslimEt = async ({ esyaId, not, talepId }) =>
  rows(
    getClient().rpc('teslim_et', {
      p_esya_id: Number(esyaId),
      p_not: not || null,
      p_talep_id: talepId ? Number(talepId) : null,
    })
  );

export const esyaEkle = async (e) =>
  rows(
    getClient()
      .from('esya')
      .insert({
        baslik: e.baslik,
        aciklama: e.aciklama || null,
        kategori_id: Number(e.kategoriId),
        yer_id: Number(e.yerId),
        olay_tarihi: e.olayTarihi,
        bildirim_turu: 'bulunan',
        durum: 'teslim_bekliyor',
        teslim_noktasi_id: Number(e.noktaId),
      })
      .select('id')
  );

export const esyaGuncelle = async (id, { baslik, aciklama }) =>
  rows(
    getClient()
      .from('esya')
      .update({ baslik, aciklama: aciklama || null })
      .eq('id', id)
      .select('id')
  );

export const esyaKaldir = async (id) =>
  rows(getClient().from('esya').delete().eq('id', id).select('id'));
