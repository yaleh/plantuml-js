/**
 * Axis-alignment predicate for routed polylines, shared by the layout engine
 * and the edge router.
 *
 * The layout engine's row-alignment guard (`isOrthogonal`) and the routing
 * metric (`countNonOrthogonalSegments`) each carried their own 0.01-epsilon
 * spelling of "this segment is diagonal" — the same tolerance-drift class that
 * `segments.ts` already absorbed once for the crossing predicates. Here there
 * is one segment predicate: `countNonOrthogonalSegments` counts the segments
 * it rejects and `isOrthogonal` is its zero test, so the two readings cannot
 * disagree.
 *
 * Deliberately a foundation leaf (imports only the `Point` type from
 * [[rect]]): `layout.ts` consumes it and `edge-router.ts` — which `layout.ts`
 * must not import without closing a file cycle — re-exports it.
 */

import type { Point } from './rect.js';

/**
 * Below this displacement an axis reads as zero. Both call sites already used
 * 0.01; it lives here once so a tolerance change is one edit.
 */
export const ORTHOGONAL_EPSILON = 0.01;

/**
 * True when the segment a→b is axis-aligned: at most one of |dx| and |dy|
 * exceeds the tolerance. A degenerate run (both displacements within
 * tolerance) counts as orthogonal — it is not a diagonal.
 */
export function isOrthogonalSegment(a: Point, b: Point): boolean {
  return !(
    Math.abs(b.x - a.x) > ORTHOGONAL_EPSILON &&
    Math.abs(b.y - a.y) > ORTHOGONAL_EPSILON
  );
}

/**
 * Number of polyline segments that are diagonal — neither horizontal nor
 * vertical beyond the tolerance. An orthogonal router yields zero; a
 * straight-diagonal router yields one per segment.
 */
export function countNonOrthogonalSegments(points: Point[]): number {
  let n = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    if (!isOrthogonalSegment(points[i], points[i + 1])) n++;
  }
  return n;
}

/** True when every segment of the polyline is axis-aligned (the count above is zero). */
export function isOrthogonal(points: Point[]): boolean {
  return countNonOrthogonalSegments(points) === 0;
}
