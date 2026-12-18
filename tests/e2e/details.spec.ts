import { expect, test } from '@playwright/test';

test('Detayı yakala: sorulara geçiş ve sayaç', async ({ page }) => {
  await page.goto('/#/catch-the-details');
  await expect(page.locator('h1')).toHaveText('Detayı yakala');
  await page.getByRole('button', { name: 'Sorulara geç' }).click();
  await expect(page.getByText(/Soru 1 \/ \d+/)).toBeVisible();
  await expect(page.getByText(/Kalan süre: 1[0-5]s/)).toBeVisible();
});
