import fs from 'node:fs';
const products = JSON.parse(
  fs.readFileSync('src/data/accessories.json', 'utf8'),
);
const images = JSON.parse(
  fs.readFileSync('src/data/product-images.json', 'utf8'),
);
const audit = JSON.parse(
  fs.readFileSync('src/data/product-image-audit.json', 'utf8'),
);
const clean = (s) =>
  String(s || '')
    .replaceAll('|', '/')
    .replaceAll('\n', ' ');
const rows = Object.entries(images);
fs.writeFileSync(
  'IMAGE_SOURCES.md',
  [
    '# Product image audit — 7 September 2026',
    '',
    `All ${products.length} entries were reviewed against their original links and supplier galleries. ${rows.length} entries have distinct verified product photographs; ${products.length - rows.length} have no approved photograph. No category examples or repeated photo substitutes are displayed. Source-specific generation and version caveats are retained in the individual audit notes.`,
    '',
    `There are ${rows.filter(([, p]) => p.installationImage).length} additional unique supplier installation photographs. Exact-byte and decoded-pixel checks were supplemented by contact-sheet inspection; a resized duplicate was removed as well. The audit does not change canonical product names, fitment confidence or prices.`,
    '',
    'The v5 follow-up rechecked all 140 previously unresolved entries and their supplied alternative URLs. It recovered 12 records. Three separate seat-cover finish photos are assigned to their supplier variant IDs. Original generic and conflicting entries remain unresolved; the Hansshow supplied alternative is specifically version 1.0, not a verified V2. No change was made to canonical catalogue names.',
    '',
    'Photos are cached as WebP for local/offline use. Their source, identity and audit note are shown in the enlarged viewer. Generic or conflicting entries remain in the catalogue with an explicit unavailable state.',
    '',
    '## Approved product photographs',
    '',
    '| Catalogue entry | Identified product | Source | Audit note |',
    '|---|---|---|---|',
    ...rows.map(
      ([id, p]) =>
        `| ${clean(products.find((q) => q.id === id).name)} | ${clean(p.productIdentity)} | [Supplier](${p.sourceUrl}) | ${clean(p.note)} |`,
    ),
    '',
    '## Unresolved entries',
    '',
    '| Catalogue entry | Reason no photo is displayed |',
    '|---|---|',
    ...products
      .filter((p) => !images[p.id])
      .map((p) => `| ${clean(p.name)} | ${clean(audit[p.id]?.note)} |`),
    '',
    'Full source evidence is retained outside the checkout in E:/Otis Projects/Tesla/image-research-v4 and image-research-v5. Superseded image files remain on disk but are absent from the application manifest.',
    '',
  ].join('\n'),
);
console.log({
  verified: rows.length,
  unresolved: products.length - rows.length,
});
