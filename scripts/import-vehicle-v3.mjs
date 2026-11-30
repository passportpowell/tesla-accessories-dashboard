import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const dest = 'public/vehicle/v3';
fs.mkdirSync(dest, { recursive: true });
const artRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../vehicle-art');
for (const group of ['storage', 'cabin', 'exterior', 'exterior-extras']) {
  const source = path.resolve(artRoot + '/v3-' + group);
  if (!fs.existsSync(source)) continue;
  for (const name of fs.readdirSync(source)) {
    if (name.endsWith('.png')) {
      let pipeline = sharp(path.join(source, name));
      const meta = await pipeline.metadata();
      pipeline = meta.hasAlpha && Math.abs(meta.width - meta.height) < 20
        ? pipeline.trim().resize(600, 600, { fit: 'contain', background: '#00000000' })
        : pipeline.resize(1672, 941, { fit: 'fill' });
      await pipeline.webp({ quality: 91 }).toFile(path.join(dest, name.replace('.png', '.webp')));
    } else if (name.endsWith('.json')) fs.copyFileSync(path.join(source, name), path.join(dest, group + '-' + name));
  }
}
console.log('Vehicle art copied into project:', fs.readdirSync(dest).filter(x => x.endsWith('.webp')).length);
