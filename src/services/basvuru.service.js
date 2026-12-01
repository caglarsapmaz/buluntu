import { getClient, rows } from '../lib/supabase.js';

// Herkese açık başvurular: tablolara doğrudan değil, doğrulamalı fonksiyonlarla yazılır.

export const formatBildirimNo = (id) => `B-${String(id).padStart(4, '0')}`;
export const formatTalepNo = (id) => `T-${String(id).padStart(4, '0')}`;

export const bildirimGonder = async (b) =>
  rows(
    getClient().rpc('bildirim_gonder', {
      p_tur: b.tur,
      p_baslik: b.baslik,
      p_kategori_id: Number(b.kategoriId),
      p_yer_id: Number(b.yerId),
      p_olay_tarihi: b.olayTarihi,
      p_aciklama: b.aciklama || null,
      p_ayirt_edici: b.ayirtEdici || null,
      p_teslim_noktasi_id: b.noktaId ? Number(b.noktaId) : null,
      p_eposta: b.eposta || null,
    })
  );

export const talepGonder = async ({ esyaId, eposta, aciklama }) => {
  const data = await rows(
    getClient().rpc('talep_gonder', {
      p_esya_id: Number(esyaId),
      p_eposta: eposta,
      p_aciklama: aciklama,
    })
  );
  return Array.isArray(data) ? data[0] : data;
};
