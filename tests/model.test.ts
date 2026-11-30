import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import suppliedInventory from '../src/data/accessories.json';
import {
  products,
  excluded,
  initialState,
  assessment,
  ranked,
  moveRank,
  selectWinner,
  setStatus,
  statusOf,
  totals,
  saveState,
  loadState,
  exportBackup,
  importBackup,
  STORAGE_KEY,
  conflicts,
  dependencies,
  placeInPhase,
  selected,
  csv,
  modeScore,
} from '../src/lib/model';
const named = (name: string) => {
  const p = products.find((p) => p.name === name);
  if (!p) throw new Error(name);
  return p;
};
describe('canonical evidence integrity', () => {
  it('matches every supplied active name exactly once, in the same source order', () => {
    const source = fs.readFileSync('canonical-brief.txt', 'utf8');
    const active = source
      .split('10. CANONICAL ACTIVE INVENTORY')[1]
      .split('11. EXCLUDED / INCOMPATIBLE INVENTORY')[0];
    const names = [...active.matchAll(/^\d+\. (.+)\r?$/gm)].map((m) =>
      m[1].trim(),
    );
    expect(suppliedInventory.map((p) => p.name)).toEqual(names);
    expect(products.map(p=>p.id)).toEqual(suppliedInventory.map(p=>p.id));
    expect(products).toHaveLength(230);
    expect(new Set(products.map((p) => p.id)).size).toBe(230);
  });
  it('preserves all 20 explicit excluded entries and their URLs', () => {
    const source = fs.readFileSync('canonical-brief.txt', 'utf8');
    const text = source
      .split('11. EXCLUDED / INCOMPATIBLE INVENTORY')[1]
      .split('12. INITIAL RECOMMENDED')[0];
    const names = [...text.matchAll(/^\d+\. (.+)\r?$/gm)].map((m) =>
      m[1].trim(),
    );
    expect(excluded.map((p) => p.name)).toEqual(names);
    expect(excluded).toHaveLength(20);
    expect(excluded.every((p) => !products.some((q) => p.id === q.id))).toBe(
      true,
    );
  });
  it('retains every supplied active URL in its original record', () => {
    const source = fs
      .readFileSync('canonical-brief.txt', 'utf8')
      .split('10. CANONICAL ACTIVE INVENTORY')[1]
      .split('11. EXCLUDED / INCOMPATIBLE INVENTORY')[0];
    const urls = [...new Set(source.match(/https?:\/\/[^\s]+/g))];
    const loaded = suppliedInventory.flatMap((p) => p.urls);
    for (const url of urls) expect(loaded).toContain(url);
  });
  it('keeps unknown values null and creator quotes explicitly labelled', () => {
    for (const p of products) {
      if (/^(?:Kit )?Price: (?:varies\/)?unknown$/m.test(p.priceDisplay))
        expect(p.numericPrice).toBeNull();
      if (p.priceConfidence === 'Previously verified')
        expect(p.lastChecked).toBe('2026-09-06');
    }
    expect(named('Hybrid Blind-Spot Monitor 3.0 PRO').priceConfidence).toBe(
      'Creator/video quote',
    );
    expect(named('Powermate Pro / Powermate Boost').priceDisplay).toContain(
      '$995',
    );
    expect(named('Powermate Pro / Powermate Boost').priceDisplay).toContain(
      '$790',
    );
    expect(named('Carlinkit T2C').priceDisplay).toContain('$60');
  });
});
describe('vehicle and decision rules', () => {
  it('starts in the UK RHD pre-Juniper profile, with no invented hardware', () => {
    const s = initialState();
    expect(s.profile.steering).toBe('RHD');
    expect(s.profile.hardware).toBe('Unknown');
    expect(s.profile.processor).toBe('Unknown');
    expect(s.profile.factoryRear).toBe(false);
    expect(s.profile.aftermarketRear).toBe(false);
  });
  it('shows the supplied Highland/Juniper dashboard display but blocks it for the target car', () => {
    const display = named('Tesla Dashboard Display');
    expect(display.description).toContain('Android Auto');
    expect(display.description).toContain('tyre PSI');
    expect(display.description).toContain('rainbow road');
    expect(assessment(display, initialState().profile).state).toBe(
      'Incompatible/excluded',
    );
  });
  it('enforces AMD, wheel and rear-screen requirements dynamically', () => {
    const v = initialState().profile;
    expect(assessment(named('Circular BSM indicators'), v).state).toBe(
      'Needs exact fitment check',
    );
    expect(
      assessment(named('Circular BSM indicators'), { ...v, processor: 'Intel' })
        .state,
    ).toBe('Incompatible/excluded');
    expect(
      assessment(named('EVBase 21-inch rim protectors'), { ...v, wheels: '19' })
        .state,
    ).toBe('Incompatible/excluded');
    expect(
      assessment(named('EVBase 21-inch rim protectors'), { ...v, wheels: '21' })
        .state,
    ).not.toBe('Incompatible/excluded');
    expect(assessment(named('Rear-screen protector'), v).state).toBe(
      'Incompatible/excluded',
    );
    expect(
      assessment(named('Rear-screen protector'), {
        ...v,
        aftermarketRear: true,
      }).state,
    ).not.toBe('Incompatible/excluded');
  });
  it('never enables an unconfirmed Level 2 charger or auto-confirms Powermate', () => {
    const s = initialState();
    const p = named('Taranasa or other “Level 2” charger');
    expect(() => selectWinner(s, p.id)).toThrow();
    expect(
      assessment(named('Powermate Pro / Powermate Boost'), {
        ...s.profile,
        hardware: 'HW4',
        trim: 'Performance',
      }).state,
    ).toBe('Needs exact fitment check');
  });
  it('supports custom rankings without losing alternatives or altering the seed', () => {
    const p = products[1];
    const s = moveRank(initialState(), p.id, -1);
    expect(ranked(p.category, s)[0].id).toBe(p.id);
    expect(ranked(p.category, initialState())[0].id).toBe(products[0].id);
    expect(ranked(p.category, s)).toHaveLength(7);
  });
  it('maintains exactly one personal winner and preserves rejected alternatives', () => {
    let s = selectWinner(initialState(), products[0].id);
    s = selectWinner(s, products[1].id);
    expect(s.winners[products[0].category]).toBe(products[1].id);
    expect(statusOf(products[0], s)).toBe('Considering');
    s = setStatus(s, products[0].id, 'Rejected');
    expect(statusOf(products[0], s)).toBe('Rejected');
    expect(products).toHaveLength(230);
  });
  it('lenses score temporarily without overwriting personal ranking', () => {
    const s = selectWinner(initialState(), products[1].id);
    const original = exportBackup(s);
    modeScore(products[0], 'Camping');
    expect(exportBackup({ ...s })).toContain(s.winners[products[0].category]);
    expect(s.mode).toBe('Essentials');
    expect(JSON.parse(original).state.winners).toEqual(s.winners);
  });
  it('excludes a stale wheel selection from totals after profile change without erasing its record', () => {
    let s = initialState();
    s.profile.wheels = '21';
    const p = named('EVBase 21-inch rim protectors');
    s = selectWinner(s, p.id);
    s.profile.wheels = '19';
    expect(selected(s).some((q) => q.id === p.id)).toBe(false);
    expect(s.decisions[p.id].status).toBe('Preferred');
  });
  it('replaces competing displays and still warns for duplicate Commander bundles', () => {
    let s = placeInPhase(initialState(), products[1].id, 'Day 1 essentials');
    s = placeInPhase(s, products[0].id, 'Technology phase');
    s = placeInPhase(s, named('S3XY Knob + Commander').id, 'Technology phase');
    expect(conflicts(s).some((c) => c.label.includes('DRIVER DISPLAY'))).toBe(
      false,
    );
    expect(conflicts(s).some((c) => c.label.includes('COMMANDER'))).toBe(true);
  });
  it('tracks Commander dependencies from owned hardware or selected bundles', () => {
    const p = named('S3XY Dash standalone');
    let s = initialState();
    expect(dependencies(p, s)).toHaveLength(1);
    s.profile.commander = true;
    expect(dependencies(p, s)).toHaveLength(0);
    s.profile.commander = false;
    s = selectWinner(s, named('S3XY Knob + Commander').id);
    expect(dependencies(p, s)).toHaveLength(0);
  });
});
describe('honest arithmetic and durable storage', () => {
  it('counts the shared S3XY Strip purchase once across its two supplied functions', () => {
    const items = [named('S3XY Strip + Controller'), named('S3XY Strip')];
    const total = totals(items, { USD: null, EUR: 1 });
    expect(total.sums.EUR).toBe(118.73);
    expect(total.included).toBe(1);
  });
  it('separates currencies, manual estimates, discounts and unknown prices', () => {
    const items = [
      named('JOWUA matte tempered-glass protector'),
      named('Hybrid Blind-Spot Monitor 3.0 PRO'),
      named('S3XY Dash + Commander'),
      named('Teslasy T9 Instrument Cluster'),
    ];
    const t = totals(items, { USD: 0.75, EUR: 0.85 });
    expect(t.knownGBP).toBe(30);
    expect(t.sums.USD).toBe(237.3);
    expect(t.savings.USD).toBeCloseTo(101.7);
    expect(t.estimated).toBeCloseTo(237.3 * 0.75 + 424.74 * 0.85);
    expect(t.unknown).toBe(1);
    expect(totals(items, { USD: null, EUR: null }).unconverted).toBe(2);
  });
  it('does not turn an included feature into a second purchase', () => {
    const t = totals(
      [
        named('S3XY Dash + Commander'),
        named('S3XY Dash integrated BSM'),
        named('S3XY Dash CarPlay/Android Auto'),
      ],
      { USD: null, EUR: 1 },
    );
    expect(t.sums.EUR).toBe(424.74);
    expect(t.included).toBe(2);
  });
  it('round-trips winner, phase and status through browser storage', () => {
    let s = selectWinner(initialState(), products[0].id);
    s = placeInPhase(s, products[0].id, 'Technology phase');
    saveState(localStorage, s);
    const loaded = loadState(localStorage);
    expect(loaded).toEqual(s);
    expect(loaded.winners[products[0].category]).toBe(products[0].id);
    localStorage.removeItem(STORAGE_KEY);
  });
  it('validates imported backup schema, IDs, rankings and safe URLs', () => {
    const s = selectWinner(initialState(), products[0].id);
    expect(importBackup(exportBackup(s))).toEqual(s);
    const b = JSON.parse(exportBackup(s));
    b.state.decisions['unknown-id'] = { status: 'Bought', notes: '' };
    // Retired IDs are set aside rather than blocking the whole restore.
    expect(importBackup(JSON.stringify(b)).decisions['unknown-id']).toBeUndefined();
    delete b.state.decisions['unknown-id'];
    b.state.rates.USD = -1;
    expect(() => importBackup(JSON.stringify(b))).toThrow();
    b.state.rates.USD = 1;
    b.state.research[products[0].id] = {
      price: '$1',
      date: '2026-09-06',
      url: 'javascript:alert(1)',
      fitment: '',
      screenshot: '',
      confidence: 'Unverified',
    };
    expect(() => importBackup(JSON.stringify(b))).toThrow();
  });
  it('does not overwrite corrupt stored data on read failure', () => {
    localStorage.setItem(STORAGE_KEY, 'broken');
    expect(() => loadState(localStorage)).toThrow();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('broken');
    localStorage.removeItem(STORAGE_KEY);
  });
  it('exports notes and original wording with CSV quoting and formula protection', () => {
    const s = initialState();
    s.decisions[products[0].id] = {
      status: 'Considering',
      notes: '=HYPERLINK("evil")',
    };
    const out = csv([products[0]], s);
    expect(out).toContain("'=HYPERLINK");
    expect(out).toContain('€424.74, previously verified');
  });
});
