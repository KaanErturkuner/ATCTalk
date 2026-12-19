import { expect, test } from '@playwright/test';

test('Logbook boş durumda açılır ve yedek butonları var', async ({ page }) => {
  await page.goto('/#/logbook');
  await expect(page.locator('h1')).toHaveText('Pano');
  await expect(page.getByText('Henüz deneme yok.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Yedeği dışa aktar' })).toBeVisible();
});

test('Aksan setleri: yalnızca Kuzey Amerika', async ({ page }) => {
  await page.goto('/#/accent-sets');
  await expect(page.getByRole('button', { name: /Kuzey Amerika/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Orta Doğu/ })).toHaveCount(0);
});
