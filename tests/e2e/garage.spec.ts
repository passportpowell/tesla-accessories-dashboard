import { test, expect } from '@playwright/test';
test('profile → compare → winner → build → persistence → backup', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Vehicle profile', exact: true })
    .click();
  await page.getByLabel('Infotainment processor').selectOption('AMD Ryzen');
  await page.getByLabel('Autopilot hardware').selectOption('HW4');
  await page.getByLabel('Wheel size (inches)').selectOption('19');
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  await page.getByLabel('Search catalogue').fill('S3XY Dash');
  await page
    .getByRole('button', { name: 'Compare S3XY Dash + Commander', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Compare S3XY Dash standalone', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Compare 2 options', exact: false })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('heading', { name: 'Compare your options · 2/4' }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Choose winner' }).first().click();
  await dialog.getByRole('button', { name: 'Close dialogue' }).click();
  await page
    .getByRole('button', {
      name: 'Details for S3XY Dash + Commander',
      exact: true,
    })
    .click();
  await page.getByLabel('Add to build phase').selectOption('Technology phase');
  await page
    .getByLabel('Private notes')
    .fill('Check exact connector before ordering.');
  await page.getByRole('button', { name: 'Close dialogue' }).click();
  await page.getByLabel('Main navigation').getByRole('button', { name: 'My build', exact: true }).click();
  await expect(page.getByLabel('Phase for S3XY Dash + Commander')).toHaveValue(
    'Technology phase',
  );
  await page.reload();
  await expect(page.getByLabel('Phase for S3XY Dash + Commander')).toHaveValue(
    'Technology phase',
  );
  await page
    .getByRole('button', { name: 'Settings & backup', exact: true })
    .click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export all data to JSON' }).click();
  const backup = await download;
  const path = await backup.path();
  expect(path).toBeTruthy();
  await page.getByRole('button', { name: 'Reset only user decisions' }).click();
  await page.getByRole('button', { name: 'Confirm reset' }).click();
  await page.locator('input[type=file]').setInputFiles(path!);
  await expect(page.getByRole('dialog')).toContainText('1 winners');
  await page
    .getByRole('button', { name: 'Restore backup', exact: true })
    .click();
  await page.getByLabel('Main navigation').getByRole('button', { name: 'My build', exact: true }).click();
  await expect(page.getByLabel('Phase for S3XY Dash + Commander')).toHaveValue(
    'Technology phase',
  );
  expect(errors).toEqual([]);
});
test('studio is local, saves designs and exports PNG; every section renders', async ({
  page,
}) => {
  const errors: string[] = [];
  const remote: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    if (
      !req.url().startsWith('http://127.0.0.1:') &&
      !req.url().startsWith('data:') &&
      !req.url().startsWith('blob:')
    )
      remote.push(req.url());
  });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Puddle studio', exact: true })
    .click();
  await page.getByLabel('Custom text').fill('NIGHT DRIVE');
  await page.getByLabel('Output simulation').selectOption('Two-colour');
  await page.getByRole('button', { name: 'Wet pavement' }).click();
  await page.getByRole('button', { name: 'Right door' }).click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'local.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><path fill="white" d="M10 10h180v80H10z"/></svg>',
    ),
  });
  await expect(
    page.getByRole('button', { name: 'Remove artwork' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Save design', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PNG preview' }).click();
  expect((await download).suggestedFilename()).toBe(
    'vesper-puddle-preview.png',
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'qa/studio-desktop.png', fullPage: true });
  await page.reload();
  await page
    .getByRole('button', { name: 'My first projection', exact: true })
    .click();
  await expect(page.getByLabel('Custom text')).toHaveValue('NIGHT DRIVE');
  for (const nav of [
    'Garage',
    'Vehicle profile',
    'Car map',
    'Catalogue',
    'Decisions',
    'My build',
    'Relationships',
    'Install weekend',
    'Build DNA',
    'Research queue',
    'Excluded',
    'Settings & backup',
  ]) {
    await page.getByRole('button', { name: nav, exact: true }).click();
    await expect(page.locator('main h1')).toBeVisible();
  }
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});
test('responsive themes and studio camera presets', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h1')).toHaveText('Your next chapter.');
  await page.screenshot({ path: 'qa/garage-1920.png', fullPage: true });
  await page.getByRole('button', { name: 'Car map', exact: true }).click();
  await page
    .locator('.view-switch')
    .getByRole('button', { name: 'Doors', exact: true })
    .click();
  await expect(page.locator('.focus-panel h2')).toHaveText('Doors');
  await page
    .getByRole('button', { name: 'Cabin/interior', exact: true })
    .click();
  await page.screenshot({ path: 'qa/cabin-1920.png', fullPage: true });
  await page.getByLabel('Select theme').selectOption('Pearl Studio');
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Garage', exact: true }).click();
  await page.setViewportSize({ width: 2560, height: 1440 });
  await page.screenshot({ path: 'qa/pearl-2560.png', fullPage: true });
  await page.getByLabel('Select theme').selectOption('Electric Touring');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'qa/mobile-390.png', fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.reload();
  await expect(page.getByLabel('Select theme')).toHaveValue('Electric Touring');
});
