import { createClient } from '@supabase/supabase-js';
import { readEnv } from '../config/env.js';

let client;

export function getClient() {
  if (!client) {
    const { url, key } = readEnv();
    // Davet/sıfırlama belirteçleri app.js'te okunup setSession ile kurulur;
    // istemcinin URL'yi kendiliğinden okuması yönlendirmeyle yarışmasın diye kapalı.
    client = createClient(url, key, { auth: { detectSessionInUrl: false } });
  }
  return client;
}

export class DataError extends Error {
  name = 'DataError';
  constructor(error) {
    super(error.message);
    this.code = error.code;
  }
}

// supabase-js hata fırlatmaz, { data, error } döner. Servisler bunu tek yerden açar.
export async function rows(query) {
  const { data, error } = await query;
  if (error) throw new DataError(error);
  return data ?? [];
}
