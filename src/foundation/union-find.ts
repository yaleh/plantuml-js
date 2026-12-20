/**
 * Disjoint-set over a dense index range. Layout passes group edges by
 * connectivity (lane clusters in the grid router, parallel bundles in the
 * layout metrics); every such pass used to re-declare the same path-halving
 * `find` closure, so the one implementation lives here.
 *
 * Deliberately a leaf module (no imports): it is consumed by both
 * `layout/routing` and `metrics`, and importing either back would form a
 * package cycle.
 */

export interface UnionFind {
  /** Representative of `i`'s set, halving the path on the way up. */
  find(i: number): number;
  /** Merges the sets containing `a` and `b`; no-op when already equal. */
  union(a: number, b: number): void;
}

/** A union-find over indices `0 .. size-1`, each starting in its own set. */
export function createUnionFind(size: number): UnionFind {
  const parent = Array.from({ length: size }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  return {
    find,
    union(a: number, b: number): void {
      parent[find(a)] = find(b);
    },
  };
}
