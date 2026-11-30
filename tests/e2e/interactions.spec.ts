import { test, expect } from '@playwright/test';
test('reordering, duplicate limits, dependencies, dragging and installation checklist', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForFunction(
    () => localStorage.getItem('vesper-garage.v1') !== null,
  );
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('vesper-garage.v1')!);
    saved.state.decisions = {};
    saved.state.winners = {};
    saved.state.recommendationsSeed = true;
    localStorage.setItem('vesper-garage.v1', JSON.stringify(saved));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Decisions', exact: true }).click();
  await page
    .getByRole('button', { name: 'Move S3XY Dash standalone up', exact: true })
    .click();
  await expect(page.locator('.callout')).toContainText('S3XY Dash standalone');
  await page.reload();
  await expect(page.locator('.callout')).toContainText('S3XY Dash standalone');
  await page.getByRole('button', { name: 'Restore original ranking' }).click();
  await expect(page.locator('.callout')).toContainText('S3XY Dash + Commander');
  for (const name of [
    'Teslasy T9 Instrument Cluster',
    'S3XY Dash standalone',
  ]) {
    await page
      .getByRole('button', { name: 'Details for ' + name, exact: true })
      .click();
    await page
      .getByLabel('Add to build phase')
      .selectOption('Day 1 essentials');
    await page.getByRole('button', { name: 'Close dialogue' }).click();
  }
  await page.getByLabel('Main navigation').getByRole('button', { name: 'My build', exact: true }).click();
  await expect(page.locator('.plan-card')).toHaveCount(1);
  await expect(page.locator('.plan-card')).toContainText('S3XY Dash standalone');
  await expect(page.locator('.plan-card').first()).toContainText(
    'Dependency still needed',
  );
  const handle = page.getByRole('button', {
    name: 'Drag S3XY Dash standalone',
    exact: true,
  });
  const target = page
    .locator('.plan-lane')
    .filter({ has: page.getByRole('heading', { name: 'Technology phase' }) });
  const start = await handle.boundingBox();
  const end = await target.boundingBox();
  expect(start).toBeTruthy();
  expect(end).toBeTruthy();
  await page.mouse.move(
    start!.x + start!.width / 2,
    start!.y + start!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(start!.x + 30, start!.y + 25, { steps: 5 });
  await page.mouse.move(end!.x + end!.width / 2, end!.y + 90, { steps: 20 });
  await page.mouse.up();
  await expect(page.getByLabel('Phase for S3XY Dash standalone')).toHaveValue(
    'Technology phase',
  );
  await page.waitForTimeout(100);
  await page
    .getByRole('button', { name: 'Install weekend', exact: true })
    .click();
  await page.getByLabel('Installation checklist S3XY Dash standalone').check();
  await page.reload();
  await expect(
    page.getByLabel('Installation checklist S3XY Dash standalone'),
  ).toBeChecked();
});
test('four-product comparison limit, keyboard map, and excluded variants stay blocked', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  await page
    .getByLabel('Filter category')
    .selectOption('DRIVER DISPLAY / INSTRUMENT CLUSTER');
  const compare = page
    .locator('.product-card')
    .getByRole('button', { name: /^Compare / });
  for (let i = 0; i < 5; i++) await compare.nth(i).click();
  await expect(
    page.getByRole('button', { name: 'Compare 4 options', exact: false }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toContainText('up to four');
  await page
    .getByRole('button', { name: 'Vehicle profile', exact: true })
    .click();
  await page.getByLabel('Infotainment processor').selectOption('Intel');
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  await page.getByLabel('Search catalogue').fill('Circular BSM');
  await expect(
    page.getByRole('button', { name: 'Choose winner', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Car map', exact: true }).click();
  const preset = page.locator('.view-switch').getByRole('button', {
    name: 'Roof rack',
    exact: true,
  });
  await preset.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.focus-panel h2')).toHaveText('Roof rack');
});
test('import rejects unsafe data and studio strips SVG network content', async ({
  page,
}) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('example.com')) external.push(r.url());
  });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Settings & backup', exact: true })
    .click();
  await page.locator('input[type=file]').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"app":"Not Vesper"}'),
  });
  await expect(page.getByRole('status')).toContainText('Import rejected');
  await page
    .getByRole('button', { name: 'Puddle studio', exact: true })
    .click();
  const artworkChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Upload PNG, JPG or SVG' }).click();
  await (await artworkChooser).setFiles({
    name: 'unsafe.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><script>alert(1)</script><image href="https://example.com/steal.png"/><rect width="80" height="80" fill="white" onload="alert(1)"/></svg>',
    ),
  });
  await expect(
    page.getByRole('button', { name: 'Remove artwork' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Save design', exact: true }).click();
  const saved = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('vesper-garage.v1')!).state.designs[0]
        .image,
  );
  expect(saved).toMatch(/^data:image\/png;base64,/);
  expect(external).toEqual([]);
});
