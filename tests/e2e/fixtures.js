import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const live = process.env.E2E_LIVE === '1';
const load = (name) =>
  JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));

// Mock modda başvuru fonksiyonlarının cevabı (gerçek davranış PGlite SQL testlerinde doğrulanır).
const RPC = {
  bildirim_gonder: 42,
  talep_gonder: [
    {
      talep_id: 7,
      nokta_adi: 'Kütüphane Danışma Bankosu',
      nokta_saatleri: 'Hafta içi 08:30–20:00 · Cumartesi 10:00–16:00',
      nokta_yer: 'Kütüphane · Kütüphane Binası',
    },
  ],
};

// Her test sayfası: Supabase REST çağrıları fixture'dan cevaplanır ve
// konsol hataları toplanır (testin sonunda boş olmalı).
export const test = base.extend({
  api: async ({ page }, use) => {
    const api = { fail: false };
    if (!live) {
      await page.route('https://e2e-mock.supabase.co/rest/v1/**', (route) => {
        if (api.fail) return route.abort('failed');
        const name = new URL(route.request().url()).pathname.split('/').pop();
        if (name in RPC) return route.fulfill({ json: RPC[name] });
        return route.fulfill({ json: load(name) });
      });
      // Auth: mock modda her giriş denemesi "hatalı bilgi" döner (gerçek şifre yok).
      await page.route('https://e2e-mock.supabase.co/auth/v1/**', (route) =>
        route.fulfill({
          status: 400,
          json: {
            code: 'invalid_credentials',
            error_code: 'invalid_credentials',
            msg: 'Invalid login credentials',
          },
        })
      );
    }
    await use(api);
  },
  consoleErrors: async ({ page }, use) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await use(errors);
  },
});

export { expect, live };
