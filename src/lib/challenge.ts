import {
  products,
  usable,
  chosen,
  byId,
  firstWaveNames,
  totals,
  unmetDependencies,
  type Product,
  type Profile,
  type State,
} from './model';
import { competingSelections } from './selectionRules';

export type ExteriorPaintPreset = {
  profileValue: Profile['exterior'];
  label: string;
  hex: string;
  roughness: number;
  metalness: number;
};

export const exteriorPaintPresets: ExteriorPaintPreset[] = [
  {
    profileValue: 'Graphite',
    label: 'Stealth Grey / Graphite',
    hex: '#464c52',
    roughness: 0.24,
    metalness: 0.42,
  },
  {
    profileValue: 'Pearl white',
    label: 'Pearl White Multi-Coat',
    hex: '#f5f5f2',
    roughness: 0.24,
    metalness: 0.25,
  },
  {
    profileValue: 'Black',
    label: 'Solid Black',
    hex: '#14171a',
    roughness: 0.18,
    metalness: 0.3,
  },
  {
    profileValue: 'Blue',
    label: 'Deep Blue Metallic',
    hex: '#193764',
    roughness: 0.22,
    metalness: 0.45,
  },
  {
    profileValue: 'Red',
    label: 'Ultra Red',
    hex: '#8a1921',
    roughness: 0.2,
    metalness: 0.4,
  },
  {
    profileValue: 'Silver',
    label: 'Quicksilver',
    hex: '#aeb5bc',
    roughness: 0.22,
    metalness: 0.55,
  },
];

export function exteriorPaintForProfile(
  exterior: Profile['exterior'],
): ExteriorPaintPreset {
  return (
    exteriorPaintPresets.find((preset) => preset.profileValue === exterior) ||
    exteriorPaintPresets[0]
  );
}

export type ChallengePackageItem = {
  product: Product;
  gbpCost: number;
  isEstimate: boolean;
};

export type ChallengeExclusion = { product: Product; reason: string };

export type ChallengePackage = {
  items: ChallengePackageItem[];
  /** Usable candidates left out, each with the rule that excluded it. */
  excluded: ChallengeExclusion[];
  knownGBP: number;
  estimatedGBP: number;
  totalGBP: number;
  remainingGBP: number;
  skippedUnconverted: number;
};

const essentialTags = ['Protection', 'Emergency', 'Storage'];

/**
 * Selects a coherent, non-overlapping starter package within the budget from
 * active priced products, using the same dependency, kit and price rules as
 * My Build. Never modifies user state.
 */
export function buildChallengePackage(
  state: State,
  capGBP = state.budget,
): ChallengePackage {
  const effectiveCap = Math.max(0, capGBP);
  const firstWaveSet = new Set(firstWaveNames);
  const chosenExisting = products.filter((p) => chosen(p, state));
  const chosenIds = new Set(chosenExisting.map((p) => p.id));
  const kitsOwned = new Set(
    chosenExisting.map((p) => p.purchaseKey).filter(Boolean),
  );
  const essential = (p: Product) =>
    essentialTags.some((t) => p.tags.includes(t)) ? 0 : 1;
  const candidates = products
    .filter((p) => usable(p, state) && !p.purchaseFamily && !chosenIds.has(p.id))
    .sort(
      (a, b) =>
        (firstWaveSet.has(a.name) ? 0 : 1) - (firstWaveSet.has(b.name) ? 0 : 1) ||
        essential(a) - essential(b) ||
        a.rank - b.rank,
    );

  const picked: ChallengePackageItem[] = [];
  const excludedItems: ChallengeExclusion[] = [];
  const skip = (product: Product, reason: string) =>
    excludedItems.push({ product, reason });
  let knownGBP = 0;
  let estimatedGBP = 0;
  let skippedUnconverted = 0;

  for (const p of candidates) {
    if (p.purchaseKey && kitsOwned.has(p.purchaseKey)) {
      skip(p, 'Already included in a kit you have chosen');
      continue;
    }
    const price = totals([p], state.rates);
    if (price.unknown) {
      skip(p, 'No numeric price recorded');
      continue;
    }
    if (price.unconverted) {
      skippedUnconverted++;
      skip(p, `No ${p.currency} to GBP rate set in Settings`);
      continue;
    }
    if (price.gbpTotal <= 0) {
      skip(p, 'No positive price recorded');
      continue;
    }
    if (knownGBP + estimatedGBP + price.gbpTotal > effectiveCap) {
      skip(p, 'Does not fit the remaining budget');
      continue;
    }
    const overlap =
      picked.find(
        (e) =>
          e.product.category === p.category || competingSelections(e.product, p),
      )?.product ||
      chosenExisting.find(
        (q) => q.category === p.category || competingSelections(q, p),
      );
    if (overlap) {
      skip(p, `Overlaps with ${overlap.name}`);
      continue;
    }
    const missing = unmetDependencies(
      p,
      state,
      picked.map((e) => e.product),
    );
    if (missing.length) {
      skip(
        p,
        'Needs ' + missing.map((id) => byId[id]?.name ?? id).join(', ') + ' first',
      );
      continue;
    }
    picked.push({
      product: p,
      gbpCost: price.gbpTotal,
      isEstimate: price.estimated > 0,
    });
    if (p.purchaseKey) kitsOwned.add(p.purchaseKey);
    knownGBP += price.knownGBP;
    estimatedGBP += price.estimated;
  }

  const totalGBP = knownGBP + estimatedGBP;
  // Actionable reasons first; unpriced items belong to the Research queue.
  const unpriced = (e: ChallengeExclusion) =>
    e.reason === 'No numeric price recorded' ? 1 : 0;
  return {
    items: picked,
    excluded: excludedItems.sort((a, b) => unpriced(a) - unpriced(b)),
    knownGBP,
    estimatedGBP,
    totalGBP,
    remainingGBP: Math.max(0, effectiveCap - totalGBP),
    skippedUnconverted,
  };
}
