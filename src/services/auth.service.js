import { DataError, getClient } from '../lib/supabase.js';

// Görevli hesapları yalnızca davetle açılır (Supabase'de genel kayıt kapalı).
// Rol, kullanıcının değiştirebildiği user_metadata ile değil, gorevli tablosu ve
// is_gorevli() fonksiyonuyla belirlenir.

const unwrap = ({ data, error }) => {
  if (error) throw new DataError(error);
  return data;
};

export const signIn = async (email, password) =>
  unwrap(await getClient().auth.signInWithPassword({ email, password }));

export const signOut = async () => unwrap(await getClient().auth.signOut());

export const getSession = async () => unwrap(await getClient().auth.getSession()).session;

export const updatePassword = async (password) =>
  unwrap(await getClient().auth.updateUser({ password }));

export const setSessionFromLink = async ({ accessToken, refreshToken }) =>
  unwrap(
    await getClient().auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
  ).session;

export const onAuthChange = (callback) =>
  getClient().auth.onAuthStateChange((_event, session) => callback(session));

export const isGorevli = async () => unwrap(await getClient().rpc('is_gorevli')) === true;

// Davet veya şifre sıfırlama bağlantısından gelindi mi? Supabase belirteçleri hash'e yazar:
// #access_token=…&type=invite  ya da  #error=…&error_description=…
export function readAuthRedirect(hash) {
  const raw = String(hash ?? '').replace(/^#/, '');
  if (!/(^|&)(access_token|error)=/.test(raw)) return null;
  const params = new URLSearchParams(raw);
  if (params.get('error')) {
    return { error: params.get('error_description') || params.get('error') };
  }
  const type = params.get('type');
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!['invite', 'recovery', 'signup', 'magiclink'].includes(type) || !refreshToken) return null;
  return { type, accessToken, refreshToken };
}
