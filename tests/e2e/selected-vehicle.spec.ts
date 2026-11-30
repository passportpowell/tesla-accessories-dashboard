import { test, expect, type Page } from '@playwright/test';
import { revealVehicleCategory } from './vehicle-options';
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
test('every mattress has a distinct supplier photo and fits one design at a time', async ({ page }) => {
  await page.goto('/#Car%20map');
  await view(page, 'Camping');
  const studio = page.getByTestId('vehicle-3d');
  const first = row(page, 'camping-mattresses--1');
  const second = row(page, 'camping-mattresses--2');
  await revealVehicleCategory(first);
  await expect(first.locator('img')).toHaveAttribute('src', photos['camping-mattresses--1'].src);
  await expect(second.locator('img')).toHaveAttribute('src', photos['camping-mattresses--2'].src);
  await first.locator('.map-select').click();
  await expect(studio).toHaveAttribute('data-equipped', 'camping-mattresses--1');
  await second.getByRole('button', { name: /^View location for / }).click();
  await expect(studio).toHaveAttribute('data-equipped', 'camping-mattresses--1');
  await second.locator('.map-select').click();
  await expect(studio).toHaveAttribute('data-equipped', 'camping-mattresses--2');
});

test('unverified sill stays selectable without borrowing another image or 3D model', async ({ page }) => {
  await page.goto('/#Car%20map');
  await view(page, 'Boot and sub-trunk');
  const sill = row(page, 'trunk-sill-rear-bumper-protection--1');
  await revealVehicleCategory(sill);
  await expect(sill.getByText('Exact photo unavailable')).toBeVisible();
  await expect(sill.getByText('No fitted preview')).toBeVisible();
  await sill.locator('.map-select').click();
  await expect(sill.locator('.map-select')).toHaveAttribute('aria-pressed', 'true');
  const studio = page.getByTestId('vehicle-3d');
  await expect(studio).toHaveAttribute('data-cabin-loaded', 'true');
  await expect(studio).toHaveAttribute('data-equipped', '');
});

test('mixing wheels keeps both axle designs after reload', async ({ page }) => {
  await page.goto('/#Car%20map');
  await view(page, 'Wheels');
  await panel(page).getByLabel('Mix front and rear designs').check();
  await page.getByLabel('Apply wheel design to').selectOption('front');
  await revealVehicleCategory(row(page, 'wheel-covers--1'));
  await row(page, 'wheel-covers--1').locator('.map-select').click();
  await page.getByLabel('Apply wheel design to').selectOption('rear');
  await row(page, 'wheel-covers--2').locator('.map-select').click();
  const studio = page.getByTestId('vehicle-3d');
  for (const id of ['wheel-covers--1', 'wheel-covers--2']) {
    await expect(studio).toHaveAttribute('data-equipped', new RegExp(id));
  }
  await page.reload();
  await view(page, 'Wheels');
  await expect(panel(page).getByLabel('Mix front and rear designs')).toBeChecked();
  for (const id of ['wheel-covers--1', 'wheel-covers--2']) {
    await expect(studio).toHaveAttribute('data-equipped', new RegExp(id));
  }
  await page.getByRole('button', { name: 'Remove all for this view', exact: true }).click();
  await expect(studio).toHaveAttribute('data-equipped', '');
});
