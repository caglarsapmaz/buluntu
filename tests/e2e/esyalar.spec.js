import { expect, live, test } from './fixtures.js';

// Eşyalar kart listesi olarak gösterilir (her kart bir liste öğesi).
const rows = (page) => page.getByRole('list', { name: 'Eşya kayıtları' }).getByRole('listitem');

test.beforeEach(async ({ page, api: _api }) => {
  await page.goto('/');
  await expect(rows(page).first()).toBeVisible();
});

test('ana sayfa: başlık, istatistikler ve 24 kayıt', async ({ page, consoleErrors }) => {
  await expect(page).toHaveTitle('Eşyalar · buluntu.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kaybolanlar, bulunanlar.');
  const stat = (name) => page.locator(`[data-stat="${name}"]`);
  await expect(stat('Toplam eşya')).toHaveText('24');
  await expect(stat('Teslim bekleyen')).toHaveText('12');
  await expect(stat('Teslim edilen')).toHaveText('8');
  await expect(stat('Aranan eşya')).toHaveText('4');
  await expect(rows(page)).toHaveCount(24);
  await expect(page.getByText('24 kayıttan 24 tanesi gösteriliyor')).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('arama Türkçe büyük harfle eşleşiyor', async ({ page }) => {
  await page.getByLabel('Eşya adı').fill('ŞEMSİYE');
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText('Siyah şemsiye');
});

test('kategori filtresi', async ({ page }) => {
  await page.getByLabel('Kategori').selectOption({ label: 'Elektronik' });
  await expect(rows(page)).toHaveCount(6);
});

test('konum filtresi', async ({ page }) => {
  await page.getByLabel('Konum').selectOption({ label: 'Ana giriş · Kampüs Girişi' });
  await expect(rows(page)).toHaveCount(4);
});

test('durum filtresi', async ({ page }) => {
  await page.getByLabel('Durum').selectOption({ label: 'Teslim edildi' });
  await expect(rows(page)).toHaveCount(8);
});

test('birden fazla filtre birlikte, sonra temizleme', async ({ page }) => {
  await page.getByLabel('Konum').selectOption({ label: 'Ana giriş · Kampüs Girişi' });
  await page.getByLabel('Durum').selectOption({ label: 'Aranıyor' });
  await expect(rows(page)).toHaveCount(3);
  await page.getByRole('button', { name: 'Filtreleri temizle' }).click();
  await expect(rows(page)).toHaveCount(24);
  await expect(page.getByLabel('Durum')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Filtreleri temizle' })).toBeHidden();
});

test('sonuç bulunamadı durumu', async ({ page }) => {
  await page.getByLabel('Eşya adı').fill('zeplin');
  await expect(page.getByText('Aramana uyan eşya bulunamadı.')).toBeVisible();
  await expect(page.getByText('24 kayıttan 0 tanesi gösteriliyor')).toBeVisible();
});

test('tarihe göre sıralama', async ({ page }) => {
  await expect(rows(page).first()).toContainText('Bisiklet kilidi');
  await page.getByLabel('Sıralama').selectOption('eski');
  await expect(rows(page).first()).toContainText('Kablosuz kulaklık');
});

test('eşya detayı açılıyor ve Esc ile kapanınca odak geri dönüyor', async ({ page }) => {
  await page.getByLabel('Eşya adı').fill('gözlük');
  const trigger = page.getByRole('button', { name: 'Numaralı gözlük detayını aç' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('BL-');
  await expect(dialog).toContainText('Teslim edildi');
  await expect(dialog).toContainText('Derslik koridoru · B Blok');
  await expect(dialog).toContainText('12 Kasım 2026 15:25');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('teslim edilmemiş eşyanın detayında teslim tarihi yok, bulunduğu nokta var', async ({
  page,
}) => {
  await page.getByLabel('Eşya adı').fill('termos');
  await page.getByRole('button', { name: 'Çelik termos detayını aç' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Henüz teslim edilmedi');
  const where = dialog.getByRole('region', { name: 'Eşya şu an nerede' });
  await expect(where).toContainText('Şu an burada bekliyor');
  await expect(where).toContainText('Kütüphane Danışma Bankosu');
  await expect(where).toContainText('Hafta içi 08:30–20:00');
  await expect(where).toContainText('BL-002');
});

test('aranan eşyanın detayı teslim noktalarına yönlendiriyor', async ({ page }) => {
  await page.getByLabel('Eşya adı').fill('bisiklet');
  await page.getByRole('button', { name: 'Bisiklet kilidi detayını aç' }).click();
  const where = page.getByRole('dialog').getByRole('region', { name: 'Eşya şu an nerede' });
  await expect(where).toContainText('Sahibi bu eşyayı arıyor');
  await where.getByRole('link', { name: 'Teslim noktalarını gör' }).click();
  await expect(page).toHaveURL(/#\/noktalar$/);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('kategori hapı Kategori seçimini değiştiriyor', async ({ page }) => {
  await page
    .getByRole('group', { name: 'Hızlı seçim' })
    .getByRole('button', { name: 'Elektronik' })
    .click();
  await expect(page.getByLabel('Kategori')).toHaveValue(/\d+/);
  await expect(rows(page)).toHaveCount(6);
  await page
    .getByRole('group', { name: 'Hızlı seçim' })
    .getByRole('button', { name: 'Tümü' })
    .click();
  await expect(rows(page)).toHaveCount(24);
});

test('klavye ile filtreye ve detaya ulaşılabiliyor', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'İçeriğe geç' })).toBeFocused();
  await page.getByLabel('Eşya adı').focus();
  await page.keyboard.type('kulaklık');
  await expect(rows(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Kablosuz kulaklık detayını aç' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('mobilde yatay taşma yok', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflow).toBe(false);
});

test.describe('bağlantı hatası', () => {
  test.skip(live, 'Hata senaryosu yalnızca mock modda üretilebilir');
  test.setTimeout(45000);
  test('hata mesajı ve tekrar dene', async ({ page, api }) => {
    api.fail = true;
    await page.reload();
    // supabase-js ağ hatasında 3 kez yeniden dener (1 s + 2 s + 4 s); önce yükleniyor durumu görünür.
    await expect(page.getByText('Kayıtlar yükleniyor…')).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Sunucuya ulaşılamadı', { timeout: 15000 });
    api.fail = false;
    await page.getByRole('button', { name: 'Tekrar dene' }).click();
    await expect(rows(page)).toHaveCount(24);
  });
});
