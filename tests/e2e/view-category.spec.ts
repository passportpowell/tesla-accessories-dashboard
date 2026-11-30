import { test, expect } from '@playwright/test';
import { revealVehicleCategory } from './vehicle-options';
test('rim protectors replace each other, compatible parts remain, rows stay ordered and reload is consistent', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await page
    .locator('.view-switch')
    .getByRole('button', { name: 'Wheels', exact: true })
    .click();
  const panel = page.getByRole('complementary', {
    name: 'Vehicle accessories',
  });
  await panel
    .getByRole('button', { name: 'All wheels options', exact: true })
    .click();
  const row = (id: string) => panel.locator(`article[data-product-id="${id}"]`);
  const order = await panel
    .locator('article')
    .evaluateAll((ns) => ns.map((n) => n.getAttribute('data-product-id')));
  for (const id of [
    'rim-protectors--1',
    'rim-protectors--2',
    'wheel-covers--2',
  ]) {
    await revealVehicleCategory(row(id));
    await row(id).locator('.map-select').click();
  }
  await expect(row('rim-protectors--1').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(row('rim-protectors--2').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(row('wheel-covers--2').locator('.map-select')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute('data-equipped', /wheel-covers--2/);
  expect(
    await panel
      .locator('article')
      .evaluateAll((ns) => ns.map((n) => n.getAttribute('data-product-id'))),
  ).toEqual(order);
  await page.reload();
  await page
    .locator('.view-switch')
    .getByRole('button', { name: 'Wheels', exact: true })
    .click();
  await panel
    .getByRole('button', { name: 'All wheels options', exact: true })
    .click();
  await expect(row('rim-protectors--1').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(row('rim-protectors--2').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.view-switch').getByRole('button', { name: 'Rear', exact: true }).click();
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute('data-view', 'Rear');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: '.logs/v3/camera-mobile.png' });
});
