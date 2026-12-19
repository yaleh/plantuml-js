/**
 * Axis-aligned rectangle geometry shared by the layout engine, the label
 * placer and the layout metrics, so every overlap check is the same predicate
 * rather than three byte-identical copies.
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

/** True when the rectangles overlap by positive area; edges that merely touch do not count. */
export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}
