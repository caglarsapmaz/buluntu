export class ConfigError extends Error {
  name = 'ConfigError';
}

// Yalnızca publishable (anon) anahtar kabul edilir. Secret / service_role
// anahtarı tarayıcıya giderse RLS tamamen atlanır.
export function readEnv(env = import.meta.env) {
  const url = env.VITE_SUPABASE_URL?.trim();
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    throw new ConfigError('VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY tanımlı değil.');
  }
  if (!/^https:\/\/[^/]+$/.test(url.replace(/\/$/, ''))) {
    throw new ConfigError('VITE_SUPABASE_URL https:// ile başlayan bir proje adresi olmalı.');
  }
  if (key.startsWith('sb_secret_') || looksLikeServiceRole(key)) {
    throw new ConfigError('Secret / service_role anahtarı tarayıcıda kullanılamaz.');
  }
  return { url: url.replace(/\/$/, ''), key };
}

function looksLikeServiceRole(key) {
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role';
  } catch {
    return false;
  }
}
