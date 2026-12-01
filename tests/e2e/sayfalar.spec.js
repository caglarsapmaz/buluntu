import { expect, test } from './fixtures.js';

test('teslim kayıtları sayfası yalnızca 8 gerçek teslimi gösteriyor', async ({
  page,
  api: _api,
  consoleErrors,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Teslim Kayıtları' }).click();
  await expect(page).toHaveURL(/#\/teslimler$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Teslim kayıtları');
  await expect(page.locator('table tbody tr')).toHaveCount(8);
  await expect(page.getByText('8 teslim kaydı')).toBeVisible();
  await expect(page.locator('table')).not.toContainText('Çelik termos');
  await expect(page.getByRole('link', { name: 'Teslim Kayıtları' })).toHaveAttribute(
    'aria-current',
    'page'
  );
  expect(consoleErrors).toEqual([]);
});

test('hakkında sayfası', async ({ page, api: _api }) => {
  await page.goto('/#/hakkinda');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hakkında');
  await expect(page.getByText('resmî bir sistemi değildir')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('© 2026 Buluntu — Çağlar Sapmaz');
});

test('bilinmeyen adres ana sayfaya düşüyor', async ({ page, api: _api }) => {
  await page.goto('/#/olmayan-sayfa');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kaybolanlar, bulunanlar.');
});

test('alt paneldeki "Listede ara" başka sayfadan arama kutusuna götürüyor', async ({
  page,
  api: _api,
}) => {
  await page.goto('/#/hakkinda');
  await page.getByRole('button', { name: 'Listede ara' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByLabel('Eşya adı')).toBeFocused();
});
