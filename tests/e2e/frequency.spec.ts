import { expect, test } from '@playwright/test';

test('Dinle ve anla: transkript cevaplardan önce görünmez', async ({ page }) => {
  await page.goto('/#/frequency');
  await expect(page.locator('h1')).toHaveText('Dinle ve anla');
  await expect(page.getByText('Transkript (cevaplardan sonra açılır)')).toHaveCount(0);
  await page.getByRole('button', { name: 'Cevapları kontrol et' }).click();
  await expect(page.getByText('Transkript (cevaplardan sonra açılır)')).toBeVisible();
});
