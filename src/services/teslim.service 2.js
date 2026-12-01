import { getClient, rows } from '../lib/supabase.js';

export const listTeslim = async () =>
  rows(getClient().from('v_teslim_detay').select('*').order('teslim_tarihi', { ascending: false }));
