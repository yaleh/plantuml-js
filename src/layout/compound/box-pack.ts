/**
 * Box packing primitives for the compound layout: arrange the boxes of one
 * block into a balanced rectangle (ordered shelf pack, equal-column grid, or a
 * height-sorted shelf pack of fixed-size blocks), and expose the first two as
 * [[PlacementStrategy]] candidates of the box placement chain.
 *
 * Nothing here reads the model: every function is pure geometry over `ElkNode`s,
 * which keeps the layout's "where do the boxes go" concern separate from the
 * "how does a block become boxes" concern in [[./compound-block]].
 */

import type { ElkNode } from 'elkjs';
import { PACKAGE_LABEL, type Point } from '../../foundation/layout.js';
import { measureTextWidth } from '../../foundation/text-measure.js';
import {
  runPlacementStrategies,
  type BoxPlacementContext,
  type Placement,
  type PlacementStrategy,
  type PlacementStrategyOptions,
} from './placement-strategy.js';
import { BLOCK_SPACING, CANVAS_MARGIN } from './constants.js';

/** Padding of a packed block's frame: label tab on top, breathing room on the sides. */
const SHELF_PADDING = { top: 26, side: 10, bottom: 10 };
/**
 * A repacked block wider than this is packed again at a lower ratio (see
 * [[SHELF_NARROW_SCALES]]): one wide block sets the canvas width of the whole diagram.
 */
const SHELF_MAX_WIDTH = 1600;
const SHELF_NARROW_SCALES = [1.0, 0.8];
/** Node gap of a repacked block: wide enough channels for several edge lanes. */
const SHELF_GAP = 72;
/** Block rows aim for the canvas ratio itself: wider rows stretch the canvas past what the layers above can balance. */
const SHELF_ASPECT_SCALE = 1.25;
/** Dense graphs pack their blocks taller so the placed blocks do not stretch the canvas. */
const DENSE_SHELF_ASPECT_SCALE = 0.6;
/** Node gap inside packed blocks of a dense (very large) graph; leaves one routing lane. */
const DENSE_NODE_SPACING = 36;

/** Minimum frame width that keeps the package label tab readable. */
export function packageMinWidth(name: string): number {
  return measureTextWidth(name, PACKAGE_LABEL.fontSize) + PACKAGE_LABEL.tabPadding + 20;
}

/**
 * Shelf-pack `children` row by row in `order`, choosing the row width whose
 * result is closest to `aspect`. Unlike rect packing the row order follows the
 * dependency order, so an upstream node never lands below its dependency.
 */
export function orderedShelfPack(children: ElkNode[], order: string[], aspect: number, gap: number): ElkNode {
  const rank = new Map(order.map((id, i) => [id, i]));
  const items = children.slice().sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
  const { top, side, bottom } = SHELF_PADDING;
  const widest = Math.max(0, ...items.map((c) => c.width ?? 0));
  const total = items.reduce((sum, c) => sum + (c.width ?? 0) + gap, 0);
  let best: { rows: ElkNode[][]; rowH: number[]; width: number; height: number } | undefined;
  let bestMiss = Infinity;
  for (let inner = widest; inner <= total; inner += Math.max(8, (total - widest) / 40)) {
    const rows: ElkNode[][] = [[]];
    const rowH: number[] = [0];
    let used = 0;
    let width = 0;
    for (const c of items) {
      const w = c.width ?? 0;
      if (used > 0 && used + gap + w > inner) {
        rows.push([]);
        rowH.push(0);
        used = 0;
      }
      rows[rows.length - 1].push(c);
      rowH[rowH.length - 1] = Math.max(rowH[rowH.length - 1], c.height ?? 0);
      used += (used > 0 ? gap : 0) + w;
      width = Math.max(width, used);
    }
    const w = width + 2 * side;
    const h = top + bottom + rowH.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
    const miss = Math.abs(Math.log(w / Math.max(1, h) / aspect)) + (w * h) / 1e9;
    if (miss < bestMiss) {
      bestMiss = miss;
      best = { rows, rowH, width: w, height: h };
    }
  }
  if (!best) return { id: 'block', width: 2 * side, height: top + bottom, children: [] };
  let y = top;
  best.rows.forEach((row, r) => {
    let x = side;
    for (const c of row) {
      c.x = x;
      c.y = y + (best!.rowH[r] - (c.height ?? 0)) / 2;
      x += (c.width ?? 0) + gap;
    }
    y += best!.rowH[r] + gap;
  });
  return { id: 'block', width: best.width, height: best.height, children: items };
}

/**
 * Equal-column grid for unconnected boxes: the column width is the widest box,
 * rows are as tall as their tallest box and boxes are top-left aligned, so
 * columns and rows line up. The column count is the one whose block lands
 * closest to `aspect`; the last row alone may be short. `tight` sizes each column
 * to its own widest box and hands the narrowest boxes to the first columns; without
 * it every column is as wide as the widest box overall and the flow order is kept.
 */
export function gridPack(
  children: ElkNode[],
  order: string[],
  aspect: number,
  gap: number,
  rowGap = gap,
  tight = true,
): ElkNode {
  const rank = new Map(order.map((id, i) => [id, i]));
  const byFlow = children.slice().sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
  // Narrowest first: filling the columns top-down in that order keeps similar
  // widths together, so each column is only as wide as its own widest box.
  const byWidth = tight ? byFlow.slice().sort((a, b) => (a.width ?? 0) - (b.width ?? 0)) : byFlow;
  const widest = Math.max(0, ...byFlow.map((c) => c.width ?? 0));
  const { top, side, bottom } = SHELF_PADDING;
  const arrange = (cols: number) => {
    // Slots fill row by row (only the last row may be short) but are handed
    // out column by column.
    const slots = byWidth.map((_, i) => ({ r: Math.floor(i / cols), c: i % cols }));
    slots.sort((p, q) => p.c - q.c || p.r - q.r);
    const cells = byWidth.map((item, i) => ({ item, ...slots[i] }));
    const colW: number[] = Array.from({ length: cols }, () => 0);
    const rowH: number[] = [];
    for (const { item, r, c } of cells) {
      colW[c] = tight ? Math.max(colW[c], item.width ?? 0) : widest;
      rowH[r] = Math.max(rowH[r] ?? 0, item.height ?? 0);
    }
    return {
      cells,
      colW,
      rowH,
      width: 2 * side + colW.reduce((a, b) => a + b, 0) + (cols - 1) * gap,
      height: top + bottom + rowH.reduce((a, b) => a + b, 0) + rowGap * (rowH.length - 1),
    };
  };
  let best = { cols: 1, miss: Infinity };
  for (let cols = 1; cols <= byWidth.length; cols++) {
    const g = arrange(cols);
    const miss = Math.abs(Math.log(g.width / Math.max(1, g.height) / aspect));
    if (miss < best.miss - 1e-9) best = { cols, miss };
  }
  const g = arrange(best.cols);
  const colX: number[] = [];
  let x = side;
  for (const w of g.colW) {
    colX.push(x);
    x += w + gap;
  }
  const rowY: number[] = [];
  let y = top;
  for (const h of g.rowH) {
    rowY.push(y);
    y += h + rowGap;
  }
  for (const { item, r, c } of g.cells) {
    item.x = colX[c];
    item.y = rowY[r];
  }
  return { id: 'block', width: g.width, height: g.height, children: byFlow };
}

/** Box placement strategies: the equal-column grid and the ordered shelf pack. */
export const gridPackPlacementStrategy: PlacementStrategy<BoxPlacementContext> = {
  name: 'grid-pack',
  place(ctx) {
    const packed = gridPack([...ctx.boxes], [...ctx.order], ctx.aspect, ctx.gap, ctx.rowGap ?? ctx.gap, ctx.tight ?? true);
    return placementOfElkNode(packed);
  },
};

export const orderedShelfPackPlacementStrategy: PlacementStrategy<BoxPlacementContext> = {
  name: 'ordered-shelf-pack',
  place(ctx) {
    const packed = orderedShelfPack([...ctx.boxes], [...ctx.order], ctx.aspect, ctx.gap);
    return placementOfElkNode(packed);
  },
};

/** Positions of an arranged ELK node's children, plus the node's own size. */
export function placementOfElkNode(node: ElkNode): Placement {
  const positions = new Map<string, Point>();
  for (const child of node.children ?? []) {
    positions.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }
  return { positions, width: node.width ?? 0, height: node.height ?? 0 };
}

/** Materialise a placement as the ELK node result the block layout flattens. */
export function elkNodeFromPlacement(id: string, placement: Placement, children: readonly ElkNode[]): ElkNode {
  return {
    id,
    width: placement.width,
    height: placement.height,
    children: children.map((c) => {
      const at = placement.positions.get(c.id);
      return at === undefined ? { ...c } : { ...c, x: at.x, y: at.y };
    }),
  };
}

export function requirePlacement(placement: Placement | undefined, what: string): Placement {
  if (placement === undefined) throw new Error(`compound: ${what} strategy declined`);
  return placement;
}

/** Ordered shelf packing of a flat block; a block that comes out too wide is repacked taller. */
export async function packShelves(
  children: ElkNode[],
  order: string[],
  options: PlacementStrategyOptions,
  railWidth: (blockHeight: number) => number,
): Promise<Placement> {
  const aspect = options.aspectRatio ?? 1.6;
  const gap = options.dense ? DENSE_NODE_SPACING : SHELF_GAP;
  const pack = async (ratio: number): Promise<Placement> =>
    requirePlacement(
      await runPlacementStrategies([orderedShelfPackPlacementStrategy], { boxes: children, order, aspect: ratio, gap }),
      'ordered shelf packing',
    );
  if (options.dense) return pack(aspect * DENSE_SHELF_ASPECT_SCALE);
  let packed = await pack(aspect * SHELF_ASPECT_SCALE);
  for (const scale of SHELF_NARROW_SCALES) {
    if (packed.width + railWidth(packed.height) <= SHELF_MAX_WIDTH) break;
    packed = await pack(aspect * scale);
  }
  return packed;
}

/**
 * Height-sorted shelf packing of fixed-size blocks: rows hold blocks of similar
 * height, so a row leaves little dead space beside its shorter members. The row
 * width scanned for is the one with the smallest canvas near `aspect`.
 */
export function shelfPackBlocks(children: ElkNode[], aspect: number): ElkNode {
  const items = children.map((c) => ({ ...c })).sort((a, b) => (b.height ?? 0) - (a.height ?? 0) || a.id.localeCompare(b.id));
  const gap = BLOCK_SPACING;
  const widest = Math.max(0, ...items.map((c) => c.width ?? 0));
  const total = items.reduce((sum, c) => sum + (c.width ?? 0) + gap, 0);
  let best: { items: ElkNode[]; width: number; height: number } | undefined;
  let bestScore = Infinity;
  const step = Math.max(8, (total - widest) / 200);
  for (let inner = widest; inner <= total + step; inner += step) {
    const placed: ElkNode[] = [];
    let x = 0;
    let y = 0;
    let rowH = 0;
    let width = 0;
    for (const c of items) {
      const w = c.width ?? 0;
      if (x > 0 && x + gap + w > inner) {
        y += rowH + gap;
        x = 0;
        rowH = 0;
      }
      if (x > 0) x += gap;
      placed.push({ ...c, x: CANVAS_MARGIN + x, y: CANVAS_MARGIN + y });
      x += w;
      rowH = Math.max(rowH, c.height ?? 0);
      width = Math.max(width, x);
    }
    const w = width + 2 * CANVAS_MARGIN;
    const h = y + rowH + 2 * CANVAS_MARGIN;
    const score = w * h * (1 + Math.abs(Math.log(w / h / aspect)) * 0.03);
    if (score < bestScore) {
      bestScore = score;
      best = { items: placed, width: w, height: h };
    }
  }
  return { id: 'blocks', width: best?.width ?? 0, height: best?.height ?? 0, children: best?.items ?? [] };
}
