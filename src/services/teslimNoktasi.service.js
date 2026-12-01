import { getClient, rows } from '../lib/supabase.js';

// v_teslim_noktasi_ozet: teslim_noktasi + yer (INNER JOIN) + esya (LEFT JOIN, filter ile sayımlar)
export const listTeslimNoktasi = async () =>
  rows(getClient().from('v_teslim_noktasi_ozet').select('*').order('ad'));
