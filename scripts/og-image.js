// Paylaşım görseli (og:image) üretir: public/og-image.png, 1200×630.
// Sitenin yazı tipleri ve renkleriyle; örnek kartlar seed.sql'deki kurgusal kayıtlardır.
// Sistem Chrome'u ile Playwright kullanır. Kullanım: node scripts/og-image.js
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const font = (pkg, file) =>
  pathToFileURL(resolve('node_modules/@fontsource', pkg, 'files', file)).href;

const face = (family, weight, pkg, base) => `
@font-face { font-family: ${family}; font-weight: ${weight}; unicode-range: U+0100-024F;
  src: url(${font(pkg, `${base}-latin-ext-${weight}-normal.woff2`)}) format('woff2'); }
@font-face { font-family: ${family}; font-weight: ${weight};
  src: url(${font(pkg, `${base}-latin-${weight}-normal.woff2`)}) format('woff2'); }`;

const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
${face('Brand', 700, 'bricolage-grotesque', 'bricolage-grotesque')}
${face('Plex', 400, 'ibm-plex-sans', 'ibm-plex-sans')}
${face('Plex', 600, 'ibm-plex-sans', 'ibm-plex-sans')}
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: #f6f6f3; font-family: Plex, sans-serif; color: #1b211d;
  display: grid; grid-template-columns: 1fr 430px; overflow: hidden; }
.left { padding: 80px 72px; display: flex; flex-direction: column; justify-content: space-between;
  border-left: 14px solid #22402f; }
.mark { font-family: Brand; font-weight: 700; font-size: 116px; letter-spacing: -0.04em; line-height: 1; color: #22402f; }
.mark span { color: #7c9a86; }
.title { font-weight: 600; font-size: 40px; line-height: 1.2; margin-top: 30px; }
.lead { font-size: 26px; line-height: 1.45; color: #5a625c; margin-top: 16px; max-width: 600px; }
.foot { font-size: 21px; color: #5a625c; }
.foot b { font-weight: 600; color: #22402f; }
.right { background: #22402f; padding: 64px 48px; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
.row { background: #fff; border-radius: 10px; padding: 20px 22px; display: grid; gap: 8px; }
.row strong { font-weight: 600; font-size: 22px; }
.row small { font-size: 17px; color: #5a625c; }
.badge { justify-self: start; font-size: 15px; font-weight: 600; padding: 5px 12px; border-radius: 6px;
  display: inline-flex; gap: 8px; align-items: center; }
.badge i { width: 8px; height: 8px; border-radius: 50%; }
.b1 { background: #e4eee7; color: #234a35; } .b1 i { background: #4f8a68; }
.b2 { background: #eef0ec; color: #46504a; } .b2 i { background: #98a19a; }
.b3 { background: #e7eee9; color: #17301f; } .b3 i { background: #22402f; }
</style></head><body>
<div class="left">
  <div>
    <div class="mark">buluntu<span>.</span></div>
    <p class="title">Kampüs Kayıp Eşya Yönetim Sistemi</p>
    <p class="lead">Bulunan eşyaları ara, kaybını bildir, eşyanı teslim noktasından güvenle al.</p>
  </div>
  <p class="foot"><b>Veri Tabanı 2</b> · Dönem projesi · Eğitim amaçlı prototip</p>
</div>
<div class="right">
  <div class="row"><span class="badge b1"><i></i>Teslim bekliyor</span><strong>Kablosuz kulaklık</strong><small>Kütüphane · Kütüphane Binası</small></div>
  <div class="row"><span class="badge b2"><i></i>Aranıyor</span><strong>Taşınabilir şarj cihazı</strong><small>Konferans salonu · Kültür Merkezi</small></div>
  <div class="row"><span class="badge b3"><i></i>Teslim edildi</span><strong>Siyah şemsiye</strong><small>Ana giriş · Kampüs Girişi</small></div>
</div>
</body></html>`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// file:// yazı tiplerini yükleyebilmek için sayfa da file:// adresinden açılır
const dir = mkdtempSync(join(tmpdir(), 'og-'));
const file = join(dir, 'og.html');
writeFileSync(file, html);
await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const eksik = await page.evaluate(() =>
  ['700 20px Brand', '400 20px Plex', '600 20px Plex'].filter((f) => !document.fonts.check(f))
);
if (eksik.length) throw new Error('Yazı tipi yüklenmedi: ' + eksik.join(', '));
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
rmSync(dir, { recursive: true, force: true });
console.log('public/og-image.png');
