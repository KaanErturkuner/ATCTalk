import { expect, test } from '@playwright/test';

const routes = [
  '',
  'library',
  'frequency',
  'dictation',
  'catch-the-details',
  'readback',
  'phraseology',
  'full-flight',
  'mayday-files',
  'accent-sets',
  'logbook',
];

for (const route of routes) {
  test(`#/${route} açılıyor`, async ({ page }) => {
    await page.goto(`/#/${route}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Modüller' })).toBeVisible();
  });
}

test('dil değiştirme İngilizce metni gösterir', async ({ page }) => {
  await page.goto('/#/readback');
  await page.getByRole('button', { name: 'Dil' }).click();
  await expect(page.locator('h1')).toHaveText('Readback');
  await expect(
    page.getByText('No clips with an approved transcript yet', { exact: false }),
  ).toBeVisible();
});
