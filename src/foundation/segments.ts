/**
 * Axis-segment geometry shared by the routing passes, the bundling leaf and the
 * metrics package. Decomposing a polyline into its horizontal/vertical runs, the
 * proper-crossing predicate, the 1-D span-overlap test and the "runs ≥ N px
 * inside a rect" test each used to be re-implemented per pass, and the twin
 * crossing predicates had already drifted apart (a 1e-9 collinearity epsilon in
 * one, none in the other). They live here once so a tolerance change is one
 * edit rather than five.
 *
 * Deliberately a foundation leaf (imports only the `Point` type from
 * [[layout]]): `metrics` and `layout/routing` both consume it, so it must live
 * under neither — under `layout` the metrics package would import the layout
 * layer, and under `metrics` the routing layer would import measurement code.
 */

import { Point } from './layout.js';

/** Two coordinates closer than this are the same coordinate (axis / endpoint identity). */
export const AXIS_EPSILON = 1e-6;

/**
 * Two parallel lines closer than this are one drawn line (an intentionally
 * merged trunk). Shared by the bundling leaf, which decides which segments are
 * one comb, and by the metrics package, which counts the combs a layout leaves
 * behind: if the two declared their own copies, the pass that merges trunks and
 * the metric that counts its leftovers could drift to different notions of a
 * merged line.
 */
export const COINCIDENT_DISTANCE = 0.5;

/** Orientation determinant below this magnitude counts as collinear. */
const COLLINEAR_EPSILON = 1e-9;

/** One axis-aligned run of a polyline: fixed coordinate `c`, extent [`lo`, `hi`]. */
export interface AxisSegment {
  /** Index of the run's first point in the source polyline. */
  index: number;
  a: Point;
  b: Point;
  horizontal: boolean;
  /** Fixed coordinate: `y` for a horizontal run, `x` for a vertical one. */
  c: number;
  /** Extent along the run's own axis. */
  lo: number;
  hi: number;
}

/** The horizontal/vertical runs of `points` (diagonal and degenerate runs are skipped). */
export const axisSegments = (points: Point[]): AxisSegment[] => {
  const out: AxisSegment[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i];
    const b = points[i + 1];
    const horizontal = Math.abs(a.y - b.y) < AXIS_EPSILON;
    const vertical = Math.abs(a.x - b.x) < AXIS_EPSILON;
    if (horizontal === vertical) continue;
    const from = horizontal ? a.x : a.y;
    const to = horizontal ? b.x : b.y;
    out.push({
      index: i,
      a,
      b,
      horizontal,
      c: horizontal ? a.y : a.x,
      lo: Math.min(from, to),
      hi: Math.max(from, to),
    });
  }
  return out;
};

/** Orientation of `c` against the directed line a→b: -1, 0 (collinear) or 1. */
const orient = (a: Point, b: Point, c: Point): number => {
  const v = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  return Math.abs(v) < COLLINEAR_EPSILON ? 0 : v > 0 ? 1 : -1;
};

/** True when segments ab and cd cross at a point interior to both. */
export const segmentsCross = (a: Point, b: Point, c: Point, d: Point): boolean =>
  orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0;

/** Length shared by the 1-D spans [lo0,hi0] and [lo1,hi1]; ≤ 0 when they are disjoint. */
export const spanOverlap = (lo0: number, hi0: number, lo1: number, hi1: number): number =>
  Math.min(hi0, hi1) - Math.max(lo0, lo1);

/**
 * True when some axis-aligned run of `points` lies ≥ `minRun` px strictly inside
 * `rect` (the run's fixed coordinate between the rect's two sides, and its extent
 * overlapping the rect's other axis by at least `minRun`).
 */
export const polylineRunsInsideRect = (
  points: Point[],
  rect: { x: number; y: number; width: number; height: number },
  minRun: number,
): boolean => {
  for (const s of axisSegments(points)) {
    const low = s.horizontal ? rect.y : rect.x;
    const high = s.horizontal ? rect.y + rect.height : rect.x + rect.width;
    if (s.c <= low || s.c >= high) continue;
    const lo = s.horizontal ? rect.x : rect.y;
    const hi = s.horizontal ? rect.x + rect.width : rect.y + rect.height;
    if (spanOverlap(s.lo, s.hi, lo, hi) >= minRun) return true;
  }
  return false;
};
