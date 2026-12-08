import { expect, live, test } from './fixtures.js';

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

test('teslim noktaları sayfası 3 noktayı saatleri ve bekleyen sayısıyla gösteriyor', async ({
  page,
  api: _api,
  consoleErrors,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Teslim Noktaları', exact: true }).click();
  await expect(page).toHaveURL(/#\/noktalar$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Teslim noktaları');
  const cards = page.getByRole('listitem').filter({ has: page.getByRole('heading', { level: 2 }) });
  await expect(cards).toHaveCount(3);
  await expect(page.getByText('Her gün, 24 saat')).toBeVisible();
  await expect(cards.filter({ hasText: 'Ana Giriş Güvenlik Noktası' })).toContainText('6 eşya');
  expect(consoleErrors).toEqual([]);
});

test.describe('görevli girişi', () => {
  test.skip(live, 'Canlı modda gerçek şifre kullanılmaz');
  test('yanlış bilgide hata gösteriyor, şifre alanı gizli', async ({ page, api: _api }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Görevli girişi' }).click();
    await expect(page).toHaveURL(/#\/giris$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Görevli girişi');
    await expect(page.getByLabel('Şifre')).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Giriş yap' }).click();
    await expect(page.getByRole('alert')).toHaveText('E-posta ve şifre gerekli.');
    await page.getByLabel('E-posta').fill('gorevli@example.test');
    await page.getByLabel('Şifre').fill('yanlis-sifre-123');
    await page.getByRole('button', { name: 'Giriş yap' }).click();
    await expect(page.getByRole('alert')).toHaveText('E-posta ya da şifre hatalı.');
  });
});

test('raporlar sayfası View verisinden özet, konum ve kategori tablolarını gösteriyor', async ({
  page,
  api: _api,
  consoleErrors,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Raporlar', exact: true }).click();
  await expect(page).toHaveURL(/#\/raporlar$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Raporlar');
  const stat = (name) => page.locator(`[data-rapor="${name}"]`);
  await expect(stat('Toplam kayıt')).toHaveText('24');
  await expect(stat('Teslim oranı')).toHaveText('%33,3');
  await expect(stat('Ortalama teslim süresi')).toHaveText('3 gün');
  await expect(stat('En yoğun konum')).toHaveText('Ana giriş');
  await expect(
    page.getByRole('table', { name: 'Konuma göre kayıtlar' }).locator('tbody tr')
  ).toHaveCount(8);
  const kategori = page.getByRole('table', { name: 'Kategoriye göre teslim' });
  await expect(kategori.locator('tbody tr')).toHaveCount(6);
  await expect(kategori.locator('tbody tr').first()).toContainText('Çanta ve cüzdan');
  await expect(kategori).toContainText('Teslim yok');
  expect(consoleErrors).toEqual([]);
});
