import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const tasks = [
  [
    'driver-display-instrument-cluster--3',
    'https://www.teslasy.com/products/model-3-y-model-3-highland-t9-9-6-inch-gen-2-carplay-instrument-cluster-head-up-touch-display',
  ],
  [
    'interior-cleaning-protection--1',
    'https://www.carguysdetail.com/products/super-cleaner',
  ],
  [
    'exterior-cleaning--2',
    'https://www.meguiars.co.uk/product/ultimate-waterless-wash-wax-768ml/',
  ],
  [
    'interior-cleaning-protection--2',
    'https://gyeonusa.com/products/q2-leather-shield',
  ],
];
const out = [];
await Promise.all(
  tasks.map(async ([id, url]) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      const d = new JSDOM(await r.text(), { url: r.url });
      const el = d.window.document;
      const img = el
        .querySelector('meta[property="og:image"]')
        ?.getAttribute('content');
      if (!img) throw new Error('No image');
      out.push({
        id,
        imageUrl: new URL(img, r.url).href,
        sourceUrl: r.url,
        sourceTitle: el.title,
        match: 'product-family',
        note: 'Manufacturer product-family reference; packaging, generation and selected variant may differ.',
      });
      d.window.close();
    } catch (e) {
      console.log(id, e.message);
    }
  }),
);
fs.writeFileSync(
  '.logs/extra-image-sources.json',
  JSON.stringify(out, null, 2),
);
console.log(JSON.stringify(out, null, 2));
