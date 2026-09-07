import fs from 'node:fs';
import sharp from 'sharp';
const file = 'src/data/product-images.json';
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
const validIds = new Set(
  JSON.parse(fs.readFileSync('src/data/accessories.json', 'utf8')).map(
    (p) => p.id,
  ),
);
for (const name of [
  'supplier-mappings',
  'family-mappings',
  'existing-photo-corrections',
  'last-three-research-references',
]) {
  const records = JSON.parse(
    fs.readFileSync('../image-research-v3/' + name + '.json', 'utf8'),
  );
  for (const source of records) {
    if (!validIds.has(source.id))
      throw new Error('Unknown product ' + source.id);
    const input =
      source.localFile ||
      (source.sourceExistingId &&
        'public' + manifest[source.sourceExistingId].src);
    if (!input || !fs.existsSync(input))
      throw new Error('Missing reviewed input ' + source.id);
    const src = '/product-images/' + source.id + '.webp';
    const output = await sharp(input)
      .rotate()
      .resize({
        width: 1000,
        height: 800,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer({ resolveWithObject: true });
    fs.writeFileSync('public' + src, output.data);
    const {
      id,
      localFile: _localFile,
      sourceExistingId: _sourceExistingId,
      ...record
    } = source;
    manifest[id] = {
      ...record,
      src,
      width: output.info.width,
      height: output.info.height,
      checkedAt: '2026-09-06',
    };
  }
}
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
console.log({
  images: Object.keys(manifest).length,
  exact: Object.values(manifest).filter((x) => x.match === 'exact-product')
    .length,
  researchOnly: Object.values(manifest).filter((x) => x.referenceOnly).length,
});
