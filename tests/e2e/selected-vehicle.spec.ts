import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
const photos = JSON.parse(
  fs.readFileSync('src/data/product-images.json', 'utf8'),
);
const panel = (p: Page) =>
  p.getByRole('complementary', { name: 'Vehicle accessories' });
const row = (p: Page, id: string) =>
  panel(p).locator(`article[data-product-id="${id}"]`);
async function view(p: Page, name: string) {
  await p
    .locator('.view-switch')
    .getByRole('button', { name, exact: true })
    .click();
  await panel(p)
    .getByRole('button', { name: /^All .+ options$/ })
    .click();
}
test('fresh canvas, scoped clear, whole vehicle clear and reload', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await expect(page.locator('.selection-chip')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Remove all from vehicle', exact: true }),
  ).toBeDisabled();
  await view(page, 'Exterior side');
  await row(page, 'mirror-caps--1').locator('.map-select').click();
  await view(page, 'Frunk');
  await row(page, 'frunk-lighting--1').locator('.map-select').click();
  await page
    .getByRole('button', { name: 'Remove all in this view', exact: true })
    .click();
  await expect(page.locator('.selection-chip')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Remove all from vehicle', exact: true }),
  ).toBeEnabled();
  await page.reload();
  await view(page, 'Exterior side');
  await expect(
    row(page, 'mirror-caps--1').locator('.map-select'),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Remove all from vehicle', exact: true })
    .click();
  await page.reload();
  await expect(page.locator('.selection-chip')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Remove all from vehicle', exact: true }),
  ).toBeDisabled();
});
test('each mattress shows its actual design and comparisons do not add products', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Camping');
  const stage = page.getByTestId('vehicle-stage');
  for (const id of ['camping-mattresses--1', 'camping-mattresses--2']) {
    await row(page, id).locator('.map-select').click();
    await expect(stage).toHaveAttribute('data-mode', 'vehicle');
    await expect(stage.locator(`[data-fitted-product="${id}"]`)).toHaveCount(1);
    await page
      .getByRole('button', { name: 'Actual product photo', exact: true })
      .click();
    const photo = (
      photos as Record<
        string,
        { src: string; installationImage?: { src: string } }
      >
    )[id];
    await expect(stage.locator('.actual-photo-panel img')).toHaveAttribute(
      'src',
      photo.installationImage?.src || photo.src,
    );
    await expect(page.locator('.selection-chip')).toHaveCount(1);
  }
  await page
    .getByRole('button', { name: 'Compare designs', exact: true })
    .click();
  await expect(stage.locator('.actual-photo-panel')).toHaveCount(2);
  const sources = await stage
    .locator('.actual-photo-panel img')
    .evaluateAll((ns) => ns.map((n) => n.getAttribute('src')));
  expect(new Set(sources).size).toBe(2);
  await expect(page.locator('.selection-chip')).toHaveCount(1);
  await expect(
    page.getByRole('button', { name: 'Return to vehicle map', exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: '.logs/v4-comparison.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(stage.locator('.actual-photo-panel img').first()).toBeVisible();
  expect(
    (await stage
      .locator('.actual-photo-panel .photo-open')
      .first()
      .boundingBox())!.height,
  ).toBeGreaterThan(140);
  await stage.screenshot({ path: '.logs/v4-comparison-mobile.png' });
});
test('unverified sill never borrows another product image; clean boot stays coherent', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Boot and sub-trunk');
  const stage = page.getByTestId('vehicle-stage');
  await expect(stage.locator('.vehicle-render')).toHaveAttribute(
    'src',
    '/vehicle/v4/trunk-clean.webp',
  );
  await expect(stage.locator('[data-layer]')).toHaveCount(0);
  await row(page, 'trunk-sill-rear-bumper-protection--1')
    .locator('.map-select')
    .click();
  await expect(
    stage.locator(
      '[data-location-product="trunk-sill-rear-bumper-protection--1"]',
    ),
  ).toBeVisible();
  await expect(page.locator('.fitting-location-summary').first()).toContainText(
    'Exact design unresolved',
  );
  await expect(stage.locator('.actual-photo-panel img')).toHaveCount(0);
  await expect(stage.locator('.vehicle-render')).toHaveAttribute(
    'src',
    '/vehicle/v4/trunk-clean.webp',
  );
});
test('mixing wheels keeps axle selections and exact photographs distinct', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Wheels');
  await panel(page).getByLabel('Mix front and rear designs').check();
  await page.getByLabel('Apply wheel design to').selectOption('front');
  await row(page, 'wheel-covers--1').locator('.map-select').click();
  await page.getByLabel('Apply wheel design to').selectOption('rear');
  await row(page, 'wheel-covers--2').locator('.map-select').click();
  await expect(
    page
      .getByTestId('vehicle-stage')
      .locator('[data-fitted-product][data-axle]'),
  ).toHaveCount(2);
  await expect(page.locator('.selection-chip')).toHaveCount(2);
  await page.reload();
  await view(page, 'Wheels');
  await expect(
    panel(page).getByLabel('Mix front and rear designs'),
  ).toBeChecked();
  await expect(page.locator('.selection-chip')).toHaveCount(2);
  await page
    .getByRole('button', { name: 'Remove all in this view', exact: true })
    .click();
  await expect(page.locator('.selection-chip')).toHaveCount(0);
});
