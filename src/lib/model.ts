import { competingSelections, selectionSlots } from './selectionRules';
import inventory from '../data/accessories.json';
import replacementData from '../data/catalogue-replacements.json';
import exclusions from '../data/excluded.json';
import { z } from 'zod';
export type Product = Omit<
  (typeof inventory)[number],
  | 'requiredVehicleAttributes'
  | 'dependencies'
  | 'overlapsWith'
  | 'replaces'
  | 'complements'
> & {
  requiredVehicleAttributes: string[];
  dependencies: string[];
  overlapsWith: string[];
  replaces: string[];
  complements: string[];
};
const replacementPatches=replacementData as Record<string,{patch:Partial<Product>}>;
export const products: Product[] = inventory.map(p=>({...p,...replacementPatches[p.id]?.patch}));
export const excluded = exclusions;
export const byId = Object.fromEntries(products.map((p) => [p.id, p]));
export const categories = [...new Set(products.map((p) => p.category))];
export const statuses = [
  'Considering',
  'Shortlisted',
  'Preferred',
  'Plan to buy',
  'Bought',
  'Installed',
  'Rejected',
  'Needs research',
  'Excluded',
] as const;
export type Status = (typeof statuses)[number];
export const phases = [
  'Day 1 essentials',
  'First month',
  'Comfort phase',
  'Technology phase',
  'Protection phase',
  'Road-trip/camping phase',
  'Performance phase',
  'Later/luxury',
  'Rejected',
  'Installed',
] as const;
export const modes = [
  'Essentials',
  'Protection First',
  'Tech-Luxury',
  'OEM+',
  'Road Trip',
  'Camping',
  'Performance',
  'Executive Comfort',
  'Budget Build',
  'Maximum Gadget Build',
];
export const themes = [
  'Slate Studio',
  'Midnight Graphite',
  'Pearl Studio',
  'Electric Touring',
] as const;
const text = z.string().max(10000);
export const profileSchema = z.object({
  registration: text,
  buildMonth: text,
  steering: z.enum(['RHD', 'LHD']),
  trim: z.enum(['Unknown', 'RWD', 'Long Range AWD', 'Performance']),
  processor: z.enum(['Unknown', 'AMD Ryzen', 'Intel']),
  hardware: z.enum(['Unknown', 'HW3', 'HW4']),
  wheels: z.enum(['Unknown', '19', '20', '21']),
  seats: z.enum(['Unknown', '5', '7']),
  interior: text,
  exterior: text,
  console: text,
  factoryRear: z.boolean(),
  aftermarketRear: z.boolean(),
  commander: z.boolean(),
  existing: text,
  notes: text,
});
export type Profile = z.infer<typeof profileSchema>;
export const defaultProfile: Profile = {
  registration: '24 / 74 plate — considering',
  buildMonth: '',
  steering: 'RHD',
  trim: 'Unknown',
  processor: 'Unknown',
  hardware: 'Unknown',
  wheels: 'Unknown',
  seats: 'Unknown',
  interior: 'Black',
  exterior: 'Graphite',
  console: 'Unknown',
  factoryRear: false,
  aftermarketRear: false,
  commander: false,
  existing: '',
  notes:
    'Check build date, VIN, motor, battery and hardware before ordering. Registration is not proof of build specification.',
};
const decisionSchema = z.object({
  previewVariant: z.string().max(80).optional(),
  finishes: z.record(z.string().max(40), z.string().max(80)).optional(),
  status: z.enum(statuses),
  notes: text,
  phase: z.enum(phases).optional(),
});
const researchSchema = z.object({
  price: text,
  date: text,
  url: z
    .string()
    .max(2048)
    .refine((v) => !v || safeUrl(v), 'Use an http or https URL'),
  fitment: text,
  screenshot: text,
  confidence: z.enum(['Unverified', 'User checked', 'Agent-researched price']),
});
const studioSchema = z.object({
  name: z.string().max(100),
  text: z.string().max(100),
  font: z.enum(['Elegant serif', 'Modern sans', 'Monospace']),
  x: z.number().min(-180).max(180),
  y: z.number().min(-90).max(90),
  scale: z.number().min(0.2).max(2.5),
  rotation: z.number().min(-180).max(180),
  brightness: z.number().min(0.3).max(2),
  blur: z.number().min(0).max(8),
  shape: z.enum(['Oval', 'Circle', 'Wide']),
  colour: z.enum(['White', 'Two-colour', 'Full-colour simulation']),
  wet: z.boolean(),
  side: z.enum(['Left', 'Right']),
  image: z
    .string()
    .max(1500000)
    .refine(
      (v) =>
        !v || /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(v),
    ),
});
export type StudioDesign = z.infer<typeof studioSchema>;
export const defaultDesign: StudioDesign = {
  name: 'My first projection',
  text: 'VESPER',
  font: 'Elegant serif',
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  brightness: 1,
  blur: 1,
  shape: 'Oval',
  colour: 'White',
  wet: false,
  side: 'Left',
  image: '',
};
export const stateSchema = z.object({
  version: z.literal(1),
  recommendationsSeed: z.boolean().optional(),
  selectionRulesVersion: z.number().optional(),
  blankCanvasVersion: z.number().optional(),
  appearanceVersion: z.literal(1).optional(),
  sidebarCollapsed: z.boolean().optional(),
  wheelSetup: z
    .object({
      mix: z.boolean(),
      front: z.string().optional(),
      rear: z.string().optional(),
    })
    .optional(),
  profile: profileSchema,
  theme: z.enum(themes),
  mode: z.string().refine((v) => modes.includes(v)),
  decisions: z.record(z.string(), decisionSchema),
  rankings: z.record(z.string(), z.array(z.string()).max(1000)),
  winners: z.record(z.string(), z.string()),
  rates: z.object({
    USD: z.number().positive().max(100).nullable(),
    EUR: z.number().positive().max(100).nullable(),
  }),
  budget: z.number().min(0).max(10000000),
  research: z.record(z.string(), researchSchema),
  designs: z.array(studioSchema).max(20),
  installChecks: z.record(z.string(), z.boolean()),
  cohesion: z.array(z.string()).max(15),
  allowDuplicates: z.boolean(),
  assistantAccess: z.boolean().optional(),
});
export type State = z.infer<typeof stateSchema>;
export const initialState = (): State => ({
  version: 1,
  blankCanvasVersion: 1,
  appearanceVersion: 1,
  profile: { ...defaultProfile },
  theme: 'Slate Studio',
  mode: 'Essentials',
  decisions: {},
  rankings: {},
  winners: {},
  rates: { USD: null, EUR: null },
  budget: 1000,
  research: {},
  designs: [],
  installChecks: {},
  cohesion: ['Black interior', 'Graphite', 'OEM+'],
  allowDuplicates: false,
});
export const STORAGE_KEY = 'vesper-garage.v1';
export function safeUrl(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}
export function statusOf(p: Product, s: State): Status {
  return (
    s.decisions[p.id]?.status ||
    (statuses.includes(p.defaultStatus as Status)
      ? (p.defaultStatus as Status)
      : 'Considering')
  );
}
export function chosen(p: Product, s: State) {
  return (
    ['Preferred', 'Plan to buy', 'Bought', 'Installed'].includes(
      statusOf(p, s),
    ) ||
    Boolean(
      s.decisions[p.id]?.phase &&
      !['Rejected', 'Installed'].includes(s.decisions[p.id].phase!),
    )
  );
}
function setOrdinaryStatus(s: State, id: string, status: Status): State {
  if (!byId[id]) throw new Error('Unknown product');
  const p = byId[id];
  if (
    ['Preferred', 'Plan to buy', 'Bought', 'Installed'].includes(status) &&
    assessment(p, s.profile).state === 'Incompatible/excluded'
  )
    throw new Error('This item is excluded for this vehicle profile.');
  const next = structuredClone(s);
  next.decisions[id] = {
    ...next.decisions[id],
    notes: next.decisions[id]?.notes || '',
    status,
  };
  if (
    !['Preferred', 'Plan to buy', 'Bought', 'Installed'].includes(status) &&
    next.winners[p.category] === id
  )
    delete next.winners[p.category];
  if (['Rejected', 'Excluded'].includes(status)) {
    delete next.decisions[id].phase;
    if (status === 'Rejected') next.decisions[id].phase = 'Rejected';
  }
  if (status === 'Installed') next.decisions[id].phase = 'Installed';
  return next;
}
export const isWheelStyle = (p: Product) =>
  p.category === 'ACTUAL REPLACEMENT WHEELS' ||
  (p.category === 'WHEEL COVERS' && !/valve|centre cap/i.test(p.name));
export function wheelAssignments(s: State) {
  const first = products.find((p) => isWheelStyle(p) && chosen(p, s))?.id;
  return s.wheelSetup || { mix: false, front: first, rear: first };
}
export function chooseWheel(
  s: State,
  id: string,
  axle: 'both' | 'front' | 'rear' = 'both',
  status: Status = 'Preferred',
): State {
  if (!byId[id] || !isWheelStyle(byId[id]))
    throw new Error('Choose a wheel or wheel-cover design');
  const next = setOrdinaryStatus(s, id, status);
  const setup = { ...wheelAssignments(s) };
  const target = setup.mix ? axle : 'both';
  if (target === 'both' || target === 'front') setup.front = id;
  if (target === 'both' || target === 'rear') setup.rear = id;
  next.wheelSetup = setup;
  const keep = new Set([setup.front, setup.rear]);
  for (const p of products.filter(isWheelStyle)) {
    if (!keep.has(p.id) && chosen(p, next)) {
      next.decisions[p.id] = {
        ...next.decisions[p.id],
        status: 'Considering',
        notes: next.decisions[p.id]?.notes || '',
      };
      delete next.decisions[p.id].phase;
      if (next.winners[p.category] === p.id) delete next.winners[p.category];
    }
  }
  return next;
}
export function setWheelMix(s: State, mix: boolean): State {
  const next = { ...s, wheelSetup: { ...wheelAssignments(s), mix } };
  const id = next.wheelSetup.front || next.wheelSetup.rear;
  return !mix && id ? chooseWheel(next, id, 'both') : next;
}
export function normaliseWheelSelection(s: State): State {
  if (s.wheelSetup) return s;
  const p = products.find(
    (p) => isWheelStyle(p) && chosen(p, s) && usable(p, s),
  );
  return p
    ? chooseWheel(s, p.id, 'both', statusOf(p, s))
    : { ...s, wheelSetup: { mix: false } };
}
export function removeWheel(
  s: State,
  id: string,
  axle: 'front' | 'rear',
): State {
  const next = structuredClone(s);
  next.wheelSetup = { ...wheelAssignments(s) };
  if (next.wheelSetup[axle] === id) delete next.wheelSetup[axle];
  if (next.wheelSetup.front !== id && next.wheelSetup.rear !== id) {
    next.decisions[id] = {
      ...next.decisions[id],
      status: 'Considering',
      notes: next.decisions[id]?.notes || '',
    };
    delete next.decisions[id].phase;
    if (next.winners[byId[id].category] === id)
      delete next.winners[byId[id].category];
  }
  return next;
}
export function setStatus(s: State, id: string, status: Status): State {
  if (
    byId[id] &&
    isWheelStyle(byId[id]) &&
    ['Preferred', 'Plan to buy', 'Bought', 'Installed'].includes(status)
  )
    return chooseWheel(s, id, 'both', status);
  const next = setOrdinaryStatus(s, id, status);
  if (next.wheelSetup && byId[id] && isWheelStyle(byId[id])) {
    if (next.wheelSetup.front === id) delete next.wheelSetup.front;
    if (next.wheelSetup.rear === id) delete next.wheelSetup.rear;
  }
  if (chosen(byId[id], next)) {
    for (const other of products) {
      if (chosen(other, next) && competingSelections(byId[id], other))
        demoteSelection(next, other.id);
    }
  }
  return next;
}
function demoteSelection(s: State, id: string) {
  s.decisions[id] = {
    ...s.decisions[id],
    status: 'Considering',
    notes: s.decisions[id]?.notes || '',
  };
  delete s.decisions[id].phase;
  if (s.winners[byId[id].category] === id) delete s.winners[byId[id].category];
}
export function clearSelections(
  s: State,
  ids: string[] = products.map((p) => p.id),
): State {
  const next = structuredClone(s);
  for (const id of ids)
    if (byId[id] && chosen(byId[id], next)) {
      demoteSelection(next, id);
      if (next.wheelSetup?.front === id) delete next.wheelSetup.front;
      if (next.wheelSetup?.rear === id) delete next.wheelSetup.rear;
    }
  return next;
}
export function prepareBlankCanvas(s: State): State {
  const next =
    s.blankCanvasVersion === 1
      ? s
      : { ...clearSelections(s), blankCanvasVersion: 1 };
  return normaliseSelections(next);
}
export function normaliseSelections(s: State): State {
  if (s.selectionRulesVersion === 2) return s;
  const next = structuredClone(normaliseWheelSelection(s));
  const priority = (p: Product) =>
    (next.winners[p.category] === p.id ? 10 : 0) +
    ((
      { Installed: 4, Bought: 3, 'Plan to buy': 2, Preferred: 1 } as Record<
        string,
        number
      >
    )[statusOf(p, next)] || 0);
  const kept: Product[] = [];
  for (const p of products
    .filter((p) => chosen(p, next) && !isWheelStyle(p))
    .sort((a, b) => priority(b) - priority(a))) {
    if (kept.some((q) => competingSelections(p, q)))
      demoteSelection(next, p.id);
    else kept.push(p);
  }
  next.selectionRulesVersion = 2;
  return next;
}
export function selectWinner(s: State, id: string) {
  const p = byId[id];
  if (!p) throw new Error('Unknown product');
  let next = setStatus(s, id, 'Preferred');
  const old = next.winners[p.category];
  if (
    old &&
    competingSelections(p, byId[old]) &&
    statusOf(byId[old], next) === 'Preferred'
  )
    next = setStatus(next, old, 'Considering');
  next.winners[p.category] = id;
  return next;
}
export function placeInPhase(
  s: State,
  id: string,
  phase: (typeof phases)[number],
) {
  const next = setStatus(
    s,
    id,
    phase === 'Installed'
      ? 'Installed'
      : phase === 'Rejected'
        ? 'Rejected'
        : 'Plan to buy',
  );
  next.decisions[id].phase = phase;
  return next;
}
export function ranked(category: string, s: State) {
  const list = products.filter((p) => p.category === category);
  const custom = s.rankings[category];
  return list.sort((a, b) =>
    custom
      ? (custom.indexOf(a.id) < 0 ? 999 : custom.indexOf(a.id)) -
        (custom.indexOf(b.id) < 0 ? 999 : custom.indexOf(b.id))
      : a.rank - b.rank,
  );
}
export function moveRank(s: State, id: string, delta: number) {
  const p = byId[id];
  const ids = ranked(p.category, s).map((x) => x.id);
  const i = ids.indexOf(id);
  const j = Math.max(0, Math.min(ids.length - 1, i + delta));
  [ids[i], ids[j]] = [ids[j], ids[i]];
  return { ...s, rankings: { ...s.rankings, [p.category]: ids } };
}
export function assessment(
  p: Product,
  v: Profile,
): { state: string; note: string } {
  if (p.requiredVehicleAttributes.includes('Highland/Juniper'))
    return {
      state: 'Incompatible/excluded',
      note: 'Stated fitment is Model 3 Highland and Model Y Juniper, not this garage’s target pre-Juniper Model Y.',
    };
  if (p.id === 'uk-mobile-home-charging--4')
    return {
      state: 'Incompatible/excluded',
      note: 'Inactive: no explicit UK Type 2 model confirmed. North-American charging must not be activated.',
    };
  if (p.id === 'other-rear-passenger-accessories--4' && !v.aftermarketRear)
    return {
      state: 'Incompatible/excluded',
      note: 'No aftermarket rear screen is selected. A pre-Juniper Model Y has no stock rear touchscreen.',
    };
  if (p.id === 'rim-protectors--4' && v.wheels !== '21')
    return {
      state:
        v.wheels === 'Unknown'
          ? 'Needs exact fitment check'
          : 'Incompatible/excluded',
      note: 'Requires 21-inch wheels; selected wheel size: ' + v.wheels,
    };
  if (p.id === 'rim-protectors--1' && v.wheels === '19')
    return {
      state: 'Incompatible/excluded',
      note: 'Supplied RimCase options are for applicable 20/21-inch wheels.',
    };
  if (p.id === 'blind-spot-monitoring--5')
    return {
      state:
        v.processor === 'Intel'
          ? 'Incompatible/excluded'
          : 'Needs exact fitment check',
      note:
        v.processor === 'Unknown'
          ? 'AMD requirement unresolved. Intel is incompatible.'
          : 'AMD-only according to supplied information. Exact variant still needs checking.',
    };
  if (
    p.id === 'performance-vehicle-control--1' ||
    p.id === 'performance-vehicle-control--2'
  )
    return {
      state: 'Needs exact fitment check',
      note: 'Confirm exact VIN, battery, motor, software and configuration. Trim or hardware selection alone cannot verify Powermate.',
    };
  if (p.requiredVehicleAttributes.includes('RHD') && v.steering === 'LHD')
    return {
      state: 'Incompatible/excluded',
      note: 'The supplied recommendation requires the RHD variant.',
    };
  const checks = [];
  if (/wheel|rim|valve cap/i.test(p.name))
    checks.push('Check wheel design, size and load rating: ' + v.wheels);
  if (/screen|display|s3xy|camera|hub|bsm|mirror/i.test(p.name))
    checks.push(
      `Check ${v.processor} processor / ${v.hardware} hardware and wiring`,
    );
  if (/seat-cover|seat cover|rear display|console/i.test(p.name))
    checks.push(`Check ${v.seats} seats / ${v.console} centre console`);
  if (/RHD|right.hand.drive/i.test(p.sourceNote))
    checks.push(`RHD check: ${v.steering}; confirm variant at checkout`);
  if (v.buildMonth && v.buildMonth > '2025-03')
    checks.push(
      'Build date may be outside the target generation; verify pre-Juniper body and interior',
    );
  return {
    state: checks.length ? 'Needs exact fitment check' : p.compatibility,
    note: [p.compatibilityNotes, ...checks].join(' · '),
  };
}
export function usable(p: Product, s: State) {
  return (
    assessment(p, s.profile).state !== 'Incompatible/excluded' &&
    !['Excluded', 'Rejected'].includes(statusOf(p, s))
  );
}
export function selected(s: State) {
  return products.filter((p) => chosen(p, s) && usable(p, s));
}
export function totals(items: Product[], rates: State['rates']) {
  const seen = new Set<string>();
  const sums = { GBP: 0, USD: 0, EUR: 0 };
  const savings = { GBP: 0, USD: 0, EUR: 0 };
  let unknown = 0,
    included = 0,
    estimated = 0,
    unconverted = 0;
  for (const p of items) {
    if (p.purchaseKey) {
      if (seen.has(p.purchaseKey)) {
        included++;
        continue;
      }
      seen.add(p.purchaseKey);
    }
    if (p.purchaseFamily) {
      included++;
      continue;
    }
    if (p.numericPrice === null || p.currency === 'Unknown') {
      unknown++;
      continue;
    }
    const c = p.currency as keyof typeof sums;
    const price = p.discountPrice ?? p.numericPrice;
    sums[c] += price;
    savings[c] += Math.max(0, p.numericPrice - price);
    if (c !== 'GBP') {
      if (rates[c] !== null) estimated += price * rates[c]!;
      else unconverted++;
    }
  }
  return {
    sums,
    savings,
    knownGBP: sums.GBP,
    estimated,
    unknown,
    included,
    unconverted,
    gbpTotal: sums.GBP + estimated,
  };
}
export function money(n: number, c = 'GBP') {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: c,
    maximumFractionDigits: 2,
  }).format(n);
}
export function dependencies(p: Product, s: State) {
  return unmetDependencies(p, s);
}
/** Prerequisite IDs still missing for p, counting the current build plus any extra products being considered with it. */
export function unmetDependencies(
  p: Product,
  s: State,
  extra: Product[] = [],
) {
  const build = [...selected(s), ...extra];
  return p.dependencies.filter((id) => {
    if (byId[id]?.name === 'S3XY Commander alone')
      return (
        !s.profile.commander &&
        !build.some((q) => /\+ Commander|Commander alone/.test(q.name))
      );
    if (byId[id]?.name === 'S3XY Dash + Commander')
      return !build.some(
        (q) =>
          q.category === 'DRIVER DISPLAY / INSTRUMENT CLUSTER' &&
          q.name.startsWith('S3XY Dash'),
      );
    return !build.some((q) => q.id === id);
  });
}
/** Vehicle-profile facts that would settle an open fitment question for p. */
export function fitmentGaps(p: Product, v: Profile) {
  const gaps: string[] = [];
  const need = (when: boolean, fact: string) => {
    if (when && !gaps.includes(fact)) gaps.push(fact);
  };
  need(
    (/wheel|rim|valve cap/i.test(p.name) || /RimCase|rim protector/i.test(p.name)) &&
      v.wheels === 'Unknown',
    'Wheel size',
  );
  need(
    /screen|display|s3xy|camera|hub|bsm|mirror/i.test(p.name) &&
      v.processor === 'Unknown',
    'Infotainment processor (AMD or Intel)',
  );
  need(
    /screen|display|s3xy|camera|hub|bsm|mirror/i.test(p.name) &&
      v.hardware === 'Unknown',
    'Autopilot hardware (HW3 or HW4)',
  );
  need(
    /seat-cover|seat cover|rear display|console/i.test(p.name) &&
      v.seats === 'Unknown',
    'Seat count',
  );
  need(
    /seat-cover|seat cover|rear display|console/i.test(p.name) &&
      (!v.console || v.console === 'Unknown'),
    'Centre console generation',
  );
  need(/Powermate/.test(p.name), 'VIN, battery, motor and software version');
  need(
    !v.buildMonth &&
      assessment(p, v).state === 'Needs exact fitment check',
    'Build month',
  );
  return gaps;
}
export const limitGroups = [
  /DRIVER DISPLAY/,
  /^PHONE MOUNTS$/,
  /^BLIND-SPOT/,
  /^FLOOR MATS/,
  /^TYRE INFLATORS/,
  /^PANORAMIC/,
  /^CENTRE-CONSOLE ORGANISATION/,
  /^VACUUMS/,
  /^FRUNK OPENING/,
];
export function conflicts(s: State) {
  const all = selected(s);
  const slots = [
    ...new Set(all.filter((p) => !isWheelStyle(p)).flatMap(selectionSlots)),
  ];
  const groups = slots.map((slot) => ({
    label: slot,
    items: all.filter(
      (p) => !isWheelStyle(p) && selectionSlots(p).includes(slot),
    ),
  }));
  const wheel = wheelAssignments(s);
  groups.push({
    label: 'WHEEL / RIM-PROTECTION STRATEGY',
    items: all.filter(
      (p) =>
        /WHEEL COVERS|RIM PROTECTORS/.test(p.category) &&
        !/valve cap|centre cap/.test(p.name) &&
        !(
          wheel.mix &&
          isWheelStyle(p) &&
          p.id === wheel.rear &&
          wheel.front !== wheel.rear
        ),
    ),
  });
  groups.push({
    label: 'CARPLAY OVERLAP',
    items: all.filter((p) =>
      /^(S3XY Dash \+ Commander|S3XY Dash standalone|Carlinkit T2C|Screenmate One)/.test(
        p.name,
      ),
    ),
  });
  const unique = groups.filter((g) => g.items.length > 1);
  const strip = all.filter((p) => p.purchaseKey === 's3xy-strip');
  if (strip.length > 1)
    unique.push({ label: 'SAME S3XY STRIP IN TWO FUNCTIONS', items: strip });
  const cmd = all.filter((p) => /\+ Commander/.test(p.name));
  if (cmd.length > 1)
    unique.push({ label: 'COMMANDER BUNDLE DUPLICATION', items: cmd });
  return unique;
}
export function researchFlags(p: Product, s: State) {
  const flags = [];
  if (p.numericPrice === null && !p.purchaseFamily) flags.push('Missing price');
  if (!p.productUrl) flags.push('Missing direct link');
  else if (
    /collections|shorturl|tinyurl|amzn\.to|geni\.us|storefront/i.test(
      p.productUrl,
    )
  )
    flags.push('Collection / redirect: verify direct product');
  if (p.priceConfidence === 'Price unknown' && p.numericPrice !== null)
    flags.push('Price provenance unclassified in source');
  if (assessment(p, s.profile).state !== 'Confirmed from supplied information')
    flags.push(assessment(p, s.profile).note);
  if (p.requiredVehicleAttributes.length)
    flags.push(...p.requiredVehicleAttributes.map((a) => 'Required: ' + a));
  return flags;
}
export function modeScore(p: Product, mode: string) {
  const mapping: Record<string, string[]> = {
    Essentials: ['Protection', 'Emergency', 'Storage'],
    'Protection First': ['Protection'],
    'Tech-Luxury': ['Technology', 'Comfort'],
    'OEM+': ['Protection', 'Storage'],
    'Road Trip': ['Camping', 'Emergency', 'Charging'],
    Camping: ['Camping'],
    Performance: ['Wheels', 'Performance'],
    'Executive Comfort': ['Comfort'],
    'Budget Build': ['Protection', 'Storage'],
    'Maximum Gadget Build': ['Technology', 'Styling'],
  };
  const matched = (mapping[mode] || []).filter(
    (t) =>
      p.tags.includes(t) ||
      p.category.includes(t.toUpperCase()) ||
      p.carArea === t,
  );
  return (
    10 -
    p.rank +
    matched.length * 10 +
    (mode === 'OEM+' && /Tesla OEM|hidden/i.test(p.name) ? 20 : 0) +
    (mode === 'Budget Build' &&
    p.numericPrice !== null &&
    p.currency === 'GBP' &&
    p.numericPrice <= 70
      ? 15
      : 0)
  );
}
export function clash(p: Product, s: State) {
  if (
    s.cohesion.includes('OEM+') &&
    /display|cluster|strip|screenmate/i.test(p.name) &&
    p.tags.includes('Technology')
  )
    return 'Visible technology may reduce an OEM-like cabin (application heuristic).';
  if (s.cohesion.includes('Brushed metal') && /carbon|Alcantara/i.test(p.name))
    return 'Material differs from the selected brushed-metal direction (application heuristic).';
  if (s.cohesion.includes('Alcantara') && /carbon/i.test(p.name))
    return 'Carbon texture differs from the chosen Alcantara direction (application heuristic).';
  return '';
}
export function exportBackup(s: State) {
  return JSON.stringify(
    {
      app: 'Vesper Garage',
      exportedAt: new Date().toISOString(),
      inventory: products,
      excluded,
      state: s,
    },
    null,
    2,
  );
}
export type MigratedBackup = { state: State; notes: string[] };
const ownable = ['Preferred', 'Plan to buy', 'Bought', 'Installed'];
/**
 * Parses a backup or saved garage and reconciles it with the current
 * catalogue: retired products are dropped and new products are appended to
 * saved rankings, with a note for each change.
 */
export function migrateBackup(raw: string): MigratedBackup {
  if (raw.length > 40000000) throw new Error('Backup exceeds 40 MB');
  const data = JSON.parse(raw);
  if (data?.app !== 'Vesper Garage')
    throw new Error('This is not a Vesper Garage backup');
  if (!data.state || typeof data.state !== 'object')
    throw new Error('Backup contains no garage state');
  const notes: string[] = [];
  const draft = { ...data.state };
  const known = (id: unknown) => typeof id === 'string' && Object.hasOwn(byId, id);
  for (const key of ['decisions', 'research'] as const) {
    if (!draft[key] || typeof draft[key] !== 'object') continue;
    const entries = Object.entries(draft[key] as Record<string, unknown>);
    const kept = entries.filter(([id]) => known(id));
    if (kept.length !== entries.length)
      notes.push(
        `${entries.length - kept.length} saved ${key === 'decisions' ? 'decision' : 'research note'}(s) referred to products no longer in the catalogue and were set aside.`,
      );
    draft[key] = Object.fromEntries(kept);
  }
  if (draft.rankings && typeof draft.rankings === 'object') {
    const rankings: Record<string, string[]> = {};
    let changed = 0;
    for (const [category, ids] of Object.entries(
      draft.rankings as Record<string, unknown>,
    )) {
      if (!categories.includes(category) || !Array.isArray(ids)) {
        changed++;
        continue;
      }
      const current = products
        .filter((p) => p.category === category)
        .sort((a, b) => a.rank - b.rank)
        .map((p) => p.id);
      const kept = [
        ...new Set(ids.filter((id): id is string => current.includes(id))),
      ];
      const merged = [...kept, ...current.filter((id) => !kept.includes(id))];
      if (merged.length !== ids.length || kept.length !== ids.length) changed++;
      rankings[category] = merged;
    }
    if (changed)
      notes.push(
        `${changed} saved ranking(s) were updated for catalogue changes; your existing order was kept and new products were added at the end.`,
      );
    draft.rankings = rankings;
  }
  const s = stateSchema.parse(draft);
  for (const [category, id] of Object.entries(s.winners)) {
    if (
      byId[id]?.category !== category ||
      !ownable.includes(statusOf(byId[id], s))
    ) {
      delete s.winners[category];
      notes.push(`The ${category} winner no longer applies and was cleared.`);
    }
  }
  if (s.wheelSetup) {
    const invalid = [s.wheelSetup.front, s.wheelSetup.rear].some(
      (id) => id && (!byId[id] || !isWheelStyle(byId[id])),
    );
    const mixedWithoutMode =
      !s.wheelSetup.mix &&
      s.wheelSetup.front &&
      s.wheelSetup.rear &&
      s.wheelSetup.front !== s.wheelSetup.rear;
    if (invalid || mixedWithoutMode) {
      s.wheelSetup = { mix: false };
      notes.push('The saved wheel assignment was invalid and was cleared.');
    }
  }
  return { state: s, notes };
}
export function importBackup(raw: string): State {
  return migrateBackup(raw).state;
}
export function loadState(storage: Pick<Storage, 'getItem'>): State {
  const saved = storage.getItem(STORAGE_KEY);
  if (!saved) return initialState();
  return importBackup(saved);
}
/** Saves only the garage state locally; full backups with the inventory come from exportBackup. */
export function saveState(storage: Pick<Storage, 'setItem'>, s: State) {
  storage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      app: 'Vesper Garage',
      savedAt: new Date().toISOString(),
      state: s,
    }),
  );
}
export function csv(items: Product[], s: State) {
  const quote = (v: string) => {
    let str = String(v ?? '');
    if (/^[=+@\-\t\r]/.test(str)) str = "'" + str;
    return '"' + str.replaceAll('"', '""') + '"';
  };
  return [
    [
      'Name',
      'Category',
      'Original price wording',
      'Currency',
      'Price confidence',
      'Status',
      'Phase',
      'Fitment',
      'Original link',
      'Private notes',
    ],
    ...items.map((p) => [
      p.name,
      p.category,
      p.priceDisplay,
      p.currency,
      p.priceConfidence,
      statusOf(p, s),
      s.decisions[p.id]?.phase || '',
      assessment(p, s.profile).state,
      p.suppliedLink,
      s.decisions[p.id]?.notes || '',
    ]),
  ]
    .map((row) => row.map(quote).join(','))
    .join('\r\n');
}
export function download(
  name: string,
  data: string,
  type = 'application/json',
) {
  const u = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
const suppliedFirstWaveNames = [
  'S3XY Dash + Commander',
  'S3XY Knob + Commander',
  'JOWUA 1TB SSD + 4-Port Hub for applicable Model Y 2018–2024',
  'JOWUA RHD all-weather floor liners for applicable Model Y 2021–2024',
  'EVBase front radiator grille mesh',
  'EVBase air-intake vent mesh',
  'Tesery hidden mud flaps',
  'Tesla jack lift pucks/plugs',
  'Seat-belt cutter and window hammer',
  'Hansshow Swivel Mount / V2',
  'JOWUA Active Cooling MagSafe Phone Mount',
  'Hansshow LED door warning lights',
  'TPARTS frunk LED strip',
  'TPARTS dual-mode trunk LED strip',
  'JOWUA 100W air compressor',
  'Motorised pre-Juniper Model Y roof sunshade',
  'Marketplace custom replacement option',
];
export const firstWaveNames=suppliedFirstWaveNames.map(name=>{
  const source=inventory.find(p=>p.name===name);
  return source?byId[source.id].name:name;
});
