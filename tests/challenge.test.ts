import { describe, it, expect } from 'vitest';
import {
  initialState,
  assessment,
  selected,
  setStatus,
} from '../src/lib/model';
import { competingSelections } from '../src/lib/selectionRules';
import {
  buildChallengePackage,
  exteriorPaintForProfile,
  exteriorPaintPresets,
} from '../src/lib/challenge';

describe('essentials challenge & exterior paint presets', () => {
  it('builds a coherent starter package under the requested GBP cap without overlaps', () => {
    const state = initialState();
    const pkg = buildChallengePackage(state, 1000);

    expect(pkg.items.length).toBeGreaterThan(0);
    expect(pkg.totalGBP).toBeLessThanOrEqual(1000);
    expect(pkg.knownGBP + pkg.estimatedGBP).toBeCloseTo(pkg.totalGBP, 5);
    expect(pkg.remainingGBP).toBeCloseTo(1000 - pkg.totalGBP, 5);

    const seenCategories = new Set<string>();
    for (const entry of pkg.items) {
      expect(seenCategories.has(entry.product.category)).toBe(false);
      seenCategories.add(entry.product.category);
      expect(assessment(entry.product, state.profile).state).not.toBe(
        'Incompatible/excluded',
      );
      expect(entry.gbpCost).toBeGreaterThan(0);
      for (const other of pkg.items) {
        if (other.product.id !== entry.product.id) {
          expect(competingSelections(entry.product, other.product)).toBe(false);
        }
      }
    }
  });

  it('adds starter items up to a tighter cap and stays non-destructive to user state', () => {
    const before = initialState();
    const beforeSelectedCount = selected(before).length;
    const pkg = buildChallengePackage(before, 250);

    expect(pkg.totalGBP).toBeLessThanOrEqual(250);
    expect(selected(before)).toHaveLength(beforeSelectedCount);
    expect(buildChallengePackage(before, 0).items).toHaveLength(0);
  });

  it('avoids competing against products already selected in the garage build', () => {
    let state = initialState();
    const pkgAll = buildChallengePackage(state, 1000);
    const first = pkgAll.items[0]?.product;
    expect(first).toBeTruthy();
    state = setStatus(state, first!.id, 'Plan to buy');
    const pkgNext = buildChallengePackage(state, 1000);
    expect(pkgNext.items.some((x) => x.product.id === first!.id)).toBe(false);
    expect(
      pkgNext.items.every((x) => !competingSelections(x.product, first!)),
    ).toBe(true);
  });

  it('maps every profile exterior colour to a distinct 3D paint preset', () => {
    expect(exteriorPaintPresets).toHaveLength(6);
    const hexes = new Set(
      exteriorPaintPresets.map(
        (preset) => exteriorPaintForProfile(preset.profileValue).hex,
      ),
    );
    expect(hexes.size).toBe(6);
    expect(exteriorPaintForProfile('Pearl white').label).toMatch(/Pearl/i);
  });
});
