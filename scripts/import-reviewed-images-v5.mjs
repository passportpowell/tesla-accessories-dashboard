import fs from 'node:fs';
import sharp from 'sharp';
import crypto from 'node:crypto';
const root = 'E:/Otis Projects/Tesla/image-research-v5';
const read = (n) =>
  JSON.parse(fs.readFileSync(root + '/' + n + '.json', 'utf8'));
const retry = read('shortlink-retry'),
  pass = read('second-pass-sources');
const m = JSON.parse(fs.readFileSync('src/data/product-images.json', 'utf8')),
  audit = JSON.parse(
    fs.readFileSync('src/data/product-image-audit.json', 'utf8'),
  );
fs.mkdirSync('public/product-images/v5', { recursive: true });
async function image(file, id) {
  const src = '/product-images/v5/' + id + '.webp';
  await sharp(root + '/' + file)
    .webp({ quality: 94 })
    .toFile('public' + src);
  const { width, height } = await sharp('public' + src).metadata();
  const pixelHash = crypto
    .createHash('sha256')
    .update(
      await sharp(root + '/' + file)
        .ensureAlpha()
        .raw()
        .toBuffer(),
    )
    .digest('hex');
  return { src, width, height, pixelHash };
}
async function add(id, file, sourceUrl, imageUrl, identity, note) {
  const p = {
    ...(await image(file, id)),
    sourceUrl,
    imageUrl,
    sourceTitle: identity,
    productIdentity: identity,
    match: 'exact-product',
    auditVersion: 4,
    followupVersion: 5,
    note,
    checkedAt: '2026-09-07',
  };
  m[id] = p;
  audit[id] = {
    ...audit[id],
    status: 'verified',
    productIdentity: identity,
    sourceUrl,
    imageUrl,
    note,
    previousReason: audit[id]?.note,
    followupCheckedAt: '2026-09-07',
  };
  return p;
}
const shortcuts = read('shortcuts');
await add(
  'physical-controls-s3xy-ecosystem--7',
  'shortcuts0.jpg',
  'https://www.tesstudio.com/products/magic-rotating-button-docking-station-tesla-model-3-y-highland-juniper?variant=51013935005985',
  shortcuts.images[0],
  'Tesstudio Rotating Physical Buttons Docking Station 3.0 — TESO0151, original Model Y, black',
  'Original short link now resolves. The original Model Y 2019–2025.02 variant is explicitly listed; photograph shows the centre knob and ten under-screen keys of version 3.0.',
);
const seats = read('seatcovers');
const seat = await add(
  'full-seat-protection--1',
  'seatvariant0.jpg',
  'https://www.tesstudio.com/products/tesstudio-luxury-seat-covers-for-tesla-model-3-3-highland-y-y-juniper?variant=51863161078049',
  seats.variants[3].featured_image.src,
  'Tesstudio Luxury Comfort seat covers — original Model Y, Nappa Black',
  'Original short link recovered; each finish photo is explicitly assigned to a Model Y 2019–2025.02 variant. Select a finish to see its own actual supplier image. Airbag and seat-layout checks remain necessary.',
);
seat.variants = {};
for (let i = 0; i < 3; i++) {
  const v = seats.variants[i + 3];
  const key = ['black', 'white', 'red'][i];
  seat.variants[key] = {
    ...(await image(
      'seatvariant' + i + '.jpg',
      'full-seat-protection--1-' + key,
    )),
    label: 'Nappa ' + key,
    sourceUrl:
      'https://www.tesstudio.com/products/tesstudio-luxury-seat-covers-for-tesla-model-3-3-highland-y-y-juniper?variant=' +
      v.id,
    imageUrl: v.featured_image.src,
  };
}
seat.defaultVariant = 'black';
seat.sceneCrops = {
  interior: [418, 10, 365, 390],
  'rear-cabin': [420, 409, 363, 378],
};
const swivel = read('swivel');
await add(
  'main-screen-swivel--1',
  'swivel0.jpg',
  'https://www.hansshow.com/products/model-3-y-dashboard-touch-screen-swiveling-mount-kit?variant=42699548917972',
  swivel.images[0],
  'Hansshow original Model Y RHD swiveling mount — HSTAA173',
  'Original alternative URL lists the RHD original Model Y variant HSTAA173. This alternative is now described by the supplier as version 1.0, not V2; the catalogue name is preserved and the shown version is disclosed. The screen movement is an illustrative operating demonstration, not a motorised feature.',
);
for (const [id, name, index, note] of [
  [
    'blind-spot-monitoring--2',
    'strip',
    1,
    'S3XY Strip is the same hardware as the ecosystem entry, shown using a different original supplier gallery photograph.',
  ],
  [
    'wheel-covers--1',
    'wheels',
    0,
    'This supplier image is explicitly assigned to the original Model Y 19-inch variant 45626489569523.',
  ],
  [
    'rim-protectors--1',
    'rim',
    0,
    'This supplier image is explicitly assigned to the original Model Y 20-inch original-black variant 44066533998835.',
  ],
]) {
  const s = pass[id].sources.find((s) => s.images);
  await add(
    id,
    name + index + '.img',
    s.finalUrl,
    s.images[index],
    s.title,
    note,
  );
}
for (const [id, idx, note] of [
  [
    'blind-spot-monitoring--6',
    0,
    'Original short link recovered. BSD ambient strip offers original Model Y 2020–2025.2 variant; original dashboard wood trim is visible in this supplier image.',
  ],
  [
    'phone-mounts--1',
    0,
    'Original short link recovered to the legacy Model 3/Y 2018–2024 Active Cooling Qi2 version, rather than the earlier incorrect Juniper page.',
  ],
  [
    'seat-cooling--1',
    0,
    'Original short link recovered. Tesstudio breathable massaging seat cover is offered for Model Y. Blue finish is shown; design and colour are taken directly from this supplier gallery.',
  ],
  [
    'panoramic-roof-sunshades--1',
    1,
    'Original short link recovered to Tesstudio electric sunshade for Model Y 2019–2025.2. Actual installed supplier photograph selected. The current listing is Canada self-pickup only; it does not establish UK availability.',
  ],
  [
    'front-radiator-lower-grille-protection--2',
    0,
    'Original short link recovered to TESLAUNCH original Model Y 2020–2024 protective grille. Honeycomb variant is shown, not the separate diamond variants.',
  ],
]) {
  const r = retry[id];
  await add(
    id,
    id + '-' + idx + '.img',
    r.finalUrl,
    r.images[idx],
    r.title,
    note,
  );
}
const phone = m['phone-mounts--1'];
phone.installationImage = {
  ...(await image('phone-mounts--1-1.img', 'phone-mounts--1-installed')),
  sourceUrl: phone.sourceUrl,
  imageUrl: retry['phone-mounts--1'].images[1],
  view: 'Original Model Y vent-mounted installation',
};
await add(
  'phone-mounts--3',
  'phone-mounts--1-2.img',
  retry['phone-mounts--3'].finalUrl,
  retry['phone-mounts--1'].images[2],
  'JOWUA Active Cooling Qi2 vent mount — original Model Y',
  'The original supplied links for the Qi2 and active-cooling entries identify the same hardware. A distinct installed gallery photograph is used here; these are not different physical designs.',
);
fs.writeFileSync(
  'src/data/product-images.json',
  JSON.stringify(m, null, 2) + '\n',
);
fs.writeFileSync(
  'src/data/product-image-audit.json',
  JSON.stringify(audit, null, 2) + '\n',
);
console.log({
  verified: Object.keys(m).length,
  unresolved: 229 - Object.keys(m).length,
});
