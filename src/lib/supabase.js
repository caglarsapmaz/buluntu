import { createClient } from '@supabase/supabase-js';
import { readEnv } from '../config/env.js';

let client;

export function getClient() {
  if (!client) {
    const { url, key } = readEnv();
    client = createClient(url, key);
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
