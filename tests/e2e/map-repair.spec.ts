import fs from 'node:fs';
import type { Product } from '../../src/lib/model';
const products: Product[] = JSON.parse(
  fs.readFileSync('src/data/accessories.json', 'utf8'),
);
const recommendedIds = new Set([
  'driver-display-instrument-cluster--1',
  'physical-controls-s3xy-ecosystem--1',
  'sentry-usb-storage--1',
  'floor-mats-full-liners--1',
  'front-radiator-lower-grille-protection--1',
  'hvac-upper-air-intake-protection--1',
  'mud-flaps--1',
  'jacking-installation-tools--1',
  'emergency-equipment--1',
  'main-screen-swivel--1',
  'phone-mounts--1',
  'door-warning-lights--1',
  'frunk-lighting--1',
  'trunk-lighting--1',
  'tyre-inflators--1',
  'panoramic-roof-sunshades--1',
  'personalised-puddle-lights--2',
]);
import { productsForView, vehicleViews } from '../../src/lib/vehiclePlacement';
import { test, expect, type Page } from '@playwright/test';
import { revealVehicleCategory } from './vehicle-options';
const panel = (page: Page) =>
  page.getByRole('complementary', { name: 'Vehicle accessories' });
const row = (page: Page, id: string) =>
  panel(page).locator(`article[data-product-id="${id}"]`);
async function view(page: Page, name: string) {
  await page
    .locator('.view-switch')
    .getByRole('button', { name, exact: true })
    .click();
  await panel(page)
    .getByRole('button', { name: /^All .+ options$/ })
    .click();
}
test('recommendations stay within each camera view; all 17 remain reachable', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  const allOptions = panel(page).getByRole('button', { name: 'All exterior options', exact: true });
  await expect(allOptions).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => panel(page).locator('article').count()).toBeGreaterThan(1);
  await panel(page).getByRole('button', { name: 'Recommended', exact: true }).click();
  await expect(panel(page).locator('article')).toHaveCount(1);
  await expect(panel(page).locator('article')).toHaveAttribute(
    'data-product-id',
    'mud-flaps--1',
  );
  const studio = page.getByTestId('vehicle-3d');
  await expect(studio).toHaveAttribute('data-cabin-loaded', 'true');
  const seen = new Set<string>();
  for (const v of vehicleViews) {
    await page
      .locator('.view-switch')
      .getByRole('button', { name: v, exact: true })
      .click();
    await expect(
      panel(page).getByRole('button', { name: 'Recommended', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    const expected = productsForView(products, v)
      .filter((p) => recommendedIds.has(p.id))
      .map((p) => p.id);
    const rows = panel(page).locator('article');
    expect(
      (
        await rows.evaluateAll((ns) =>
          ns.map((n) => n.getAttribute('data-product-id')!),
        )
      ).sort(),
    ).toEqual(expected.sort());
    for (const id of expected) {
      seen.add(id);
      await revealVehicleCategory(row(page, id));
      await expect(row(page, id).locator('.map-select')).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      await row(page, id)
        .getByRole('button', { name: /^View location for / })
        .click();
      await expect(row(page, id).locator('.map-select')).toHaveAttribute('aria-pressed', 'false');
      await expect(studio).toHaveAttribute('data-equipped', '');
    }
  }
  expect(seen.size).toBe(17);
  await page
    .locator('.view-switch')
    .getByRole('button', { name: 'Cabin/interior', exact: true })
    .click();
  await panel(page)
    .getByRole('button', { name: 'View all cabin options', exact: true })
    .click();
  await expect(page.getByTestId('vehicle-3d')).toBeInViewport({
    ratio: 0.95,
  });
  await expect(page).toHaveURL(/#Car%20map$/);
});
test('selecting and removing keeps grouped options in their original position', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Dashboard/centre screen');
  const r = row(page, 'physical-controls-s3xy-ecosystem--2');
  await revealVehicleCategory(r);
  await r.locator('.map-select').scrollIntoViewIfNeeded();
  const order = await panel(page)
    .locator('article')
    .evaluateAll((ns) => ns.map((n) => n.getAttribute('data-product-id')));
  const before = (await r.boundingBox())!.y;
  await r.locator('.map-select').click();
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute(
    'data-equipped',
    'physical-controls-s3xy-ecosystem--2',
  );
  expect(
    await panel(page)
      .locator('article')
      .evaluateAll((ns) => ns.map((n) => n.getAttribute('data-product-id'))),
  ).toEqual(order);
  expect(Math.abs((await r.boundingBox())!.y - before)).toBeLessThan(2);
  await r.locator('.map-select').click();
  await expect(r.locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  expect(Math.abs((await r.boundingBox())!.y - before)).toBeLessThan(2);
  await expect(page.locator('.view-switch button.active')).toHaveText(
    'Dashboard/centre screen',
  );
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute('data-equipped', '');
});
