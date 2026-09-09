import { describe, it, expect } from 'vitest';
import {
  initialState,
  byId,
  products,
  chosen,
  chooseWheel,
  setWheelMix,
  removeWheel,
  wheelAssignments,
  conflicts,
  normaliseWheelSelection,
  setStatus,
} from '../src/lib/model';
import {
  fittingView,
  previewViewForProduct,
  productsForView,
  vehicleViews,
} from '../src/lib/vehiclePlacement';
import audit from '../src/data/product-image-audit.json';
import photos from '../src/data/product-images.json';
const p = (id: string) => byId[id];
describe('physical placement and complete imagery', () => {
  it.each([
    ['mirror-caps--1', 'Exterior side'],
    ['phone-mounts--7', 'Interior door'],
    ['door-warning-lights--1', 'Doors'],
    ['personalised-puddle-lights--1', 'Doors'],
    ['panoramic-roof-sunshades--1', 'Roof'],
    ['roof-rack--1', 'Roof rack'],
    ['frunk-storage--1', 'Frunk'],
    ['trunk-refrigerators--1', 'Boot and sub-trunk'],
    ['camping-mattresses--1', 'Camping'],
    ['main-screen-swivel--1', 'Dashboard/centre screen'],
  ])('%s uses %s', (id, view) => expect(fittingView(p(id))).toBe(view));
  it('separates closed exterior from hidden storage and roof interiors', () => {
    for (const view of ['Front', 'Rear', 'Exterior side']) {
      const items = productsForView(products, view);
      expect(
        items.some((p) => /FRUNK|TRUNK|HVAC|PANORAMIC/.test(p.category)),
      ).toBe(false);
    }
    const side = productsForView(products, 'Exterior side');
    expect(side).toContain(p('mirror-caps--1'));
    expect(side).toContain(p('wheel-covers--2'));
    expect(productsForView(products, 'Roof')).not.toContain(p('roof-rack--1'));
  });
  it('retains wheel and dashboard camera context', () => {
    for (const p of productsForView(products, 'Wheels'))
      expect(previewViewForProduct(p, 'Wheels')).toBe('Wheels');
    for (const p of productsForView(products, 'Dashboard/centre screen'))
      expect(previewViewForProduct(p, 'Dashboard/centre screen')).toBe(
        'Dashboard/centre screen',
      );
  });
  it('every product is reachable in a view and has image provenance', () => {
    const ids = new Set(
      vehicleViews
        .flatMap((v) => productsForView(products, v))
        .map((p) => p.id),
    );
    expect(ids.size).toBe(230);
    expect(Object.keys(audit)).toHaveLength(230);
    const hashes = Object.values(photos).map((p) => p.pixelHash);
    expect(new Set(hashes).size).toBe(hashes.length);
    for (const [id, record] of Object.entries(photos)) {
      expect(record.match).toBe('exact-product');
      expect(record.auditVersion).toBe(4);
      expect((audit as Record<string, { status: string }>)[id].status).toBe(
        'verified',
      );
    }
    for (const [id, record] of Object.entries(audit))
      if (record.status === 'unresolved') expect(photos).not.toHaveProperty(id);
  });
});

describe('wheel compatibility and persistent axle choices', () => {
  it('choosing a cover or replacement wheel replaces the previous design, preserving notes', () => {
    let s = chooseWheel(initialState(), 'wheel-covers--1');
    s.decisions['wheel-covers--1'].notes = 'Keep as an alternative';
    s = chooseWheel(s, 'actual-replacement-wheels--1');
    expect(chosen(p('wheel-covers--1'), s)).toBe(false);
    expect(s.decisions['wheel-covers--1'].notes).toBe('Keep as an alternative');
    expect(wheelAssignments(s)).toMatchObject({
      mix: false,
      front: 'actual-replacement-wheels--1',
      rear: 'actual-replacement-wheels--1',
    });
  });
  it('allows different front/rear styles without false duplicate conflict and can remove one axle', () => {
    let s = setWheelMix(chooseWheel(initialState(), 'wheel-covers--1'), true);
    s = chooseWheel(s, 'wheel-covers--2', 'rear');
    expect(wheelAssignments(JSON.parse(JSON.stringify(s)))).toEqual({
      mix: true,
      front: 'wheel-covers--1',
      rear: 'wheel-covers--2',
    });
    expect(conflicts(s).filter((g) => g.label.includes('WHEEL'))).toHaveLength(
      0,
    );
    s = removeWheel(s, 'wheel-covers--1', 'front');
    expect(wheelAssignments(s)).toEqual({ mix: true, rear: 'wheel-covers--2' });
    expect(chosen(p('wheel-covers--2'), s)).toBe(true);
  });
  it('disabling mix applies the front style to both and demotes only the unused design', () => {
    let s = setWheelMix(chooseWheel(initialState(), 'wheel-covers--1'), true);
    s = chooseWheel(s, 'wheel-covers--2', 'rear');
    s = setWheelMix(s, false);
    expect(wheelAssignments(s)).toEqual({
      mix: false,
      front: 'wheel-covers--1',
      rear: 'wheel-covers--1',
    });
    expect(chosen(p('wheel-covers--2'), s)).toBe(false);
  });
  it('migration resolves legacy conflicting styles only once; rejection clears both axles', () => {
    let s = initialState();
    s.decisions['wheel-covers--1'] = { status: 'Preferred', notes: '' };
    s.decisions['wheel-covers--2'] = { status: 'Preferred', notes: '' };
    s = normaliseWheelSelection(s);
    expect(normaliseWheelSelection(s)).toBe(s);
    expect(
      products.filter((p) => /wheel-covers--[12]/.test(p.id) && chosen(p, s)),
    ).toHaveLength(1);
    s = setStatus(s, wheelAssignments(s).front!, 'Rejected');
    expect(wheelAssignments(s)).toEqual({ mix: false });
  });
});
