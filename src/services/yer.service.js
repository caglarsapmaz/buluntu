import { getClient, rows } from '../lib/supabase.js';

export const listYer = async () => rows(getClient().from('yer').select('id, ad, bina').order('ad'));
