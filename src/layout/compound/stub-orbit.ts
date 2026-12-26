/**
 * Stub orbit placement: external packages of a single-package view (stubs) are
 * placed around the main blocks after those have been laid out, instead of
 * taking part in their placement.
 *
 * Each stub joins the side of the main bounding box nearest to the nodes it
 * connects to, and slides along that side to its targets' own coordinate
 * (sweeping apart where stubs would overlap). Edges then stay short instead of
 * running across the whole frame to a far-away stub column.
 */

import type { PlantUmlModel } from '../../foundation/model/model.js';
import type { Point } from '../../foundation/layout.js';
import type { Block, Placement, StubOrbit } from './placement-strategy.js';
import { CANVAS_MARGIN } from './constants.js';

/** Tightest gap between neighbouring stubs on the rail, px. */
const RAIL_MIN_GAP = 24;
/** Cost per px a rail runs past the frame side it follows (in px of target distance). */
const RAIL_OVERFLOW_WEIGHT = 0.5;

export const DEFAULT_STUB_ORBIT: StubOrbit = { gap: 48, spacing: 120, anchor: 'centroid' };

/**
 * Orbit stub nodes around the placed blocks. See the module doc for the side
 * choice and the slide-along-the-side geometry.
 */
export function placeStubsNearTargets(
  model: PlantUmlModel,
  blocks: ReadonlyMap<string, Block>,
  stubKeys: ReadonlySet<string>,
  main: Placement,
  crossRelations: readonly number[],
  blockOfEntity: ReadonlyMap<string, string>,
  orbit: StubOrbit,
): Placement {
  const centre = new Map<string, Point>();
  for (const [key, at] of main.positions) {
    for (const n of blocks.get(key)?.nodes ?? []) {
      centre.set(n.id, { x: at.x + n.x + n.width / 2, y: at.y + n.y + n.height / 2 });
    }
  }
  type Side = 'left' | 'right' | 'top' | 'bottom';
  interface Stub {
    key: string;
    /** Centroid of the nodes it connects to, and those nodes' centres. */
    centroid: Point;
    targets: Point[];
  }
  const stubs: Stub[] = [];
  for (const key of [...stubKeys].sort()) {
    let sx = 0;
    let sy = 0;
    const targets: Point[] = [];
    for (const index of crossRelations) {
      const r = model.relations[index];
      const other = blockOfEntity.get(r.source) === key ? r.target : blockOfEntity.get(r.target) === key ? r.source : undefined;
      const c = other === undefined ? undefined : centre.get(other);
      if (c) {
        sx += c.x;
        sy += c.y;
        targets.push(c);
      }
    }
    const count = targets.length;
    stubs.push({
      key,
      centroid: { x: count > 0 ? sx / count : main.width / 2, y: count > 0 ? sy / count : main.height / 2 },
      targets,
    });
  }

  // All stubs form one rail along a single side of the frame. The side is the
  // one that is nearest to the stubs' targets overall; a side too short to hold
  // the whole rail only wins when the others are even shorter.
  const sides: Side[] = ['right', 'left', 'top', 'bottom'];
  const depthOf = (side: Side, c: Point): number =>
    side === 'left' ? c.x : side === 'right' ? main.width - c.x : side === 'top' ? c.y : main.height - c.y;
  const railLength = (side: Side): number => {
    const vertical = side === 'left' || side === 'right';
    return stubs.reduce((sum, { key }) => sum + (vertical ? blocks.get(key)!.height : blocks.get(key)!.width) + RAIL_MIN_GAP, 0);
  };
  const sideCost = (side: Side): number => {
    const extent = side === 'left' || side === 'right' ? main.height : main.width;
    const overflow = Math.max(0, railLength(side) - extent);
    return stubs.reduce((sum, s) => sum + depthOf(side, s.centroid), 0) / Math.max(1, stubs.length) + overflow * RAIL_OVERFLOW_WEIGHT;
  };
  // Left/right sides are preferred on ties: side stubs keep text horizontal.
  const side: Side = stubs.length === 0 ? 'right' : sides.reduce((a, b) => (sideCost(b) < sideCost(a) - 1e-6 ? b : a));

  const positions = new Map(main.positions);
  let minX = 0;
  let minY = 0;
  let maxX = main.width;
  let maxY = main.height;
  if (stubs.length > 0) {
    const vertical = side === 'left' || side === 'right';
    const extent = vertical ? main.height : main.width;
    const lenOf = (key: string): number => (vertical ? blocks.get(key)!.height : blocks.get(key)!.width);
    const thickOf = (key: string): number => (vertical ? blocks.get(key)!.width : blocks.get(key)!.height);
    const alongOf = (s: Stub): number => {
      const anchor =
        orbit.anchor === 'nearest'
          ? s.targets.reduce((a, c) => (depthOf(side, c) < depthOf(side, a) ? c : a), s.targets[0] ?? s.centroid)
          : s.centroid;
      return vertical ? anchor.y : anchor.x;
    };
    // Ordered by where their targets lie along the side, then spaced evenly.
    const ordered = stubs
      .map((s) => ({ s, along: alongOf(s) }))
      .sort((a, b) => a.along - b.along || a.s.key.localeCompare(b.s.key));
    const lengths = ordered.reduce((sum, { s }) => sum + lenOf(s.key), 0);
    const slack = ordered.length > 1 ? (extent - lengths) / (ordered.length - 1) : 0;
    const gap = Math.max(RAIL_MIN_GAP, Math.min(orbit.spacing, slack));
    const total = lengths + gap * (ordered.length - 1);
    const meanAlong = ordered.reduce((sum, o) => sum + o.along, 0) / ordered.length;
    const start = Math.max(0, Math.min(meanAlong - total / 2, extent - total));
    let cursor = start;
    const thick = Math.max(...ordered.map(({ s }) => thickOf(s.key)));
    const offset = orbit.gap - CANVAS_MARGIN;
    for (const { s } of ordered) {
      const b = blocks.get(s.key)!;
      let x: number;
      let y: number;
      if (vertical) {
        y = cursor;
        x = side === 'left' ? CANVAS_MARGIN - offset - thick + (thick - b.width) : main.width - CANVAS_MARGIN + offset;
      } else {
        x = cursor;
        y = side === 'top' ? CANVAS_MARGIN - offset - thick + (thick - b.height) : main.height - CANVAS_MARGIN + offset;
      }
      cursor += lenOf(s.key) + gap;
      positions.set(s.key, { x, y });
      minX = Math.min(minX, x - CANVAS_MARGIN);
      minY = Math.min(minY, y - CANVAS_MARGIN);
      maxX = Math.max(maxX, x + b.width + CANVAS_MARGIN);
      maxY = Math.max(maxY, y + b.height + CANVAS_MARGIN);
    }
  }
  for (const [key, at] of positions) positions.set(key, { x: at.x - minX, y: at.y - minY });
  return { positions, width: maxX - minX, height: maxY - minY };
}
