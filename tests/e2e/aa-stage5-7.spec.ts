import { expect, test } from '@playwright/test';

test('Logbook boş durumda açılır ve yedek butonları var', async ({ page }) => {
  await page.goto('/#/logbook');
  await expect(page.locator('h1')).toHaveText('Pano');
  await expect(page.getByText('Henüz deneme yok.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Yedeği dışa aktar' })).toBeVisible();
});

test('Full Flight: üç senaryo listelenir ve başlar', async ({ page }) => {
  await page.goto('/#/full-flight');
  await expect(page.getByRole('button', { name: 'Başla' })).toHaveCount(3);
  await page.getByRole('button', { name: 'Başla' }).first().click();
  await expect(page.getByText(/1 \/ 5/)).toBeVisible();
});

test('Accent Sets: bölge seçilince set açılır', async ({ page }) => {
  await page.goto('/#/accent-sets');
  await page.getByRole('button', { name: /Kuzey Amerika/ }).click();
  await expect(page.getByText('Bölge seti: Kuzey Amerika')).toBeVisible();
});
