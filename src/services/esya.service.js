import { getClient, rows } from '../lib/supabase.js';

// v_esya_detay: esya + kategori + yer (INNER JOIN) + teslim (LEFT JOIN)
export const listEsya = async () =>
  rows(
    getClient()
      .from('v_esya_detay')
      .select('*')
      .order('olay_tarihi', { ascending: false })
      .order('id', { ascending: false })
  );
