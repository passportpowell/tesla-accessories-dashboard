import fs from 'node:fs';
import sharp from 'sharp';
const manifest = JSON.parse(
  fs.readFileSync('src/data/product-images.json', 'utf8'),
);
const rows = Object.entries(manifest);
const finishes = rows.flatMap(([id, product]) =>
  Object.entries(product.variants ?? {}).map(([finish, photo]) => [id, finish, photo]),
);
await Promise.all(finishes.map(async ([id, finish, photo]) => {
  const { width, height } = await sharp('public' + photo.src).metadata();
  if (width !== photo.width || height !== photo.height)
    throw new Error(id + ' ' + finish + ' finish photo dimensions mismatch');
}));
const tiles = await Promise.all(
  rows.map(async ([id, p], i) => {
    const file = 'public' + p.src;
    const meta = await sharp(file).metadata();
    if (meta.width !== p.width || meta.height !== p.height)
      throw new Error(id + ' dimensions mismatch');
    const tile = await sharp(file)
      .resize(160, 120, { fit: 'contain', background: '#fff' })
      .extend({ bottom: 25, background: '#ddd' })
      .png()
      .toBuffer();
    const label = Buffer.from(
      `<svg width="160" height="25"><text x="5" y="17" font-size="12">${i} ${id.slice(0, 16)}</text></svg>`,
    );
    return {
      input: await sharp(tile)
        .composite([{ input: label, top: 120, left: 0 }])
        .png()
        .toBuffer(),
      left: (i % 6) * 160,
      top: Math.floor(i / 6) * 145,
    };
  }),
);
fs.mkdirSync('.logs', { recursive: true });
await sharp({
  create: {
    width: 960,
    height: Math.ceil(rows.length / 6) * 145,
    channels: 3,
    background: '#fff',
  },
})
  .composite(tiles)
  .png()
  .toFile('.logs/images-contact.png');
console.log(
  `Verified ${rows.length} local images and ${finishes.length} finish photos, and generated contact sheet.`,
);
