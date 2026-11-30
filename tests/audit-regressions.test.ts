import { describe, it, expect } from 'vitest';
import {
  initialState,
  exportBackup,
  importBackup,
  migrateBackup,
  products,
  byId,
  categories,
  assessment,
  totals,
  unmetDependencies,
  STORAGE_KEY,
} from '../src/lib/model';
import { buildChallengePackage } from '../src/lib/challenge';
import { parseRoute } from '../src/lib/route';
import { readRecoveryPayload, readStoredGarage, RECOVERY_KEY } from '../src/lib/persistence';
import { chooseAccessoryFinish, finishGroups, selectedFinish } from '../src/lib/accessoryFinishes';
import { wheelCover } from '../src/lib/accessoryGeometry';
import { Box3, Mesh, MeshPhysicalMaterial } from 'three';

const pages = ['Garage', 'Catalogue', 'My build'];

describe('route parsing', () => {
  it('falls back to Garage for malformed percent-encoding instead of throwing', () => {
    expect(parseRoute('#%E0%A4%A', pages)).toBe('Garage');
    expect(parseRoute('#%', pages)).toBe('Garage');
  });
  it('decodes known pages and rejects unknown ones', () => {
    expect(parseRoute('#My%20build', pages)).toBe('My build');
    expect(parseRoute('#Nope', pages)).toBe('Garage');
    expect(parseRoute('', pages)).toBe('Garage');
  });
});

describe('stored garage recovery', () => {
  function memoryStorage(initial: Record<string, string> = {}) {
    const data = { ...initial };
    return {
      data,
      getItem: (k: string) => (k in data ? data[k] : null),
      setItem: (k: string, v: string) => {
        data[k] = v;
      },
    };
  }
  it('copies an unreadable payload to a recovery key and pauses saving', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{not json' });
    const result = readStoredGarage(storage);
    expect(result.savesPaused).toBe(true);
    expect(storage.data[RECOVERY_KEY]).toBe('{not json');
    expect(storage.data[STORAGE_KEY]).toBe('{not json');
  });
  it('does not overwrite an earlier recovery copy', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: 'second bad',
      [RECOVERY_KEY]: 'first bad',
    });
    readStoredGarage(storage);
    expect(storage.data[RECOVERY_KEY]).toBe('first bad');
    expect(readRecoveryPayload(storage)).toBe('second bad');
  });
  it('pauses saving if the browser refuses access to storage', () => {
    const storage = {
      getItem: () => { throw new Error('Storage access denied'); },
      setItem: () => { throw new Error('Storage access denied'); },
    };
    expect(readStoredGarage(storage).savesPaused).toBe(true);
  });
  it('loads a valid garage and keeps saving enabled', () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: exportBackup(initialState()),
    });
    const result = readStoredGarage(storage);
    expect(result.savesPaused).toBe(false);
    expect(result.state.version).toBe(1);
  });

  it('adopts Slate once and keeps an explicit later theme choice', () => {
    const old = { ...initialState(), appearanceVersion: undefined, theme: 'Pearl Studio' as const };
    const storage = memoryStorage({ [STORAGE_KEY]: exportBackup(old) });
    const migrated = readStoredGarage(storage).state;
    expect(migrated.theme).toBe('Slate Studio');
    storage.setItem(STORAGE_KEY, exportBackup({ ...migrated, theme: 'Midnight Graphite' }));
    expect(readStoredGarage(storage).state.theme).toBe('Midnight Graphite');
  });
});

describe('supplier finishes', () => {
  it('restores disc and cap finishes independently and uses both colours in the model', () => {
    const product = byId['wheel-covers--2'];
    let state = chooseAccessoryFinish(initialState(), product, 'finish', 'white');
    state = chooseAccessoryFinish(state, product, 'centre-cap', 'metallic-red');
    const restored = importBackup(exportBackup(state));
    const face = selectedFinish(product.id, restored)?.colour;
    const centreCap = selectedFinish(product.id, restored, 'centre-cap')?.colour;
    expect(restored.decisions[product.id].status).toBe('Considering');
    const rendered = wheelCover('disc', { face, centreCap });
    const colours = rendered.children.flatMap((part) =>
      part instanceof Mesh && part.material instanceof MeshPhysicalMaterial
        ? ['#' + part.material.color.getHexString()]
        : [],
    );
    expect(colours).toContain(face);
    expect(colours).toContain(centreCap);
    expect(face).not.toBe(centreCap);
    expect(new Box3().setFromObject(rendered.getObjectByName('disc-face')!).min.z).toBeGreaterThan(0);
  });

  it('does not list the 21-inch carbon RimCase for 20-inch wheels', () => {
    const state = initialState();
    state.profile.wheels = '20';
    const [finishes] = finishGroups('rim-protectors--1', state);
    expect(finishes.options.map(({ id }) => id)).toEqual(['20-black']);
  });
});

describe('backup migration', () => {
  it('keeps an older ranking when the catalogue gains a product', () => {
    const category = categories.find(
      (c) => products.filter((p) => p.category === c).length > 2,
    )!;
    const ids = products.filter((p) => p.category === category).map((p) => p.id);
    const older = ids.slice(0, -1).reverse();
    const s = { ...initialState(), rankings: { [category]: older } };
    const raw = JSON.stringify({ app: 'Vesper Garage', state: s });
    expect(() => importBackup(raw)).not.toThrow();
    const { state, notes } = migrateBackup(raw);
    expect(state.rankings[category].slice(0, older.length)).toEqual(older);
    expect(state.rankings[category]).toHaveLength(ids.length);
    expect(notes.join(' ')).toMatch(/ranking/i);
  });
  it('drops decisions for products no longer in the catalogue and reports them', () => {
    const s = {
      ...initialState(),
      decisions: { 'retired-product--9': { status: 'Preferred' } },
    };
    const raw = JSON.stringify({ app: 'Vesper Garage', state: s });
    const { state, notes } = migrateBackup(raw);
    expect(state.decisions['retired-product--9']).toBeUndefined();
    expect(notes.join(' ')).toMatch(/1 .*no longer/i);
  });
});

describe('challenge shares the build rules', () => {
  it('uses the same currency conversion and kit totals as My Build', () => {
    const state = { ...initialState(), rates: { USD: 0.8, EUR: 0.85 } };
    const result = buildChallengePackage(state, 5000);
    const build = totals(result.items.map((item) => item.product), state.rates);
    expect(result.estimatedGBP).toBeGreaterThan(0);
    expect(result.knownGBP).toBeCloseTo(build.knownGBP);
    expect(result.estimatedGBP).toBeCloseTo(build.estimated);
    expect(result.totalGBP).toBeCloseTo(build.gbpTotal);
  });
  it('respects a zero budget instead of falling back to £1,000', () => {
    const s = { ...initialState(), budget: 0 };
    expect(buildChallengePackage(s).items).toHaveLength(0);
  });
  it('owning a Commander does not waive unrelated prerequisites', () => {
    const s = initialState();
    s.profile = { ...s.profile, commander: true };
    const pkg = buildChallengePackage(s, 5000);
    for (const entry of pkg.items) {
      const missing = unmetDependencies(
        entry.product,
        s,
        pkg.items.map((i) => i.product),
      );
      expect(missing.map((id) => byId[id]?.name ?? id)).toEqual([]);
    }
  });
  it('explains why candidates were left out', () => {
    const pkg = buildChallengePackage(initialState(), 50);
    expect(pkg.excluded.length).toBeGreaterThan(0);
    expect(pkg.excluded.every((e) => e.reason.length > 0)).toBe(true);
  });
});

describe('catalogue guards', () => {
  it('keeps exact fitment restrictions when suppliers rename products', () => {
    const profile = initialState().profile;
    const ids = [
      'other-rear-passenger-accessories--4',
      'uk-mobile-home-charging--4',
      'blind-spot-monitoring--5',
      'rim-protectors--4',
      'rim-protectors--1',
      'performance-vehicle-control--1',
      'performance-vehicle-control--2',
    ];
    const vehicle = { ...profile, wheels: '19' as const, processor: 'Intel' as const };
    for (const id of ids) {
      const product = byId[id];
      expect(assessment({ ...product, name: 'Renamed product' }, vehicle)).toEqual(
        assessment(product, vehicle),
      );
    }
  });
  it('every product named by a special dependency rule still exists', () => {
    const exact = ['S3XY Commander alone', 'S3XY Dash + Commander'];
    const names = products.map((p) => p.name);
    for (const name of exact) expect(names).toContain(name);
  });
  it('documented counts match the inventory', async () => {
    const fs = await import('node:fs');
    const readme = fs.readFileSync('README.md', 'utf8');
    const { excluded } = await import('../src/lib/model');
    expect(readme).toContain(`${products.length} accessory candidates`);
    expect(readme).toContain(`${categories.length} decision groups`);
    expect(readme).toContain(`${excluded.length} original exclusions`);
    expect(readme).not.toMatch(/cryptographic/i);
  });
});
