import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { products, byId } from '../src/lib/model';
import {
  productsForView,
  previewViewForProduct,
  vehicleViews,
} from '../src/lib/vehiclePlacement';
import { productFittings } from '../src/components/ProductFittings';
import photos from '../src/data/product-images.json';
describe('vehicle canvas projection contracts', () => {
  it('a visible product never changes the selected camera', () => {
    for (const view of vehicleViews)
      for (const p of productsForView(products, view))
        expect(previewViewForProduct(p, view), p.id + ' ' + view).toBe(view);
  });
  it('all product masks reference that exact product photo with finite geometry', () => {
    for (const [id, fittings] of Object.entries(productFittings)) {
      expect(byId[id]).toBeDefined();
      const photo = (photos as Record<string, { src: string }>)[id];
      expect(photo, id).toBeDefined();
      expect(existsSync('public' + photo.src)).toBe(true);
      for (const f of fittings) {
        expect(f.source).toHaveLength(4);
        expect(f.target).toHaveLength(4);
        for (const [x, y] of [
          ...f.source,
          ...f.target,
          ...(f.clip || []),
          ...(f.targetClip || []),
        ]) {
          expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(100);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(100);
        }
      }
    }
  });
  it('wrong-generation Spigen divider has no false fit on the older vehicle', () =>
    expect(productFittings['frunk-storage--1']).toBeUndefined());
});
