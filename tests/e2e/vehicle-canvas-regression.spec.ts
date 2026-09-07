import { test, expect } from '@playwright/test';
import { vehicleViews } from '../../src/lib/vehiclePlacement';

test('every selectable item keeps the vehicle canvas and reports fitted or unavailable status', async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#Car%20map');
  const panel = page.getByRole('complementary', {
      name: 'Vehicle accessories',
    }),
    stage = page.getByTestId('vehicle-stage');
  const seen = new Set<string>();
  for (const view of vehicleViews) {
    await page
      .locator('.view-switch')
      .getByRole('button', { name: view, exact: true })
      .click();
    await panel.getByRole('button', { name: /^All .+ options$/ }).click();
    const ids = await panel
      .locator('article[data-product-id]')
      .evaluateAll((ns) => ns.map((n) => n.getAttribute('data-product-id')!));
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const row = panel.locator(`article[data-product-id="${id}"]`);
      await row.locator('.map-select').click();
      await expect(stage, id).toHaveAttribute('data-mode', 'vehicle');
      await expect(stage.locator('.vehicle-render'), id).toBeVisible();
      await expect(stage.locator('.actual-photo-panel'), id).toHaveCount(0);
      const rendered = stage.locator(
        `[data-fitted-product="${id}"], [data-operating-product="${id}"], [data-operating-product="${id}-strip"]`,
      );
      // Operational screen mounts animate the original screen, without a separate photo patch.
      const swivel =
        /main-screen-swivel/.test(id) &&
        (await stage.locator('[data-animation="swivel"]').count());
      if (!(await rendered.count()) && !swivel)
        await expect(
          page.locator(`[data-unrendered-product="${id}"]`),
          id,
        ).toBeVisible();
      await page
        .getByRole('button', { name: 'Remove all from vehicle', exact: true })
        .click();
      await expect(
        stage.locator(`[data-fitted-product="${id}"]`),
        id,
      ).toHaveCount(0);
    }
  }
  expect(seen.size).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

test('wheel changes stay on exterior, differ visually, replace the old design and preserve zoom', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  const stage = page.getByTestId('vehicle-stage');
  const panel = page.getByRole('complementary', {
    name: 'Vehicle accessories',
  });
  await panel
    .getByRole('button', { name: 'All exterior options', exact: true })
    .click();
  const select = async (id: string) =>
    panel.locator(`[data-product-id="${id}"] .map-select`).click();
  await select('wheel-covers--1');
  await expect(page.locator('.view-switch .active')).toHaveText(
    'Exterior side',
  );
  const first = await stage
    .locator('[data-fitted-product="wheel-covers--1"] img')
    .first()
    .getAttribute('src');
  await page.getByRole('slider', { name: 'Vehicle zoom' }).fill('1.3');
  const transform = await stage.locator('.vehicle-scene').getAttribute('style');
  await select('wheel-covers--2');
  await expect(stage).toHaveAttribute('data-mode', 'vehicle');
  await expect(stage.locator('.vehicle-scene')).toHaveAttribute(
    'style',
    transform!,
  );
  await expect(
    stage.locator('[data-fitted-product="wheel-covers--1"]'),
  ).toHaveCount(0);
  await expect(
    stage.locator('[data-fitted-product="wheel-covers--2"]'),
  ).toHaveCount(2);
  expect(
    await stage
      .locator('[data-fitted-product="wheel-covers--2"] img')
      .first()
      .getAttribute('src'),
  ).not.toBe(first);
  await page
    .getByRole('button', { name: 'Remove all from vehicle', exact: true })
    .click();
  await expect(stage.locator('[data-fitted-product]')).toHaveCount(0);
});

test('rear spoiler renders on tailgate and wrong-generation divider is explained', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  const panel = page.getByRole('complementary', {
      name: 'Vehicle accessories',
    }),
    stage = page.getByTestId('vehicle-stage');
  for (const [view, id] of [
    ['Rear', 'spoilers--1'],
    ['Frunk', 'frunk-storage--1'],
  ]) {
    await page
      .locator('.view-switch')
      .getByRole('button', { name: view, exact: true })
      .click();
    await panel.getByRole('button', { name: /^All .+ options$/ }).click();
    await panel.locator(`[data-product-id="${id}"] .map-select`).click();
    await expect(stage).toHaveAttribute('data-mode', 'vehicle');
    if (view === 'Rear') {
      await expect(stage.locator(`[data-fitted-product="${id}"]`)).toHaveCount(
        1,
      );
      await expect(stage.locator('.vehicle-render')).toHaveAttribute(
        'src',
        '/vehicle/rear-base.webp',
      );
    } else
      await expect(
        page.locator(`[data-unrendered-product="${id}"]`),
      ).toContainText('does not fit');
  }
});
