import { it, expect } from 'vitest';
import {
  products,
  byId,
  initialState,
  setStatus,
  chosen,
  normaliseSelections,
} from '../src/lib/model';
import { productLocation } from '../src/lib/productLocation';
import { fittingView, sceneForView } from '../src/lib/vehiclePlacement';
import { projectiveTransform, type XY } from '../src/lib/projective';
import {
  hasAnimatedPreview,
  isLightProduct,
} from '../src/components/FittedAccessories';
it('projects actual source corners to their four vehicle fitting points', () => {
  const s: XY[] = [
      [425, 337],
      [1490, 696],
      [1436, 788],
      [420, 414],
    ],
    t: XY[] = [
      [669, 478],
      [993, 478],
      [993, 516],
      [669, 516],
    ];
  const m = projectiveTransform(s, t).slice(9, -1).split(',').map(Number);
  s.forEach(([x, y], i) => {
    const w = m[3] * x + m[7] * y + m[15];
    expect((m[0] * x + m[4] * y + m[12]) / w).toBeCloseTo(t[i][0], 7);
    expect((m[1] * x + m[5] * y + m[13]) / w).toBeCloseTo(t[i][1], 7);
  });
  expect(() =>
    projectiveTransform(
      [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ],
      t,
    ),
  ).toThrow();
});
it('all 229 catalogue entries have bounded fitting locations in their intended view', () => {
  for (const p of products) {
    const l = productLocation(p, sceneForView(fittingView(p)));
    expect(l.label.length).toBeGreaterThan(8);
    expect(l.x - l.w / 2, p.id).toBeGreaterThanOrEqual(0);
    expect(l.x + l.w / 2, p.id).toBeLessThanOrEqual(100);
    expect(l.y - l.h / 2, p.id).toBeGreaterThanOrEqual(0);
    expect(l.y + l.h / 2, p.id).toBeLessThanOrEqual(100);
  }
});
it('under-screen bars replace each other but coexist with a knob and four buttons', () => {
  let s = initialState();
  for (const id of [
    'physical-controls-s3xy-ecosystem--1',
    'physical-controls-s3xy-ecosystem--2',
    'physical-controls-s3xy-ecosystem--6',
    'physical-controls-s3xy-ecosystem--7',
  ])
    s = setStatus(s, id, 'Preferred');
  expect(chosen(byId['physical-controls-s3xy-ecosystem--6'], s)).toBe(false);
  for (const n of [1, 2, 7])
    expect(chosen(byId['physical-controls-s3xy-ecosystem--' + n], s)).toBe(
      true,
    );
  s.selectionRulesVersion = 1;
  s.decisions['physical-controls-s3xy-ecosystem--6'] = {
    status: 'Preferred',
    notes: 'Original candidate',
  };
  s = normaliseSelections(s);
  expect(
    [6, 7].filter((n) =>
      chosen(byId['physical-controls-s3xy-ecosystem--' + n], s),
    ),
  ).toHaveLength(1);
  expect(s.decisions['physical-controls-s3xy-ecosystem--6'].notes).toBe(
    'Original candidate',
  );
});
it('two listings for the same ambient-strip position cannot coexist', () => {
  let s = setStatus(
    initialState(),
    'physical-controls-s3xy-ecosystem--5',
    'Preferred',
  );
  s = setStatus(s, 'blind-spot-monitoring--2', 'Preferred');
  expect(chosen(byId['physical-controls-s3xy-ecosystem--5'], s)).toBe(false);
});
it('protective sill trim never emits light, real lighting and BSM have loop previews', () => {
  expect(isLightProduct(byId['door-sill-protection-lighting--1'])).toBe(false);
  for (const id of [
    'door-warning-lights--1',
    'frunk-lighting--1',
    'trunk-lighting--1',
    'blind-spot-monitoring--1',
    'blind-spot-monitoring--6',
    'main-screen-swivel--1',
  ])
    expect(hasAnimatedPreview(byId[id]), id).toBe(true);
});

it('rear screens, under-seat storage and cargo liners use their actual areas',()=>{expect(fittingView(byId['rear-passenger-display--1'])).toBe('Rear seats');expect(fittingView(byId['hidden-cabin-storage--2'])).toBe('Rear seats');expect(productLocation(byId['trunk-cargo-liners--1'],'trunk').label).toContain('Cargo floor');expect(productLocation(byId['garage--1'],'exterior').label).toContain('Garage wall');});
