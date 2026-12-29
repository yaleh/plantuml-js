/**
 * Orthogonal edge-routing helpers. The layout engine delegates the actual
 * routing to elkjs (`elk.edgeRouting: ORTHOGONAL`); this module exposes the
 * geometry predicates used to assert the *outcome* — that edges bend at right
 * angles and never pass through an unrelated class box.
 */

import { EdgeLayout, NodeLayout } from './layout.js';
import { Rect } from './geom/rect.js';
import type { Point } from './geom/rect.js';
import { countNonOrthogonalSegments } from './geom/orthogonality.js';

export type { Rect } from './geom/rect.js';
// The axis-alignment predicate lives in the orthogonality leaf (shared with the
// layout engine's row-alignment guard); re-exported here for the existing
// `edge-router` import surface.
export { countNonOrthogonalSegments };

export function nodeRect(node: NodeLayout): Rect {
  return { x: node.x, y: node.y, width: node.width, height: node.height };
}

/** The parameter span `[t0, t1]` of a segment inside a rectangle, both in 0..1. */
export interface ClipSpan {
  t0: number;
  t1: number;
}

/**
 * Liang–Barsky clip of the segment a→b against `rect`: the parameter span
 * `[t0, t1]` the segment spends inside the closed rectangle, or `null` when it
 * misses. Boundary touches count as inside, so a segment touching a corner
 * yields a degenerate span with `t0 === t1`.
 */
export function clipSegmentToRect(a: Point, b: Point, rect: Rect): ClipSpan | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const p = [-dx, dx, -dy, dy];
  const q = [a.x - rect.x, rect.x + rect.width - a.x, a.y - rect.y, rect.y + rect.height - a.y];

  let t0 = 0;
  let t1 = 1;
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  if (t0 > t1) return null;
  return { t0, t1 };
}

/**
 * True when the axis-aligned bounding box of segment a→b overlaps `rect`
 * inflated by `pad` on every side.
 *
 * This is the coarse "does this run touch the padded box" test the routing
 * clean-up passes use to keep a lane clear of a node or frame: it tests the
 * segment's bbox, not the segment's interior, so a segment merely grazing a
 * padded corner counts as a hit. That is deliberately weaker than
 * [[segmentCrossesRect]], which asserts an edge misses a class box entirely.
 */
export function segmentOverlapsRect(a: Point, b: Point, rect: Rect, pad: number): boolean {
  const x0 = Math.min(a.x, b.x);
  const x1 = Math.max(a.x, b.x);
  const y0 = Math.min(a.y, b.y);
  const y1 = Math.max(a.y, b.y);
  return (
    x1 > rect.x - pad &&
    x0 < rect.x + rect.width + pad &&
    y1 > rect.y - pad &&
    y0 < rect.y + rect.height + pad
  );
}

/**
 * True when the open segment a→b passes through the *interior* of `rect`
 * (boundary touches and corner grazes do not count as "passing through").
 */
export function segmentCrossesRect(a: Point, b: Point, rect: Rect): boolean {
  const span = clipSegmentToRect(a, b, rect);
  if (!span || span.t0 >= span.t1) return false;

  // The clip span must cross the interior, not merely graze a boundary.
  const mid = {
    x: a.x + (b.x - a.x) * ((span.t0 + span.t1) / 2),
    y: a.y + (b.y - a.y) * ((span.t0 + span.t1) / 2),
  };
  return mid.x > rect.x && mid.x < rect.x + rect.width && mid.y > rect.y && mid.y < rect.y + rect.height;
}

/**
 * Number of polyline segments that pass through a class box the edge is not
 * connected to. Zero means no spider-web crossing.
 */
export function countEdgeBoxIntersections(
  edges: EdgeLayout[],
  nodes: NodeLayout[],
): number {
  const rects = new Map(nodes.map((n) => [n.id, nodeRect(n)]));
  let count = 0;
  for (const edge of edges) {
    for (let i = 0; i + 1 < edge.points.length; i++) {
      for (const node of nodes) {
        if (node.id === edge.source || node.id === edge.target) continue;
        if (segmentCrossesRect(edge.points[i], edge.points[i + 1], rects.get(node.id)!)) {
          count++;
        }
      }
    }
  }
  return count;
}
