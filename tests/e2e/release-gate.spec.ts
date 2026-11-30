import { test, expect } from '@playwright/test';
import { revealVehicleCategory } from './vehicle-options';

const heading = (page: import('@playwright/test').Page) =>
  page.locator('h1').first();

test('direct links, malformed hashes and back/forward resolve to real pages', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#%E0%A4%A');
  await expect(heading(page)).toBeVisible();
  await expect(page.locator('.sidebar [aria-current="page"]')).toContainText(
    'Garage',
  );
  await page.goto('/#My%20build');
  await expect(page.locator('.sidebar [aria-current="page"]')).toContainText(
    'My build',
  );
  await page
    .locator('.sidebar')
    .getByRole('button', { name: 'Catalogue', exact: true })
    .click();
  await page.goBack();
  await expect(page.locator('.sidebar [aria-current="page"]')).toContainText(
    'My build',
  );
  await page.goForward();
  await expect(page.locator('.sidebar [aria-current="page"]')).toContainText(
    'Catalogue',
  );
  expect(errors).toEqual([]);
});

test('an unreadable saved garage is kept until the owner decides', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('vesper-garage.v1', '{broken');
  });
  await page.reload();
  const banner = page.locator('.recovery-warning');
  await expect(banner).toBeVisible();
  // An ordinary preference change must not overwrite the stored payload.
  await page.getByRole('button', { name: /Collapse navigation/ }).click();
  expect(
    await page.evaluate(() => localStorage.getItem('vesper-garage.v1')),
  ).toBe('{broken');
  expect(
    await page.evaluate(() =>
      localStorage.getItem('vesper-garage.v1.recovery'),
    ),
  ).toBe('{broken');
  await banner.getByRole('button', { name: 'Start fresh' }).click();
  await expect(banner).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('vesper-garage.v1')))
    .toContain('"app":"Vesper Garage"');
  await page.evaluate(() => localStorage.clear());
});

test('Garage and Car map open directly in the interactive studio', async ({ page }) => {
  const studio = page.getByTestId('vehicle-3d');
  const mudFlaps = page.getByRole('complementary', { name: 'Vehicle accessories' })
    .locator('[data-product-id="mud-flaps--1"] .map-select');
  for (const url of ['/', '/#Car%20map']) {
    await page.goto(url);
    await expect(page.getByTestId('vehicle-stage')).toHaveCount(0);
    await expect(studio).toHaveAttribute('data-cabin-loaded', 'true');
    await expect(studio.locator('canvas')).toBeVisible();
    await revealVehicleCategory(mudFlaps);
    await mudFlaps.click();
    await expect(studio).toHaveAttribute('data-equipped', 'mud-flaps--1');
    await mudFlaps.click();
    await expect(studio).toHaveAttribute('data-equipped', '');
  }
});

test('accessory categories start collapsed and toggle independently', async ({ page }) => {
  const panel = page.getByRole('complementary', { name: 'Vehicle accessories' });
  const groups = panel.locator('details.option-group');
  await page.goto('/#Car%20map');
  await expect(groups.first()).toBeVisible();
  await expect(panel.locator('details.option-group[open]')).toHaveCount(0);
  await page.locator('.view-switch').getByRole('button', { name: 'Wheels', exact: true }).click();
  const covers = groups.filter({ has: page.getByText('Wheel Covers', { exact: true }) });
  const rims = groups.filter({ has: page.getByText('Rim Protectors', { exact: true }) });
  await expect(covers.locator('article').first()).toBeHidden();
  await covers.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(covers.locator('article').first()).toBeVisible();
  await expect(rims.locator('article').first()).toBeHidden();
  await rims.locator('summary').click();
  await expect(rims.locator('article').first()).toBeVisible();
  await covers.locator('summary').click();
  await expect(covers.locator('article').first()).toBeHidden();
  await expect(rims.locator('article').first()).toBeVisible();
  await page.reload();
  await expect(groups.first()).toBeVisible();
  await expect(panel.locator('details.option-group[open]')).toHaveCount(0);
});

test('HaloDisc offers verified finishes and remembers the selection', async ({ page }) => {
  await page.goto('/#Car%20map');
  await expect(page.getByLabel('Select theme')).toHaveValue('Slate Studio');
  await page.locator('.view-switch').getByRole('button', { name: 'Wheels', exact: true }).click();
  const product = page.locator('[data-product-id="wheel-covers--2"]');
  const finish = product.getByRole('combobox', { name: 'Finish for HALOBLK HALODISC 2' });
  const cap = product.getByRole('combobox', { name: 'Centre cap for HALOBLK HALODISC 2' });
  await revealVehicleCategory(product);
  await expect(finish.locator('option')).toHaveText(['RTP black', 'RTP white']);
  await finish.selectOption('white');
  await cap.selectOption('metallic-red');
  await expect(product.locator('img')).toHaveAttribute('src', '/product-images/finishes/wheel-covers--2--white.webp');
  await expect(product.locator('.map-select')).toHaveAttribute('aria-pressed', 'false');
  await product.locator('.map-select').click();
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute('data-equipped', 'wheel-covers--2');
  await page.reload();
  await page.locator('.view-switch').getByRole('button', { name: 'Wheels', exact: true }).click();
  await revealVehicleCategory(product);
  await expect(finish).toHaveValue('white');
  await expect(cap).toHaveValue('metallic-red');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Search vehicle options').fill('HALODISC');
  await cap.selectOption('metallic-blue');
  await product.locator('.map-select').click();
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute('data-equipped', '');
});

test('phone layout supports comparing products and saving a winner', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  for (const hash of ['', '#Catalogue', '#My%20build']) {
    await page.goto('/' + hash);
    await expect(heading(page)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  }
  const bar = page.getByRole('navigation', { name: 'Quick navigation' });
  await expect(bar).toBeVisible();
  await bar.getByRole('button', { name: 'Catalogue' }).click();
  await expect(page).toHaveURL(/#Catalogue$/);
  await page.getByLabel('Search catalogue').fill('S3XY Dash');
  await page.getByRole('button', { name: 'Compare S3XY Dash + Commander', exact: true }).click();
  await page.getByRole('button', { name: 'Compare S3XY Dash standalone', exact: true }).click();
  const compareButton = bar.getByRole('button', { name: 'Compare 2' });
  await compareButton.click();
  const comparison = page.getByRole('dialog', { name: 'Compare your options · 2/4' });
  await expect(comparison.getByRole('rowheader', { name: 'Exact fitment' })).toBeVisible();
  await comparison.getByRole('region', { name: 'Product comparison' }).focus();
  await expect(comparison.getByRole('region', { name: 'Product comparison' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(compareButton).toBeFocused();
  await compareButton.click();
  await comparison.getByRole('button', { name: 'Choose winner' }).first().click();
  await comparison.getByRole('button', { name: 'Close dialogue' }).click();
  await bar.getByRole('button', { name: 'My build' }).click();
  await expect(page.getByLabel('Phase for S3XY Dash + Commander')).toBeVisible();
  await context.close();
});
