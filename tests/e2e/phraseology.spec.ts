import { expect, test } from '@playwright/test';

test('Frazeoloji: kart çevrilir, Bildim/Bilmedim görünür', async ({ page }) => {
  await page.goto('/#/phraseology');
  await expect(page.locator('h1')).toHaveText('Frazeoloji');
  await page.getByRole('button', { name: 'Kartı çevir' }).click();
  await expect(page.getByRole('button', { name: 'Bildim' })).toBeVisible();
  await page.getByRole('button', { name: 'Bildim' }).click();
  await expect(page.getByRole('button', { name: 'Kartı çevir' })).toBeVisible();
});
