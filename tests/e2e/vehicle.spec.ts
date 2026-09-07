import { test, expect } from '@playwright/test';
test('empty vehicle photos, zoom and keyboard hotspots', async ({ page }) => {
  await page.goto('/#Car%20map');
  const stage = page.getByTestId('vehicle-stage');
  await expect
    .poll(() =>
      stage
        .locator('img')
        .first()
        .evaluate((e: HTMLImageElement) => e.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page
    .getByRole('button', { name: 'Explore Roof rack', exact: true })
    .focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.focus-panel h2')).toHaveText('Roof rack');
  await page.getByRole('slider', { name: 'Vehicle zoom' }).fill('1.5');
  await expect(stage.locator('.vehicle-scene')).toHaveAttribute(
    'style',
    /scale\(2\.325/,
  );
  await page.screenshot({ path: '.logs/vehicle-exterior.png' });
  await page
    .getByRole('button', { name: 'Cabin/interior', exact: true })
    .click();
  await expect(stage.locator('img').first()).toHaveAttribute(
    'src',
    '/vehicle/interior-base.webp',
  );
  await expect(page.locator('.focus-panel h2')).toHaveText('Cabin');
  await page.screenshot({ path: '.logs/vehicle-interior.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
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
