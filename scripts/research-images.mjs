import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const products = JSON.parse(
  fs.readFileSync('src/data/accessories.json', 'utf8'),
);
fs.mkdirSync('.logs', { recursive: true });
const dest = '.logs/image-pages.json';
const results = fs.existsSync(dest)
  ? JSON.parse(fs.readFileSync(dest, 'utf8'))
  : [];
const urls = [
  ...new Set(
    products
      .filter(
        (p) =>
          !/^JOWUA|^S3XY|^Tesla (OEM|UK)|^Spigen|^Tesery|^TPARTS|^HALOBLK/.test(
            p.name,
          ),
      )
      .flatMap((p) => p.urls),
  ),
];
const todo = urls.filter((url) => !results.some((r) => r.url === url));
const absolute = (value, base) => {
  try {
    return new URL(value, base).href;
  } catch {
    return '';
  }
};
async function inspect(url) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; VesperLocalCatalogue/1.0)',
      },
    });
    const html = await response.text();
    if (!response.ok)
      return {
        url,
        status: response.status,
        finalUrl: response.url,
        title: '',
        images: [],
      };
    const dom = new JSDOM(html, { url: response.url });
    const doc = dom.window.document;
    const title =
      doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
      doc.title;
    const images = [];
    function add(src, kind, productTitle = '') {
      if (typeof src === 'string' && src) {
        const imageUrl = absolute(src, response.url);
        if (
          imageUrl.startsWith('http') &&
          !images.some((x) => x.imageUrl === imageUrl)
        )
          images.push({ imageUrl, kind, productTitle });
      }
    }
    function walk(value) {
      if (!value || typeof value !== 'object') return;
      if (
        (Array.isArray(value['@type'])
          ? value['@type']
          : [value['@type']]
        ).includes('Product')
      ) {
        for (const image of Array.isArray(value.image)
          ? value.image
          : [value.image])
          add(
            typeof image === 'object' ? image?.url : image,
            'Product structured data',
            value.name || '',
          );
      }
      for (const v of Object.values(value)) {
        if (Array.isArray(v)) v.forEach(walk);
        else if (typeof v === 'object') walk(v);
      }
    }
    for (const node of doc.querySelectorAll(
      'script[type="application/ld+json"]',
    ))
      try {
        walk(JSON.parse(node.textContent));
      } catch {
        /* Non-product scripts can contain invalid JSON. */
      }
    for (const key of ['og:image', 'twitter:image'])
      add(
        doc
          .querySelector(`meta[property="${key}"],meta[name="${key}"]`)
          ?.getAttribute('content'),
        'Social product image',
        title,
      );
    dom.window.close();
    return {
      url,
      finalUrl: response.url,
      status: response.status,
      title,
      images: images.slice(0, 5),
    };
  } catch (e) {
    return { url, status: 0, title: '', images: [], error: e.message };
  }
}
let next = 0;
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (next < todo.length) {
      const url = todo[next++];
      const row = await inspect(url);
      results.push(row);
      fs.writeFileSync(dest, JSON.stringify(results, null, 2));
      console.log(
        `${results.length}/${urls.length} ${row.status} ${row.title?.slice(0, 100) || url} [${row.images.length}]`,
      );
    }
  }),
);
console.log('Product-image source inspection complete.');
