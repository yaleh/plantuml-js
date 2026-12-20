/**
 * Parallel-edge "combs": groups of at least [[BUNDLE_MIN_EDGES]] edges that
 * share an end, run the same way, and are laid side by side within
 * [[BUNDLE_LATERAL_DISTANCE]] px for at least [[BUNDLE_MIN_RUN]] px. The
 * routing layer consumes this as a production primitive (a fan-out trunk is
 * drawn as one bus), while the metrics package consumes it to count how many
 * such combs a layout leaves behind.
 *
 * Deliberately a foundation leaf (imports only foundation types and the
 * leaf [[createUnionFind]]): the routing layer and `metrics` both consume it,
 * so it must live under neither — placing it under `layout` would make
 * `metrics` import the layout layer, and under `metrics` it would make the
 * routing layer import measurement code.
 */

import { EdgeLayout, Point } from './layout.js';
import { createUnionFind } from './union-find.js';

/** Edges per comb needed to count it. */
export const BUNDLE_MIN_EDGES = 5;
/** Lateral distance (px) within which two same-way segments sit "side by side". */
export const BUNDLE_LATERAL_DISTANCE = 16;
/** Shared run (px) two side-by-side segments need to count. */
export const BUNDLE_MIN_RUN = 120;
/** Segments closer than this are one drawn line (an intentionally merged trunk). */
const COINCIDENT_DISTANCE = 0.5;

/** One comb: the shared end node and the ids of the edges laid side by side. */
export interface ParallelBundle {
  end: 'source' | 'target';
  node: string;
  edges: string[];
}

/** Lists source-sharing and target-sharing combs; see `LayoutMetrics.parallelBundleCount`. */
export function findParallelBundles(edges: EdgeLayout[]): ParallelBundle[] {
  const found: ParallelBundle[] = [];
  for (const end of ['source', 'target'] as const) {
    const byEnd = new Map<string, number[]>();
    edges.forEach((e, i) => {
      if (e.points.length < 2) return;
      const list = byEnd.get(e[end]);
      if (list) list.push(i);
      else byEnd.set(e[end], [i]);
    });
    for (const [node, members] of byEnd) {
      if (members.length < BUNDLE_MIN_EDGES) continue;
      for (const comb of combsAmong(members.map((i) => edges[i].points))) {
        if (comb.length >= BUNDLE_MIN_EDGES) found.push({ end, node, edges: comb.map((k) => edges[members[k]].id) });
      }
    }
  }
  return found;
}

/** Components of polylines (as index lists) linked by side-by-side same-way segments. */
function combsAmong(polylines: Point[][]): number[][] {
  interface Seg {
    edge: number;
    horizontal: boolean;
    sign: number;
    c: number;
    lo: number;
    hi: number;
  }
  const segs: Seg[] = [];
  polylines.forEach((pts, edge) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const horizontal = Math.abs(a.y - b.y) < 1e-6;
      const vertical = Math.abs(a.x - b.x) < 1e-6;
      if (horizontal === vertical) continue;
      const [from, to] = horizontal ? [a.x, b.x] : [a.y, b.y];
      if (Math.abs(to - from) < BUNDLE_MIN_RUN) continue;
      segs.push({
        edge,
        horizontal,
        sign: Math.sign(to - from),
        c: horizontal ? a.y : a.x,
        lo: Math.min(from, to),
        hi: Math.max(from, to),
      });
    }
  });
  const { find, union } = createUnionFind(polylines.length);
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const s = segs[i];
      const t = segs[j];
      if (s.edge === t.edge || s.horizontal !== t.horizontal || s.sign !== t.sign) continue;
      const lateral = Math.abs(s.c - t.c);
      if (lateral < COINCIDENT_DISTANCE || lateral > BUNDLE_LATERAL_DISTANCE) continue;
      if (Math.min(s.hi, t.hi) - Math.max(s.lo, t.lo) < BUNDLE_MIN_RUN) continue;
      union(s.edge, t.edge);
    }
  }
  const comps = new Map<number, number[]>();
  polylines.forEach((_, i) => {
    const root = find(i);
    const list = comps.get(root);
    if (list) list.push(i);
    else comps.set(root, [i]);
  });
  return [...comps.values()];
}
