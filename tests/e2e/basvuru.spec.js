import { expect, live, test } from './fixtures.js';

// Gönderim testleri canlı veritabanına kayıt bırakmasın diye yalnızca mock modda çalışır.
test.skip(live, 'Başvuru gönderimi yalnızca mock modda test edilir');

test('kayıp bildirimi: eksik alanda uyarı, gönderince numara ve olası eşleşmeler', async ({
  page,
  api: _api,
  consoleErrors,
}) => {
  await page.goto('/#/kayip');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kayıp bildir');
  await page.getByRole('button', { name: 'Kayıp bildirimini gönder' }).click();
  await expect(page.getByRole('alert')).toHaveText('Eşyanın adını yaz (en az 2 karakter).');

  await page.getByLabel('Ne kaybettin?').fill('Kablosuz şarj aleti');
  await page.getByLabel('Kategori').selectOption({ label: 'Elektronik' });
  await page.getByLabel('Ne zaman kaybettin?').fill('2026-11-01');
  await page
    .getByLabel('Nerede kaybettin?')
    .selectOption({ label: 'Öğrenci kafeteryası · Sosyal Tesis' });
  await page.getByRole('button', { name: 'Kayıp bildirimini gönder' }).click();
  await expect(page.getByRole('alert')).toHaveText('Kayıp bildirimi için e-posta gerekli.');

  await page.getByLabel('E-posta').fill('ogrenci@example.test');
  await page.getByRole('button', { name: 'Kayıp bildirimini gönder' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Bildirimin alındı' })).toContainText(
    'B-0042'
  );
  const matches = page.getByRole('region', { name: 'Olası eşleşmeler' });
  await expect(matches).toContainText('Telefon şarj adaptörü');
  await expect(matches).toContainText('Ana Giriş Güvenlik Noktası');
  expect(consoleErrors).toEqual([]);
});

test('buldum: teslim noktası seçmeden gönderilemiyor, seçince numara veriliyor', async ({
  page,
  api: _api,
}) => {
  await page.goto('/#/buldum');
  await page.getByLabel('Ne buldun?').fill('Mavi şemsiye');
  await page.getByLabel('Kategori').selectOption({ label: 'Giyim ve aksesuar' });
  await page.getByLabel('Nerede buldun?').selectOption({ label: 'Bahçe · Merkez Avlu' });
  await page.getByRole('button', { name: 'Bildirimi gönder' }).click();
  await expect(page.getByRole('alert')).toHaveText('Eşyayı bıraktığın teslim noktasını seç.');
  await page.getByLabel('Hangi teslim noktasına bıraktın?').selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Bildirimi gönder' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Bildirimin alındı' })).toContainText(
    'B-0042'
  );
});

test('"Bu benim": talep numarası ve gidilecek nokta gösteriliyor', async ({ page, api: _api }) => {
  await page.goto('/');
  await page.getByLabel('Eşya adı').fill('termos');
  await page.getByRole('button', { name: 'Çelik termos detayını aç' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Bu benim' }).click();
  await dialog.getByRole('button', { name: 'Talebi gönder' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Geçerli bir e-posta yaz.');
  await dialog.getByLabel('E-posta').fill('sahip@example.test');
  await dialog.getByLabel('Eşyanı tarif et').fill('Yeşil, kapağında çizik var');
  await dialog.getByRole('button', { name: 'Talebi gönder' }).click();
  const ok = dialog.getByRole('status');
  await expect(ok).toContainText('Talebin alındı: T-0007');
  await expect(ok).toContainText('Kütüphane Danışma Bankosu');
});

test('teslim edilmiş eşyada "Bu benim" yok', async ({ page, api: _api }) => {
  await page.goto('/');
  await page.getByLabel('Eşya adı').fill('gözlük');
  await page.getByRole('button', { name: 'Numaralı gözlük detayını aç' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Bu benim' })).toHaveCount(0);
});

test('görevli paneli oturum olmadan açılmıyor', async ({ page, api: _api }) => {
  await page.goto('/#/panel');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Görevli paneli');
  await expect(page.getByText('Bu sayfa için görevli girişi gerekli.')).toBeVisible();
});
