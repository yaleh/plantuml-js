/**
 * Axis-aligned rectangle geometry shared by the layout engine, the label
 * placer and the layout metrics, so every overlap check is the same predicate
 * rather than three byte-identical copies.
 *
 * It also owns the `Point` type every polyline is made of: `orthogonality.ts`
 * and `layout.ts` both need it, and `layout.ts` must not be imported by the
 * leaf modules that sit below it.
 *
 * Deliberately a leaf module (no imports): it sits below `layout.ts`, which
 * imports it, so it cannot depend on the modules that consume `Rect` without
 * forming a cycle.
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A polyline vertex (and an edge endpoint). */
export interface Point {
  x: number;
  y: number;
}

/** True when the rectangles overlap by positive area; edges that merely touch do not count. */
export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}
