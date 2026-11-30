import fs from 'node:fs';
import crypto from 'node:crypto';
import sharp from 'sharp';
const root = '../image-research-v4';
const fixPath = (p) =>
  p ? p.replace(/^[A-Za-z]:[\\/]Otis Projects[\\/]Tesla[\\/]/i, '../') : p;
const records = ['cabin', 'exterior', 'storage'].flatMap((s) =>
  JSON.parse(fs.readFileSync(`${root}/${s}-audit-results.json`, 'utf8')).map(
    (r) => ({
      ...r,
      localFile: fixPath(r.localFile),
      installationImage: r.installationImage
        ? { ...r.installationImage, localFile: fixPath(r.installationImage.localFile) }
        : undefined,
    }),
  ),
);
if (records.length !== 229 || new Set(records.map((r) => r.id)).size !== 229)
  throw Error('Incomplete audit');
const out = 'public/product-images/v4';
fs.mkdirSync(out, { recursive: true });
const used = new Map();
const manifest = {};
const audit = {};
async function pixels(file) {
  return crypto
    .createHash('sha256')
    .update(await sharp(file).ensureAlpha().raw().toBuffer())
    .digest('hex');
}
async function save(file, id) {
  const target = `${out}/${id}.webp`;
  await sharp(file).webp({ quality: 94 }).toFile(target);
  const m = await sharp(target).metadata();
  return {
    src: `/product-images/v4/${id}.webp`,
    width: m.width,
    height: m.height,
  };
}
// Reserve primary photos first; duplicate hardware receives an independently verified gallery view when available.
for (const r of records) {
  audit[r.id] = { ...r };
  delete audit[r.id].localFile;
  delete audit[r.id].installationImage;
  if (r.id === 'interior-cleaning-protection--2') {
    audit[r.id].status = 'unresolved';
    audit[r.id].note +=
      ' The approved image is a resized duplicate of full-seat-protection--4. No separate verified photograph is available, so it is not reused.';
    continue;
  }
  if (r.status !== 'verified') continue;
  let file = r.localFile,
    url = r.imageUrl;
  let hash = await pixels(file);
  if (used.has(hash)) {
    const alt = r.installationImage;
    if (alt && !used.has(await pixels(alt.localFile))) {
      file = alt.localFile;
      url = alt.imageUrl;
      hash = await pixels(file);
      r.usedInstallationAsPrimary = true;
    } else {
      audit[r.id].status = 'unresolved';
      audit[r.id].note +=
        ' This entry shares hardware with another entry; no separate verified photograph is available. A duplicate photo is deliberately not shown.';
      continue;
    }
  }
  used.set(hash, r.id);
  manifest[r.id] = {
    ...(await save(file, r.id)),
    sourceUrl: r.sourceUrl,
    imageUrl: url,
    sourceTitle: r.productIdentity,
    productIdentity: r.productIdentity,
    match: 'exact-product',
    auditVersion: 4,
    note: r.note,
    checkedAt: '2026-09-06',
    pixelHash: hash,
  };
}
for (const r of records) {
  const m = manifest[r.id],
    a = r.installationImage;
  if (!m || !a || r.usedInstallationAsPrimary) continue;
  const hash = await pixels(a.localFile);
  if (used.has(hash)) continue;
  used.set(hash, r.id + ' installation');
  m.installationImage = {
    ...(await save(a.localFile, r.id + '--installed')),
    sourceUrl: a.sourceUrl,
    imageUrl: a.imageUrl,
    view: a.view,
    pixelHash: hash,
  };
}
fs.writeFileSync(
  'src/data/product-images.json',
  JSON.stringify(manifest, null, 2) + '\n',
);
fs.writeFileSync(
  'src/data/product-image-audit.json',
  JSON.stringify(audit, null, 2) + '\n',
);
console.log({
  audited: records.length,
  verified: Object.keys(manifest).length,
  installed: Object.values(manifest).filter((p) => p.installationImage).length,
  unresolved: 229 - Object.keys(manifest).length,
  uniqueImages: used.size,
});
