import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import crypto from 'node:crypto';
import replacements from '../src/data/catalogue-replacements.json';
import images from '../src/data/product-images.json';
import {byId,initialState,setStatus,chosen} from '../src/lib/model';
import {recommendedIds} from '../src/lib/recommendations';
import {fittingView} from '../src/lib/vehiclePlacement';

describe('reviewed catalogue replacements',()=>{
  it('uses a distinct local supplier image for every replacement and keeps the exact source link',()=>{
    const hashes=new Set<string>();
    for(const [id,row] of Object.entries(replacements)){
      const photo=images[id as keyof typeof images];
      expect(photo.match).toBe('exact-product');
      expect(photo.sourceUrl).toBe(row.patch.productUrl);
      expect(byId[id].name).toBe(row.patch.name);
      const bytes=fs.readFileSync('public'+photo.src);
      const hash=crypto.createHash('sha256').update(bytes).digest('hex');
      expect(hashes.has(hash),id+' has a reused image').toBe(false);hashes.add(hash);
    }
  });
  it('keeps deliberate selections attached to the stable ID after replacing a product identity',()=>{
    const state=setStatus(initialState(),'door-warning-lights--1','Preferred');
    expect(chosen(byId['door-warning-lights--1'],state)).toBe(true);
    expect(byId['door-warning-lights--1'].name).toContain('TLA025-2');
    expect(recommendedIds.has('door-warning-lights--1')).toBe(true);
    expect(byId['frunk-storage--1'].priceDisplay).toContain('sold out');
  });
  it('routes replacement storage to the area where it is installed',()=>{
    expect(fittingView(byId['interior-exterior-cosmetic-trim--2'])).toBe('Exterior side');
    expect(fittingView(byId['interior-exterior-cosmetic-trim--4'])).toBe('Dashboard/centre screen');
    expect(fittingView(byId['hidden-cabin-storage--3'])).toBe('Open storage');
    expect(fittingView(byId['hidden-cabin-storage--4'])).toBe('Open storage');
    expect(fittingView(byId['hidden-cabin-storage--5'])).toBe('Interior door');
    expect(fittingView(byId['hidden-cabin-storage--9'])).toBe('Dashboard/centre screen');
    expect(fittingView(byId['trunk-sill-rear-bumper-protection--2'])).toBe('Boot and sub-trunk');
  });
});
