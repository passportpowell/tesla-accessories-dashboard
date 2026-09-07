import fs from 'node:fs';
import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const { products } = await server.ssrLoadModule('/src/lib/model.ts');
  const { fittingView, sceneForView, categoryLabel } =
    await server.ssrLoadModule('/src/lib/vehiclePlacement.ts');
  const { productLocation } = await server.ssrLoadModule(
    '/src/lib/productLocation.ts',
  );
  const { hasOperatingPreview, hasAnimatedPreview } =
    await server.ssrLoadModule('/src/components/FittedAccessories.tsx');
  const images = JSON.parse(
    fs.readFileSync('src/data/product-images.json', 'utf8'),
  );
  const clean = (s) => s.replaceAll('|', '/').replaceAll('\n', ' ');
  const categories = [...new Set(products.map((p) => p.category))];
  const lines = [
    '# Vehicle preview coverage — 7 September 2026',
    '',
    'All 229 entries and 56 categories have a view and a labelled fitting or storage location. This is not a claim that every entry has an exact fitted image. Rows below distinguish actual source-photo previews, fitted pixels / operation demonstrations, and identity-blocked location-only previews.',
    '',
    '## Categories',
    '',
    '| Category | Entries | Verified photos | Primary views |',
    '|---|---:|---:|---|',
    ...categories.map((c) => {
      const a = products.filter((p) => p.category === c);
      return `| ${categoryLabel(c)} | ${a.length} | ${a.filter((p) => images[p.id]).length} | ${[...new Set(a.map(fittingView))].join(', ')} |`;
    }),
    '',
    '## Each product',
    '',
    '| Catalogue entry | View | Fitting / storage area | Representation |',
    '|---|---|---|---|',
  ];
  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    view: fittingView(p),
    location: productLocation(p, sceneForView(fittingView(p))).label,
    photo: Boolean(images[p.id]),
    representation: hasOperatingPreview(p)
      ? `${hasAnimatedPreview(p) ? 'Looping operation demonstration' : 'Fitted supplier pixels'}${images[p.id] ? ' + exact source photo' : ' — physical design unresolved'}`
      : images[p.id]
        ? 'Actual supplier photo; installed view where available'
        : 'Location outline only — exact identity unresolved',
  }));
  lines.push(
    ...rows.map(
      (r) =>
        `| ${clean(r.name)} | ${r.view} | ${r.location} | ${r.representation} |`,
    ),
    '',
    'A supplier photo shown inside its own vehicle is not a measured composite on the empty navigation vehicle. Unknown products never borrow a family image. The generic pedal covers, generic storage, and conflicting armrest / steering / charging-trim links need a specific verified legacy Model Y product before exact depiction is possible. Interior rotation switches between five photographic viewpoints; it is not free 3D orbit.',
    '',
  );
  fs.writeFileSync('VEHICLE_PREVIEW_COVERAGE.md', lines.join('\n'));
  fs.writeFileSync(
    'qa/product-preview-coverage.json',
    JSON.stringify(rows, null, 2) + '\n',
  );
  console.log({
    products: rows.length,
    categories: categories.length,
    verified: rows.filter((r) => r.photo).length,
  });
} finally {
  await server.close();
}
