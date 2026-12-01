// SVG → PNG (2x). Sistem Chrome'u ile Playwright kullanır.
// Kullanım: node scripts/svg-to-png.js docs/database/er-diagram.svg
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const file = process.argv[2];
const svg = readFileSync(file, 'utf8');
const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
await page.setContent(`<body style="margin:0">${svg}</body>`);
await page.screenshot({ path: file.replace(/\.svg$/, '.png') });
await browser.close();
console.log('ok');
