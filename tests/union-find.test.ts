import { describe, it, expect } from 'vitest';
import { createUnionFind } from '../src/foundation/geom/union-find.js';

/** The set representatives of every index, as a canonical grouping. */
function groupsOf(size: number, pairs: [number, number][]): number[][] {
  const uf = createUnionFind(size);
  for (const [a, b] of pairs) uf.union(a, b);
  const groups = new Map<number, number[]>();
  for (let i = 0; i < size; i++) {
    const root = uf.find(i);
    groups.set(root, [...(groups.get(root) ?? []), i]);
  }
  return [...groups.values()].map((g) => g.sort((a, b) => a - b));
}

describe('createUnionFind', () => {
  it('starts every index in its own set', () => {
    expect(groupsOf(3, [])).toEqual([[0], [1], [2]]);
  });

  it('merges transitively', () => {
    expect(groupsOf(5, [[0, 1], [3, 4], [1, 2]])).toEqual([[0, 1, 2], [3, 4]]);
  });

  it('is idempotent when a pair is merged twice', () => {
    expect(groupsOf(3, [[0, 2], [0, 2]])).toEqual([[0, 2], [1]]);
  });

  it('returns the same representative for every member', () => {
    const uf = createUnionFind(4);
    uf.union(0, 3);
    uf.union(3, 1);
    expect(uf.find(0)).toBe(uf.find(1));
    expect(uf.find(1)).toBe(uf.find(3));
    expect(uf.find(2)).not.toBe(uf.find(0));
  });

  it('handles an empty range', () => {
    expect(() => createUnionFind(0)).not.toThrow();
  });
});
