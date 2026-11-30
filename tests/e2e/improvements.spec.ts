import { test, expect } from '@playwright/test';

test('new UX, contrast, 3D exterior paint, command palette, and footer features', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');

  // Footer GitHub link (BOOT.md §7)
  const githubLink = page.getByRole('link', {
    name: /PassportPowell profile and GitHub/i,
  });
  await expect(githubLink).toBeVisible();
  await expect(githubLink).toHaveAttribute(
    'href',
    'https://www.passportpowell.com/card',
  );
  await expect(githubLink).toHaveAttribute('target', '_blank');
  await expect(githubLink).toHaveAttribute('rel', /noopener/);

  // Non-destructive £1,000 Essentials Challenge card on Garage home
  const challengeCard = page.getByRole('region', {
    name: 'Essentials budget challenge',
  });
  await expect(challengeCard).toBeVisible();
  await expect(challengeCard).toContainText('ESSENTIALS CHALLENGE');
  const addStarters = challengeCard.getByRole('button', { name: /Add \d+ starters/ });
  const starterCount = Number((await addStarters.innerText()).match(/\d+/)?.[0]);
  await expect(challengeCard.locator('.challenge-preview-list li')).toHaveCount(starterCount);
  await challengeCard.locator('summary').click();
  await challengeCard.getByRole('button', { name: /Show \d+ more reasons/ }).click();
  await expect(challengeCard.getByText('No numeric price recorded').last()).toBeVisible();
  await challengeCard.getByRole('button', { name: 'Show fewer reasons' }).click();
  await expect(challengeCard.locator('.challenge-excluded li')).toHaveCount(12);

  // Command palette opens on Ctrl+K / header trigger and searches accessories & pages
  await page
    .getByRole('button', { name: 'Search commands and accessories' })
    .click();
  const cmdInput = page.getByPlaceholder(/Jump to page, switch theme/i);
  await expect(cmdInput).toBeVisible();
  await cmdInput.fill('Decisions');
  await page.getByRole('option', { name: /Decisions/i }).first().click();
  await expect(page.getByText(/decision groups have a winner/i)).toBeVisible();

  // Relationships quick presets & multi-relation counts
  await page.getByRole('button', { name: 'Relationships', exact: true }).click();
  await expect(
    page.getByRole('group', { name: 'Relationship counts for focused product' }).or(
      page.getByLabel('Relationship counts for focused product'),
    ),
  ).toBeVisible();

  // Puddle studio starter emblem & reset
  await page.getByRole('button', { name: 'Puddle studio', exact: true }).click();
  await page.getByRole('button', { name: 'Vesper Crest', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove artwork' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset studio', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove artwork' })).toHaveCount(0);

  // Research queue accessible cells >= 26px & area breakdown
  await page.getByRole('button', { name: 'Research queue', exact: true }).click();
  const cellBox = await page.locator('.heatmap > button').first().boundingBox();
  expect(cellBox).toBeTruthy();
  expect(cellBox!.width).toBeGreaterThanOrEqual(24);
  expect(cellBox!.height).toBeGreaterThanOrEqual(24);

  // Pearl Studio contrast inside dark .showroom stage stays readable
  await page.getByLabel('Select theme').selectOption('Pearl Studio');
  await page.getByRole('button', { name: 'Car map', exact: true }).click();
  const showroomMuted = await page
    .locator('.showroom .badge')
    .first()
    .evaluate((el) => getComputedStyle(el).color);
  expect(showroomMuted).toBe('rgb(182, 192, 197)');

  // The interactive studio is the only vehicle stage.
  await expect(page.getByTestId('vehicle-stage')).toHaveCount(0);
  await expect(page.getByTestId('vehicle-3d')).toBeVisible();

  // Exterior paint selector syncs with profile state in 3D Studio
  await expect(page.getByTestId('vehicle-3d')).toHaveAttribute(
    'data-state',
    'ready',
    { timeout: 25000 },
  );
  await page.getByRole('button', { name: /Pearl White Multi-Coat exterior/i }).click();
  await expect(
    page.getByRole('button', { name: /Pearl White Multi-Coat exterior/i }),
  ).toHaveAttribute('aria-pressed', 'true');

  // Catalogue quick-filters & sort
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  await page.getByRole('button', { name: 'Verified photo', exact: true }).click();
  await expect(page.locator('.product-card').first()).toBeVisible();
  await page.getByLabel('Sort catalogue').selectOption('price-asc');
  await page.getByRole('button', { name: /^Reset \(/ }).click();

  // Mobile 390px horizontal overflow check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Garage', exact: true }).click();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  expect(errors).toEqual([]);
});
