import { expect, test } from '@playwright/test';

test('Mayday Files: onaylı vakalarla sayfa açılır', async ({ page }) => {
  await page.goto('/#/mayday-files');
  await expect(page.locator('h1')).toHaveText(/Mayday/);
  await expect(page.getByText('Mayday vakaları henüz onaylanmadı', { exact: false })).toHaveCount(
    0,
  );
});

test('Tam uçuş: rastgele uçuş başlar ve adım sayısı görünür', async ({ page }) => {
  await page.goto('/#/full-flight');
  await page.getByRole('button', { name: 'Tam uçuşa başla' }).click();
  await expect(page.getByText(/adım 1 \/ 5/)).toBeVisible();
  await expect(page.getByText('Beklenen pilot cevabı', { exact: false })).toHaveCount(0);
});

test('Sesli readback: mod düğmesi ve model seçimi görünür', async ({ page }) => {
  await page.goto('/#/readback');
  await page.getByRole('button', { name: 'Sesli moda geç' }).click();
  await expect(page.getByRole('combobox', { name: /Model/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kayda başla' })).toBeVisible();
});
