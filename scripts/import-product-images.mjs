import fs from 'node:fs';
import sharp from 'sharp';
const products = JSON.parse(
  fs.readFileSync('src/data/accessories.json', 'utf8'),
);
const pages = JSON.parse(fs.readFileSync('.logs/image-pages.json', 'utf8'));
const selected = {
  'performance-vehicle-control--1': 'product-family',
  'infotainment-carplay-data--2': 'exact-product',
  'infotainment-carplay-data--3': 'exact-product',
  'main-screen-swivel--1': 'product-family',
  'phone-mounts--7': 'exact-product',
  'full-seat-protection--3': 'exact-product',
  'panoramic-roof-sunshades--3': 'exact-product',
  'personalised-puddle-lights--1': 'product-family',
  'trunk-refrigerators--3': 'product-family',
  'camping-mattresses--2': 'product-family',
  'rear-passenger-display--1': 'exact-product',
  'wheel-covers--1': 'product-family',
  'rim-protectors--1': 'product-family',
  'camera-protection-privacy--3': 'product-family',
};
const sources = Object.entries(selected).map(([id, match]) => {
  const p = products.find((p) => p.id === id);
  const page = pages.find((r) => p.urls.includes(r.url) && r.images.length);
  return {
    id,
    match,
    sourceUrl: page.finalUrl,
    imageUrl: page.images[0].imageUrl,
    sourceTitle: page.title,
    note:
      match === 'product-family'
        ? 'Supplier product-family reference; size, finish, side and vehicle variant must be checked. Personalised designs will differ.'
        : 'Supplier photograph. Image identification does not confirm vehicle compatibility.',
  };
});
for (const path of [
  '../image-research-brands.json',
  '../image-research-suppliers.json',
  '.logs/extra-image-sources.json',
]) {
  if (fs.existsSync(path))
    sources.push(...JSON.parse(fs.readFileSync(path, 'utf8')));
}
const excluded = new Set([
  'frunk-storage--1',
  'mud-flaps--1',
  'main-screen-protection--1',
  'performance-vehicle-control--1',
]);
const unique = [
  ...new Map(
    sources.filter((s) => !excluded.has(s.id)).map((s) => [s.id, s]),
  ).values(),
];
fs.mkdirSync('public/product-images', { recursive: true });
const manifestPath = 'src/data/product-images.json';
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};
const failures = [];
let next = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (next < unique.length) {
      const s = unique[next++];
      // Preserve reviewed images from later research batches.
      if (manifest[s.id]) continue;
      try {
        if (!products.some((p) => p.id === s.id))
          throw new Error('Unknown product ID');
        const response = await fetch(s.imageUrl, {
          signal: AbortSignal.timeout(25000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const bytes = Buffer.from(await response.arrayBuffer());
        const dest = `public/product-images/${s.id}.webp`;
        const info = await sharp(bytes)
          .rotate()
          .resize({
            width: 960,
            height: 720,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 82 })
          .toFile(dest);
        const { id, ...record } = s;
        manifest[id] = {
          ...record,
          src: `/product-images/${id}.webp`,
          width: info.width,
          height: info.height,
          checkedAt: '2026-09-06',
        };
        console.log(`Saved ${id}`);
      } catch (e) {
        failures.push({ id: s.id, error: e.message });
      }
    }
  }),
);
fs.writeFileSync(
  'src/data/product-images.json',
  JSON.stringify(manifest, null, 2) + '\n',
);
fs.writeFileSync(
  '.logs/image-import-failures.json',
  JSON.stringify(failures, null, 2),
);
console.log(JSON.stringify({ saved: Object.keys(manifest).length, failures }));
