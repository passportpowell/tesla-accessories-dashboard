import { it, expect } from 'vitest';
import {
  initialState,
  setStatus,
  byId,
  chosen,
  normaliseSelections,
  placeInPhase,
  selectWinner,
  exportBackup,
  importBackup,
} from '../src/lib/model';
const selected = (s: ReturnType<typeof initialState>, id: string) =>
  chosen(byId[id], s);
it.each([
  'rim-protectors',
  'mud-flaps',
  'mirror-caps',
  'spoilers',
  'panoramic-roof-sunshades',
  'camping-mattresses',
  'frunk-storage',
  'main-screen-protection',
])('replaces competing %s choices and retains notes', (category) => {
  let s = setStatus(initialState(), category + '--1', 'Preferred');
  s.decisions[category + '--1'].notes = 'Keep as alternative';
  s = placeInPhase(s, category + '--1', 'First month');
  s = setStatus(s, category + '--2', 'Preferred');
  expect(selected(s, category + '--1')).toBe(false);
  expect(selected(s, category + '--2')).toBe(true);
  expect(s.decisions[category + '--1']).toEqual({
    status: 'Considering',
    notes: 'Keep as alternative',
  });
});
it.each([
  [
    'physical-controls-s3xy-ecosystem--1',
    'physical-controls-s3xy-ecosystem--2',
  ],
  ['trunk-organisation--1', 'trunk-organisation--5'],
  ['trunk-refrigerators--1', 'trunk-refrigerators--3'],
  ['sentry-usb-storage--2', 'sentry-usb-storage--4'],
  ['phone-mounts--1', 'phone-mounts--7'],
  [
    'windshield-side-window-sun-protection--1',
    'windshield-side-window-sun-protection--2',
  ],
  ['wheel-covers--1', 'wheel-covers--3'],
])('allows complementary %s and %s', (a, b) => {
  let s = setStatus(initialState(), a, 'Preferred');
  s = setStatus(s, b, 'Preferred');
  expect(selected(s, a) && selected(s, b)).toBe(true);
});
it('combined accessories replace all occupied slots; separate slots coexist', () => {
  let s = setStatus(
    initialState(),
    'trunk-sill-rear-bumper-protection--2',
    'Preferred',
  );
  s = setStatus(s, 'trunk-sill-rear-bumper-protection--3', 'Preferred');
  expect(selected(s, 'trunk-sill-rear-bumper-protection--2')).toBe(true);
  s = setStatus(s, 'trunk-sill-rear-bumper-protection--1', 'Preferred');
  expect(selected(s, 'trunk-sill-rear-bumper-protection--2')).toBe(false);
  expect(selected(s, 'trunk-sill-rear-bumper-protection--3')).toBe(false);
});
it('migrates existing duplicate choices once while retaining winners, notes and complementary accessories', () => {
  const s = initialState();
  for (const id of [
    'rim-protectors--1',
    'rim-protectors--2',
    'physical-controls-s3xy-ecosystem--1',
    'physical-controls-s3xy-ecosystem--2',
  ])
    s.decisions[id] = { status: 'Preferred', notes: 'Saved note' };
  s.winners['RIM PROTECTORS'] = 'rim-protectors--2';
  const next = normaliseSelections(s);
  expect(selected(next, 'rim-protectors--1')).toBe(false);
  expect(selected(next, 'rim-protectors--2')).toBe(true);
  expect(
    selected(next, 'physical-controls-s3xy-ecosystem--1') &&
      selected(next, 'physical-controls-s3xy-ecosystem--2'),
  ).toBe(true);
  expect(next.decisions['rim-protectors--1'].notes).toBe('Saved note');
  expect(normaliseSelections(next)).toBe(next);
  expect(importBackup(exportBackup(next))).toEqual(next);
});
it('choosing a category winner does not remove a complementary selected item', () => {
  let s = selectWinner(initialState(), 'physical-controls-s3xy-ecosystem--1');
  s = selectWinner(s, 'physical-controls-s3xy-ecosystem--2');
  expect(selected(s, 'physical-controls-s3xy-ecosystem--1')).toBe(true);
});
