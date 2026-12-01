import { getClient, rows } from '../lib/supabase.js';

export const listKategori = async () =>
  rows(getClient().from('kategori').select('id, ad').order('ad'));

export const getKategoriOzet = async () =>
  rows(getClient().from('v_kategori_ozet').select('*').order('kategori_adi'));
