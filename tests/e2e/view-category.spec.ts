import { test, expect } from '@playwright/test';
test('wheel zoom can reach full car and camera can rotate through actual exterior angles', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await page
    .locator('.view-switch')
    .getByRole('button', { name: 'Wheels', exact: true })
    .click();
  const scene = page.locator('.vehicle-scene');
  await expect(scene).toHaveAttribute('style', /scale\(1.9\)/);
  await page.getByLabel('Vehicle zoom').focus();
  await page.keyboard.press('Home');
  await expect(scene).toHaveAttribute('style', /scale\(1\)/);
  await page.getByRole('button', { name: 'Front wheel', exact: true }).click();
  await page
    .getByRole('button', { name: 'Zoom out to full view', exact: true })
    .click();
  await expect(scene).toHaveAttribute('style', /scale\(1\)/);
  await page
    .getByRole('button', { name: 'Rotate camera right', exact: true })
    .click();
  await expect(page.getByTestId('vehicle-stage')).toHaveAttribute(
    'data-scene',
    'rear',
  );
  await page
    .getByRole('button', { name: 'Rotate camera left', exact: true })
    .click();
  await expect(page.getByTestId('vehicle-stage')).toHaveAttribute(
    'data-scene',
    'exterior',
  );
  await page
    .getByRole('button', { name: 'Rotate camera left', exact: true })
    .click();
  await expect(page.getByTestId('vehicle-stage')).toHaveAttribute(
    'data-scene',
    'front',
  );
  await page.screenshot({ path: '.logs/v3/camera-navigation.png' });
});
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
  ])
    await row(id).locator('.map-select').click();
  await expect(row('rim-protectors--1').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(row('rim-protectors--2').locator('.map-select')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(
    page.getByTestId('selected-vehicle-products').locator('.selection-chip'),
  ).toHaveCount(2);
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
  await page
    .getByRole('button', { name: 'Zoom out to full view', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Rotate camera right', exact: true })
    .click();
  await expect(page.getByTestId('vehicle-stage')).toHaveAttribute(
    'data-scene',
    'rear',
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: '.logs/v3/camera-mobile.png' });
});
