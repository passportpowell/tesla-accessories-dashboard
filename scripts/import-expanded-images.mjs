import fs from 'node:fs';
import sharp from 'sharp';
const file = 'src/data/product-images.json';
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
const sources = JSON.parse(
  fs.readFileSync('../image-research-expanded.json', 'utf8'),
);
let next = 0;
const failed = [];
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (next < sources.length) {
      const s = sources[next++];
      try {
        const r = await fetch(s.imageUrl, {
          signal: AbortSignal.timeout(30000),
        });
        if (!r.ok) throw new Error(String(r.status));
        const info = await sharp(Buffer.from(await r.arrayBuffer()))
          .rotate()
          .resize({
            width: 1000,
            height: 800,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toFile('public/product-images/' + s.id + '.webp');
        const { id, ...rest } = s;
        manifest[id] = {
          ...rest,
          src: '/product-images/' + id + '.webp',
          width: info.width,
          height: info.height,
          checkedAt: '2026-09-06',
        };
      } catch (e) {
        failed.push({ id: s.id, error: e.message });
      }
    }
  }),
);
fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
console.log({ total: Object.keys(manifest).length, failed });
