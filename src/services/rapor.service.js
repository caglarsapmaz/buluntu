import { getClient, rows } from '../lib/supabase.js';

// Sprint 4 rapor View'ları: yalnızca toplu sayılar (kişisel bilgi yok).
export const listRaporKonum = async () =>
  rows(
    getClient()
      .from('v_rapor_konum')
      .select('*')
      .order('toplam', { ascending: false })
      .order('konum')
  );

export const listRaporKategori = async () =>
  rows(
    getClient()
      .from('v_rapor_kategori')
      .select('*')
      .order('teslim_orani', { ascending: false, nullsFirst: false })
      .order('kategori')
  );
