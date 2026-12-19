import { expect, test } from '@playwright/test';

test('Mayday Files: vaka listesi açılır ve kırılma sorusu görünür', async ({ page }) => {
  await page.goto('/#/mayday-files');
  await expect(page.locator('h1')).toHaveText(/Mayday/);
  await page.getByRole('button', { name: 'Vakayı aç' }).first().click();
  await expect(page.getByText('Sentetik, eğitim amaçlı')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kontrol et' })).toBeVisible();
});

test('Sesli readback: mod düğmesi ve model seçimi görünür', async ({ page }) => {
  await page.goto('/#/readback');
  await page.getByRole('button', { name: 'Sesli moda geç' }).click();
  await expect(page.getByRole('combobox')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kayda başla' })).toBeVisible();
});
