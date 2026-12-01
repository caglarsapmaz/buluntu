import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const live = process.env.E2E_LIVE === '1';
const load = (name) =>
  JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));

// Her test sayfası: Supabase REST çağrıları fixture'dan cevaplanır ve
// konsol hataları toplanır (testin sonunda boş olmalı).
export const test = base.extend({
  api: async ({ page }, use) => {
    const api = { fail: false };
    if (!live) {
      await page.route('https://e2e-mock.supabase.co/rest/v1/**', (route) => {
        if (api.fail) return route.abort('failed');
        const name = new URL(route.request().url()).pathname.split('/').pop();
        return route.fulfill({ json: load(name) });
      });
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
