import { describe, it, expect } from 'vitest';
import { dropRepeats } from '../src/layout/routing/segments.js';

describe('dropRepeats', () => {
  it('drops consecutive duplicate points but keeps the polyline shape', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
    ];
    expect(dropRepeats(points)).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
    ]);
  });

  it('treats differences within 1e-6 as coincident and larger ones as real', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 5e-7, y: -5e-7 },
      { x: 1e-5, y: 0 },
    ];
    expect(dropRepeats(points)).toEqual([
      { x: 0, y: 0 },
      { x: 1e-5, y: 0 },
    ]);
  });

  it('returns copies so callers can mutate the polylines in place', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ];
    const out = dropRepeats(points);
    expect(out).toEqual(points);
    expect(out[0]).not.toBe(points[0]);
    expect(out[1]).not.toBe(points[1]);
  });

  it('keeps an all-coincident polyline at its original length', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    expect(dropRepeats(points)).toHaveLength(3);
    expect(dropRepeats(points)[1]).not.toBe(points[1]);
  });
});
