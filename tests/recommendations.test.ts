import { describe, it, expect } from 'vitest';
import {
  initialState,
  products,
  chosen,
  setStatus,
  clearSelections,
  chooseWheel,
  wheelAssignments,
} from '../src/lib/model';
import {
  seedRecommendations,
  recommendedIds,
} from '../src/lib/recommendations';
describe('blank canvas and deliberate selections', () => {
  it('keeps recommendations discoverable without selecting any', () => {
    const s = seedRecommendations(initialState());
    expect(recommendedIds.size).toBe(17);
    expect(products.filter((p) => chosen(p, s))).toHaveLength(0);
    expect(seedRecommendations(s)).toBe(s);
  });
  it('clears legacy automatic selections once and preserves later manual choices', () => {
    let s = setStatus(initialState(), 'mirror-caps--1', 'Preferred');
    delete s.blankCanvasVersion;
    s.decisions['mirror-caps--1'].notes = 'Keep research';
    s = seedRecommendations(s);
    expect(products.filter((p) => chosen(p, s))).toHaveLength(0);
    expect(s.decisions['mirror-caps--1'].notes).toBe('Keep research');
    s = setStatus(s, 'mirror-caps--1', 'Preferred');
    expect(
      seedRecommendations(JSON.parse(JSON.stringify(s))).decisions[
        'mirror-caps--1'
      ].status,
    ).toBe('Preferred');
  });
  it('removes a view without clearing another view or research notes', () => {
    let s = setStatus(initialState(), 'mirror-caps--1', 'Preferred');
    s = setStatus(s, 'physical-controls-s3xy-ecosystem--1', 'Preferred');
    s.decisions['mirror-caps--1'].notes = 'Compare weave';
    s = clearSelections(s, ['mirror-caps--1']);
    expect(s.decisions['physical-controls-s3xy-ecosystem--1'].status).toBe(
      'Preferred',
    );
    expect(s.decisions['mirror-caps--1']).toMatchObject({
      notes: 'Compare weave',
      status: 'Considering',
    });
  });
  it('clear vehicle removes phase, winner and axle assignments', () => {
    let s = chooseWheel(initialState(), 'wheel-covers--1');
    s.decisions['wheel-covers--1'].phase = 'Day 1 essentials';
    s.winners['WHEEL COVERS'] = 'wheel-covers--1';
    s = clearSelections(s);
    expect(products.filter((p) => chosen(p, s))).toHaveLength(0);
    expect(wheelAssignments(s)).toEqual({ mix: false });
    expect(s.decisions['wheel-covers--1'].phase).toBeUndefined();
    expect(Object.values(s.winners)).not.toContain('wheel-covers--1');
  });
});
