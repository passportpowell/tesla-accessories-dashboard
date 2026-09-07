import { chromium } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
const remote = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('request', (r) => {
  if (
    !r.url().startsWith('http://127.0.0.1:') &&
    !r.url().startsWith('blob:') &&
    !r.url().startsWith('data:')
  )
    remote.push(r.url());
});
await page.goto(process.env.VESPER_URL || 'http://127.0.0.1:5180');
await page.getByRole('button', { name: 'Car map', exact: true }).click();
for (const view of [
  'Front',
  'Rear',
  'Cabin/interior',
  'Boot and sub-trunk',
  'Frunk',
  'Roof',
  'Wheels',
  'Doors',
  'Dashboard/centre screen',
  'Exterior side',
  'Roof rack',
  'Interior door',
  'Camping',
  'Rear seats',
  'Open storage',
]) {
  await page
    .locator('.view-switch')
    .getByRole('button', { name: view, exact: true })
    .click();
  if (!(await page.getByTestId('vehicle-stage').isVisible()))
    throw new Error('Missing view ' + view);
  await page
    .locator('.vehicle-render')
    .first()
    .evaluate(async (image) => {
      await image.decode();
      if (!image.naturalWidth) throw new Error('Missing vehicle pixels');
    });
}
const imageManifest = JSON.parse(
  fs.readFileSync('src/data/product-images.json', 'utf8'),
);
const photoFailures = await page.evaluate(
  async (sources) =>
    (
      await Promise.all(
        sources.map(
          (src) =>
            new Promise((resolve) => {
              const image = new Image();
              image.onload = () => resolve(image.naturalWidth ? null : src);
              image.onerror = () => resolve(src);
              image.src = src;
            }),
        ),
      )
    ).filter(Boolean),
  Object.values(imageManifest).flatMap((p) => [
    p.src,
    ...(p.installationImage ? [p.installationImage.src] : []),
    ...Object.values(p.variants || {}).map((v) => v.src),
  ]),
);
if (photoFailures.length)
  throw new Error('Broken product images: ' + photoFailures.join(', '));
await page.getByRole('button', { name: 'Catalogue', exact: true }).click();
await page.getByLabel('Search catalogue').fill('S3XY Dash + Commander');
await page.getByRole('button', { name: 'Choose winner', exact: true }).click();
await page.getByRole('button', { name: 'My build', exact: true }).click();
await page
  .getByLabel('Phase for S3XY Dash + Commander')
  .selectOption('Technology phase');
await page
  .getByRole('button', { name: 'Install weekend', exact: true })
  .click();
await page.emulateMedia({ media: 'print' });
const printed = await page.locator('.print-summary').innerText();
if (
  !printed.includes('Install weekend checklist') ||
  !printed.includes('S3XY Dash + Commander')
)
  throw new Error('Incomplete print summary');
await page.screenshot({ path: 'qa/print-preview.png', fullPage: true });
await page.emulateMedia({ media: 'screen' });
await page.getByRole('button', { name: 'Garage', exact: true }).click();
await page.screenshot({ path: 'qa/production-garage.png' });
const webmcp = await page.evaluate(() => Boolean(document.modelContext));
const result = {
  url: page.url(),
  heading: await page.locator('main h1').textContent(),
  consoleErrors: errors,
  remoteRequests: remote,
  carViews: 15,
  decodedProductImages: Object.keys(imageManifest).length,
  decodedInstallationImages: Object.values(imageManifest).filter(
    (p) => p.installationImage,
  ).length,
  decodedVariantImages: Object.values(imageManifest).reduce(
    (n, p) => n + Object.keys(p.variants || {}).length,
    0,
  ),
  printSummary: true,
  webmcpSupported: webmcp,
};
fs.writeFileSync('qa/production-results.json', JSON.stringify(result, null, 2));
await browser.close();
if (errors.length || remote.length) throw new Error(JSON.stringify(result));
console.log(JSON.stringify(result, null, 2));
