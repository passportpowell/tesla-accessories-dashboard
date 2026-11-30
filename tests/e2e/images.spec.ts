import { test, expect } from '@playwright/test';
test('supplier photos load locally, open details and survive offline navigation', async ({
  page,
  context,
  baseURL,
}) => {
  const remoteImages: string[] = [];
  page.on('request', (r) => {
    if (
      r.resourceType() === 'image' &&
      new URL(r.url()).origin !== new URL(baseURL!).origin
    )
      remoteImages.push(r.url());
  });
  await page.goto('/');
  await page.getByLabel('Main navigation').getByRole('button', { name: 'Catalogue', exact: true }).click();
  await page.getByLabel('Search catalogue').fill('Carlinkit');
  const card = page.getByTestId('product-card').first();
  const photo = card.locator('img');
  await expect(photo).toBeVisible();
  await expect
    .poll(() => photo.evaluate((e: HTMLImageElement) => e.naturalWidth))
    .toBeGreaterThan(0);
  await page.screenshot({ path: '.logs/product-photos-catalogue.png' });
  await context.setOffline(true);
  await card.getByRole('button', { name: /Enlarge photo/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('link', { name: 'Image source' }),
  ).toHaveAttribute('href', /carlinkitcarplay/);
  await expect
    .poll(() =>
      dialog
        .locator('.product-lightbox img')
        .evaluate((e: HTMLImageElement) => e.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.screenshot({ path: '.logs/product-photos-detail.png' });
  expect(remoteImages).toEqual([]);
});
