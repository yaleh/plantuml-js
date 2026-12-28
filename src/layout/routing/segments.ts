/**
 * Shared polyline helpers for the routing passes. Each routing pass works on a
 * copy of the edge polylines, so the clean-up that has to happen before the
 * geometry is read lives here once instead of being re-implemented per pass.
 */

import { Point } from '../../foundation/layout.js';

/** Two coordinates closer than this on both axes are the same point. */
const SAME_POINT = 1e-6;

/**
 * One tolerance for the polyline clean-up: coordinates this close count as the
 * same point for duplicate removal, and an interior point whose neighbours both
 * sit this close to it on one axis counts as collinear. Pixel-lattice routing
 * puts real bends many pixels apart, so anything tighter than this is noise
 * (fractional node borders, shared lattice rows/columns).
 */
const CLEANUP_EPSILON = 0.01;

/**
 * One `[from, to]` pair per consecutive vertex of `points` — the segments a
 * polyline is made of. The pairs alias the input points (the routing passes
 * already work on their own copies, so callers may read them freely).
 *
 * The trunk passes and the grid router all decompose a polyline this way before
 * testing segments pairwise; keeping the one loop here stops each pass growing
 * its own copy with its own off-by-one.
 */
export function segmentPairs(points: Point[]): [Point, Point][] {
  const out: [Point, Point][] = [];
  for (let i = 0; i + 1 < points.length; i++) out.push([points[i], points[i + 1]]);
  return out;
}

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

/**
 * Copy of `points` with consecutive duplicates and collinear interior points
 * removed, under one tolerance ([[CLEANUP_EPSILON]]).
 *
 * This is the single clean-up both routing passes run before the geometry is
 * read: the grid router's path simplifier and the fan-out trunk builder must
 * agree on what a straight run is, or a shallow bend would be collapsed by one
 * and preserved by the other.
 *
 * The copy is deliberate: callers mutate the returned polylines in place.
 */
export function simplifyPolyline(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - p.x) < CLEANUP_EPSILON && Math.abs(last.y - p.y) < CLEANUP_EPSILON) continue;
    out.push({ ...p });
  }
  for (let i = out.length - 2; i >= 1; i--) {
    const a = out[i - 1];
    const b = out[i];
    const c = out[i + 1];
    const sameX = Math.abs(a.x - b.x) < CLEANUP_EPSILON && Math.abs(b.x - c.x) < CLEANUP_EPSILON;
    const sameY = Math.abs(a.y - b.y) < CLEANUP_EPSILON && Math.abs(b.y - c.y) < CLEANUP_EPSILON;
    if (sameX || sameY) out.splice(i, 1);
  }
  return out;
}
