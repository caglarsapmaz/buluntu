import { defineConfig, devices } from '@playwright/test';

// Varsayılan: Supabase API'si tests/fixtures ile taklit edilir (mock).
// E2E_LIVE=1 ile .env.local'daki gerçek Supabase projesine karşı çalışır.
// E2E_BASE_URL verilirse (ör. yayındaki adres) yerel sunucu açılmaz, testler o adrese gider.
const remote = process.env.E2E_BASE_URL;
const live = process.env.E2E_LIVE === '1' || Boolean(remote);
const port = live ? 5193 : 5192;
// Sistemde kurulu Google Chrome kullanılır; ayrıca tarayıcı indirmek gerekmez.
// İndirilmiş Playwright Chromium kullanmak için: PW_CHANNEL= npx playwright test
const channel = process.env.PW_CHANNEL ?? 'chrome';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...(channel ? { channel } : {}),
    baseURL: remote ?? `http://localhost:${port}`,
    trace: 'retain-on-failure',
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: remote
    ? undefined
    : {
        command: `npx vite --port ${port} --strictPort`,
        port,
        reuseExistingServer: false,
        env: live
          ? {}
          : {
              VITE_SUPABASE_URL: 'https://e2e-mock.supabase.co',
              VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e2e_mock',
            },
      },
});
