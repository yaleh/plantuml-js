/**
 * Shared polyline helpers for the routing passes. Each routing pass works on a
 * copy of the edge polylines, so the clean-up that has to happen before the
 * geometry is read lives here once instead of being re-implemented per pass.
 */

import { Point } from '../../foundation/layout.js';

/** Two coordinates closer than this on both axes are the same point. */
const SAME_POINT = 1e-6;

/**
 * Copy of `points` without consecutive duplicates (zero-length segments).
 *
 * The copy is deliberate: callers mutate the returned polylines in place. A
 * polyline that would collapse to a single point keeps all its (copied) points
 * — the routing passes need at least two points to reason about a segment.
 */
export function dropRepeats(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.abs(last.x - p.x) > SAME_POINT || Math.abs(last.y - p.y) > SAME_POINT) out.push({ ...p });
  }
  return out.length >= 2 || points.length < 2 ? out : points.map((p) => ({ ...p }));
}
