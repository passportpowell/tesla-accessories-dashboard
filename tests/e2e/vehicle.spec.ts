import { test, expect } from '@playwright/test';
test('mobile studio canvas and keyboard-accessible camera presets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#Car%20map');
  const studio = page.getByTestId('vehicle-3d');
  await expect(studio.locator('canvas')).toBeVisible();
  const preset = page.locator('.view-switch').getByRole('button', { name: 'Roof rack', exact: true });
  await preset.focus();
  await page.keyboard.press('Enter');
  await expect(studio).toHaveAttribute('data-view', 'Roof rack');
  await expect(page.locator('.focus-panel h2')).toHaveText('Roof rack');
  await expect(page.getByRole('button', { name: 'Full vehicle', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('image lightbox zoom, Escape and nested detail image', async ({
  page,
}) => {
  await page.goto('/#Catalogue');
  await page.getByLabel('Search catalogue').fill('Carlinkit');
  await page
    .getByRole('button', { name: 'Enlarge photo of Carlinkit T2C' })
    .click();
  const box = page.getByRole('dialog');
  await expect(box.locator('.product-lightbox')).toBeVisible();
  await box.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(box.locator('.product-lightbox')).toHaveClass(/is-zoomed/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Details for Carlinkit T2C', exact: true })
    .click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Enlarge photo of Carlinkit T2C' })
    .click();
  await expect(page.locator('dialog[open]')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(1);
});
