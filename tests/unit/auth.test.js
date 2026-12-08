import { describe, expect, it } from 'vitest';
import { readAuthRedirect } from '../../src/services/auth.service.js';

describe('readAuthRedirect', () => {
  it('davet bağlantısındaki belirteçleri okur', () => {
    expect(
      readAuthRedirect(
        '#access_token=a.b.c&expires_in=3600&refresh_token=r1&token_type=bearer&type=invite'
      )
    ).toEqual({ type: 'invite', accessToken: 'a.b.c', refreshToken: 'r1' });
  });

  it('süresi dolmuş bağlantıda hata açıklamasını döner', () => {
    expect(
      readAuthRedirect(
        '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
      )
    ).toEqual({ error: 'Email link is invalid or has expired' });
  });

  it('normal sayfa adreslerini yok sayar', () => {
    expect(readAuthRedirect('#/teslimler')).toBeNull();
    expect(readAuthRedirect('')).toBeNull();
    expect(readAuthRedirect('#access_token=x&type=bilinmeyen&refresh_token=r')).toBeNull();
  });
});
