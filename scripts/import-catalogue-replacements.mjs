import fs from 'node:fs';
import sharp from 'sharp';
import crypto from 'node:crypto';
// Explicitly reviewed variants only; never choose a store's current default.
const reviewed=JSON.parse(fs.readFileSync('design/product-replacements-v7.json'));
const inventory=JSON.parse(fs.readFileSync('src/data/accessories.json'));
const images=JSON.parse(fs.readFileSync('src/data/product-images.json'));
const audit=JSON.parse(fs.readFileSync('src/data/product-image-audit.json'));
const replacements=JSON.parse(fs.readFileSync('src/data/catalogue-replacements.json'));
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
fs.mkdirSync('public/product-images/v7',{recursive:true});
for(const row of reviewed){
 const old=inventory.find(p=>p.id===row.id);if(!old)throw Error('Unknown product '+row.id);
 const src='/product-images/v7/'+row.id+'.webp';
 if(images[row.id]?.imageUrl!==row.imageUrl||!fs.existsSync('public'+src)){
  const response=await fetch(row.imageUrl,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error(row.id+': image HTTP '+response.status);
  await sharp(Buffer.from(await response.arrayBuffer())).resize({width:1400,withoutEnlargement:true}).webp({quality:94}).toFile('public'+src);
 }
 const meta=await sharp('public'+src).metadata();
 const pixelHash=hash(await sharp('public'+src).ensureAlpha().raw().toBuffer());
 replacements[row.id]={previousName:old.name,previousProductUrl:old.productUrl,reason:'User authorised replacing vague or incompatible entries with named legacy Model Y products.',checkedAt:'2026-09-07',patch:row.patch};
 images[row.id]={src,width:meta.width,height:meta.height,sourceUrl:row.sourceUrl,imageUrl:row.imageUrl,sourceTitle:row.patch.name,productIdentity:row.patch.name,match:'exact-product',auditVersion:4,followupVersion:7,note:row.note,checkedAt:'2026-09-07',pixelHash};
 audit[row.id]={id:row.id,status:'verified',sourceUrl:row.sourceUrl,imageUrl:row.imageUrl,productIdentity:row.patch.name,note:row.note,previousIdentity:old.name,followupCheckedAt:'2026-09-07',imageSha256:hash(fs.readFileSync('public'+src))};
}
for(const [path,data]of [['src/data/catalogue-replacements.json',replacements],['src/data/product-images.json',images],['src/data/product-image-audit.json',audit]])fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n');
console.log('Imported reviewed named replacements:',reviewed.length);
