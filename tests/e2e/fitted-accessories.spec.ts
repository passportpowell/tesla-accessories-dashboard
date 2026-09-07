import { test, expect, type Page } from '@playwright/test';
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
test('exact CTRL and Shortcut designs occupy one under-screen slot', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Dashboard/centre screen');
  const stage = page.getByTestId('vehicle-stage');
  for (const id of [
    'physical-controls-s3xy-ecosystem--6',
    'physical-controls-s3xy-ecosystem--7',
  ]) {
    await row(page, id).locator('.map-select').click();
    const fitted = stage.locator(`[data-fitted-product="${id}"] img`);
    await expect(fitted).toBeVisible();
    const box = await fitted.boundingBox();
    expect(box).not.toBeNull();
    await expect(row(page, id).locator('.map-select')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
  await expect(
    stage.locator(
      '[data-fitted-product="physical-controls-s3xy-ecosystem--6"]',
    ),
  ).toHaveCount(0);
  await expect(
    row(page, 'physical-controls-s3xy-ecosystem--6').locator('.map-select'),
  ).toHaveAttribute('aria-pressed', 'false');
  await expect(
    stage.locator(
      '[data-fitted-product="physical-controls-s3xy-ecosystem--7"] img',
    ),
  ).toHaveAttribute(
    'src',
    '/product-images/v5/physical-controls-s3xy-ecosystem--7.webp',
  );
  await page.reload();
  await view(page, 'Dashboard/centre screen');
  await expect(
    row(page, 'physical-controls-s3xy-ecosystem--7').locator('.map-select'),
  ).toHaveAttribute('aria-pressed', 'true');
});
test('swivel and blind-spot previews repeat beyond the first cycle, pause and resume', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Dashboard/centre screen');
  for (const id of ['main-screen-swivel--1', 'blind-spot-monitoring--1'])
    await row(page, id).locator('.map-select').click();
  const loops = page.locator('.swivel-loop,.bsm-loop');
  await expect(loops).toHaveCount(2);
  expect(
    await loops.evaluateAll((ns) =>
      ns.every(
        (n) => getComputedStyle(n).animationIterationCount === 'infinite',
      ),
    ),
  ).toBe(true);
  await page.waitForTimeout(7400);
  expect(
    await loops.evaluateAll((ns) =>
      ns.every(
        (n) =>
          (n.getAnimations()[0].effect!.getComputedTiming().currentIteration ||
            0) >= 1,
      ),
    ),
  ).toBe(true);
  await page
    .getByRole('button', { name: 'Pause or resume accessory animations' })
    .click();
  expect(
    await loops.evaluateAll((ns) =>
      ns.every((n) => getComputedStyle(n).animationPlayState === 'paused'),
    ),
  ).toBe(true);
  await page
    .getByRole('button', { name: 'Pause or resume accessory animations' })
    .click();
  expect(
    await loops.evaluateAll((ns) =>
      ns.every((n) => getComputedStyle(n).animationPlayState === 'running'),
    ),
  ).toBe(true);
  await row(page, 'main-screen-swivel--1').locator('.map-select').click();
  await expect(page.locator('.swivel-loop')).toHaveCount(0);
});
test('selected compartment and door lights loop and disappear when removed', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  for (const [v, id] of [
    ['Frunk', 'frunk-lighting--1'],
    ['Boot and sub-trunk', 'trunk-lighting--1'],
    ['Doors', 'door-warning-lights--1'],
  ]) {
    await view(page, v);
    await row(page, id).locator('.map-select').click();
    const effect = page.locator(`[data-operating-product="${id}"]`);
    await expect(effect).toHaveCount(1);
    expect(
      await effect.evaluate((n) => getComputedStyle(n).animationIterationCount),
    ).toBe('infinite');
    await row(page, id).locator('.map-select').click();
    await expect(effect).toHaveCount(0);
  }
});
test('dashcam remains in frame, interior pans and rotates to rear seats and open storage', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Dashboard/centre screen');
  await row(page, 'infotainment-carplay-data--9')
    .locator('.map-select')
    .click();
  await expect(
    page.locator('[data-fitted-product="infotainment-carplay-data--9"]'),
  ).toBeVisible();
  const t = await page.locator('.vehicle-scene').getAttribute('style');
  expect(t).toContain('scale(1)');
  await page
    .getByRole('button', { name: 'Pan interior left', exact: true })
    .click();
  expect(await page.locator('.vehicle-scene').getAttribute('style')).not.toBe(
    t,
  );
  await page
    .getByRole('button', { name: 'Look at rear seats', exact: true })
    .click();
  await expect(page.locator('.vehicle-render')).toHaveAttribute(
    'src',
    '/vehicle/v5/rear-cabin.webp',
  );
  await page
    .getByRole('button', { name: 'Rotate camera right', exact: true })
    .click();
  await expect(page.locator('.view-switch .active')).toHaveText('Roof');
  await page
    .getByRole('button', { name: 'Open glovebox & console', exact: true })
    .click();
  await expect(page.locator('.vehicle-render')).toHaveAttribute(
    'src',
    '/vehicle/v5/open-storage.webp',
  );
  await panel(page)
    .getByRole('button', { name: /^All .+ options$/ })
    .click();
  await row(page, 'hidden-cabin-storage--4').locator('.map-select').click();
  await expect(
    page.locator('[data-location-product="hidden-cabin-storage--4"]'),
  ).toHaveAttribute('aria-label', 'Inside the open glovebox');
});
test('rear seat cover uses separate supplier finishes and a clipped rear installation view', async ({
  page,
}) => {
  await page.goto('/#Car%20map');
  await view(page, 'Rear seats');
  await row(page, 'full-seat-protection--1').locator('.map-select').click();
  await expect(page.getByTestId('vehicle-stage')).toHaveAttribute(
    'data-mode',
    'vehicle',
  );
  await page
    .getByRole('button', { name: 'Actual product photo', exact: true })
    .click();
  const crop = page.locator('.actual-photo-panel .supplier-photo-crop');
  await expect(crop).toHaveAttribute('viewBox', '420 409 363 378');
  const finish = page.getByLabel('Product finish');
  await finish.selectOption('white');
  await expect(crop.locator('image')).toHaveAttribute(
    'href',
    '/product-images/v5/full-seat-protection--1-white.webp',
  );
  await finish.selectOption('red');
  await expect(crop.locator('image')).toHaveAttribute(
    'href',
    '/product-images/v5/full-seat-protection--1-red.webp',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(crop).toBeVisible();
  await page.screenshot({ path: '.logs/v5-seat-red-mobile.png' });
  await page.reload();
  await view(page, 'Rear seats');
  await row(page, 'full-seat-protection--1')
    .getByRole('button', { name: /^Preview / })
    .click();
  await expect(page.getByLabel('Product finish')).toHaveValue('red');
});
