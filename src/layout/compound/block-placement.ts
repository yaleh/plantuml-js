/**
 * Where the blocks go: the compound layout's block placement chain.
 *
 * Each candidate is a [[PlacementStrategy]] — orbit stubs, stack semantic
 * layers, rect-pack the blocks, or let ELK's layered algorithm place them. The
 * first one that returns a placement wins and `undefined` declines to the next.
 * New placement behaviour is added by injecting strategies through
 * `CompoundOptions.placementStrategies` (tried before the built-in chain)
 * instead of editing the decision chain here.
 */

import type { ELK as ElkInstance, ElkExtendedEdge, ElkNode } from 'elkjs';
import type { PlantUmlModel } from '../../foundation/model/model.js';
import type { Point } from '../../foundation/layout.js';
import { mergeElkOptions } from '../graph/elk-graph.js';
import {
  runPlacementStrategies,
  type Block,
  type Placement,
  type PlacementStrategy,
  type PlacementStrategyContext,
  type PlacementStrategyOptions,
} from './placement-strategy.js';
import type { CompoundOptions } from './options.js';
import { placementOfElkNode, requirePlacement, shelfPackBlocks } from './box-pack.js';
import { DEFAULT_STUB_ORBIT, placeStubsNearTargets } from './stub-orbit.js';
import { BLOCK_SPACING, CANVAS_MARGIN, PACKAGE_PREFIX } from './constants.js';

export { DEFAULT_STUB_ORBIT } from './stub-orbit.js';

/** Block count above which blocks are packed instead of layered. */
const PACK_BLOCK_THRESHOLD = 12;
/** Block count from which sparsely linked, layer-less roots are rect-packed too. */
const MID_PACK_BLOCK_THRESHOLD = 8;
/** Multipliers of the requested ratio tried when rect-packing blocks. */
const PACK_ASPECT_CANDIDATES = [0.6, 1, 1.5];
/** Above this many blocks the packing-candidate search is skipped. */
const MAX_CANDIDATE_BLOCKS = 30;
/** Canvas ratio band a packed candidate should stay inside to be preferred. */
const PACK_BAND_MIN = 0.7;
const PACK_BAND_MAX = 2.2;

/** Row width beyond which a layer's blocks wrap onto a further row. */
const MAX_ROW_WIDTH = 2000;
/** Blocks up to this tall count as small and may share a row with other small blocks. */
const SMALL_BLOCK_HEIGHT = 600;

/** Arrange blocks as fixed-size nodes; block-level edges bias the order. */
export async function placeBlocks(
  elk: ElkInstance,
  model: PlantUmlModel,
  blocks: Map<string, Block>,
  crossRelations: number[],
  blockOfEntity: Map<string, string>,
  options: CompoundOptions,
): Promise<Placement> {
  const strategies = [...(options.placementStrategies ?? []), ...DEFAULT_PLACEMENT_STRATEGIES];
  const ctx: PlacementStrategyContext = { elk, model, blocks, crossRelations, blockOfEntity, options, strategies };
  return requirePlacement(await runPlacementStrategies(strategies, ctx), 'block placement');
}

/** Blocks as the fixed-size nodes ELK places. */
function blockChildren(ctx: PlacementStrategyContext): ElkNode[] {
  return [...ctx.blocks.values()].map((b) => ({ id: b.key, width: b.width, height: b.height }));
}

/** Number of distinct block pairs linked by a cross-block relation. */
function blockEdgeCount(ctx: PlacementStrategyContext): number {
  return new Set(
    ctx.crossRelations.map(
      (i) => `${ctx.blockOfEntity.get(ctx.model.relations[i].source)}\u0000${ctx.blockOfEntity.get(ctx.model.relations[i].target)}`,
    ),
  ).size;
}

/**
 * Mid-scale root layers (a dozen-ish packages) with few block-level edges gain
 * nothing from layering: it strings them into a column. Pack them instead.
 */
function isSparseMidScale(ctx: PlacementStrategyContext): boolean {
  return (
    ctx.blocks.size >= MID_PACK_BLOCK_THRESHOLD &&
    ctx.options.partitions.size === 0 &&
    blockEdgeCount(ctx) * 2 < ctx.blocks.size
  );
}

function shouldPackBlocks(ctx: PlacementStrategyContext): boolean {
  return ctx.blocks.size > PACK_BLOCK_THRESHOLD || isSparseMidScale(ctx);
}

/** Block-level edges biasing ELK's block order (one edge per linked pair). */
function blockEdges(ctx: PlacementStrategyContext): ElkExtendedEdge[] {
  const seen = new Set<string>();
  const edges: ElkExtendedEdge[] = [];
  for (const index of ctx.crossRelations) {
    const relation = ctx.model.relations[index];
    const a = ctx.blockOfEntity.get(relation.source)!;
    const b = ctx.blockOfEntity.get(relation.target)!;
    if (!ctx.blocks.has(a) || !ctx.blocks.has(b)) continue; // an orbiting stub: placed after the main blocks
    const pair = `${a}\u0000${b}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    edges.push({ id: `blk-${edges.length}`, sources: [a], targets: [b] });
  }
  return edges;
}

function rectPackLayoutOptions(ctx: PlacementStrategyContext): Record<string, string> {
  const named: Record<string, string> = {};
  if (ctx.options.aspectRatio !== undefined) named['elk.aspectRatio'] = String(ctx.options.aspectRatio);
  return mergeElkOptions(
    {
      'elk.algorithm': 'rectpacking',
      'elk.aspectRatio': '1.6',
      'elk.spacing.nodeNode': String(BLOCK_SPACING),
      'elk.padding': `[top=${CANVAS_MARGIN},left=${CANVAS_MARGIN},bottom=${CANVAS_MARGIN},right=${CANVAS_MARGIN}]`,
    },
    named,
    ctx.options.elk,
  );
}

function layeredLayoutOptions(ctx: PlacementStrategyContext): Record<string, string> {
  const named: Record<string, string> = {};
  if (ctx.options.aspectRatio !== undefined) named['elk.aspectRatio'] = String(ctx.options.aspectRatio);
  return mergeElkOptions(
    {
      'elk.algorithm': 'layered',
      'elk.direction': 'DOWN',
      'elk.aspectRatio': '1.6',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.spacing.nodeNode': String(BLOCK_SPACING),
      'elk.layered.spacing.nodeNodeBetweenLayers': String(BLOCK_SPACING),
      'elk.layered.wrapping.strategy': 'MULTI_EDGE',
      'elk.separateConnectedComponents': 'true',
      'elk.padding': `[top=${CANVAS_MARGIN},left=${CANVAS_MARGIN},bottom=${CANVAS_MARGIN},right=${CANVAS_MARGIN}]`,
    },
    named,
    ctx.options.elk,
  );
}

/** Stubs orbit the placed main blocks instead of taking part in their placement. */
export const stubOrbitPlacementStrategy: PlacementStrategy = {
  name: 'stub-orbit',
  async place(ctx) {
    const stubKeys = new Set(
      [...ctx.blocks.keys()].filter((k) => ctx.model.entities.find((e) => e.id === k)?.stub === true),
    );
    if (stubKeys.size === 0 || stubKeys.size >= ctx.blocks.size) return undefined;
    const main = new Map([...ctx.blocks].filter(([k]) => !stubKeys.has(k)));
    const strategies = ctx.strategies.filter((s) => s !== stubOrbitPlacementStrategy);
    const mainPlacement = await runPlacementStrategies(strategies, { ...ctx, blocks: main, strategies });
    if (mainPlacement === undefined) return undefined;
    return placeStubsNearTargets(
      ctx.model,
      ctx.blocks,
      stubKeys,
      mainPlacement,
      ctx.crossRelations,
      ctx.blockOfEntity,
      ctx.options.stubOrbit ?? DEFAULT_STUB_ORBIT,
    );
  },
};

/** Semantic layers as stacked bands of blocks. */
export const layerRowsPlacementStrategy: PlacementStrategy = {
  name: 'layer-rows',
  place(ctx) {
    if (ctx.options.partitions.size === 0 || shouldPackBlocks(ctx)) return undefined;
    return stackLayerRows(ctx.blocks, ctx.options);
  },
};

/**
 * Height-sorted shelf packing of the blocks; [[packedBlocksPlacementStrategy]]
 * keeps it as one candidate beside ELK's own rect-packing runs.
 */
export const shelfPackBlocksPlacementStrategy: PlacementStrategy = {
  name: 'shelf-pack-blocks',
  place(ctx) {
    if (!shouldPackBlocks(ctx)) return undefined;
    const target = ctx.options.aspectRatio ?? 1.6;
    return placementOfElkNode(shelfPackBlocks(blockChildren(ctx), target));
  },
};

/**
 * Rect packing of the blocks: height-sorted shelves are tried beside ELK's own
 * rectpacking at a few ratios, and the tightest canvas near the target wins.
 */
export const packedBlocksPlacementStrategy: PlacementStrategy = {
  name: 'packed-blocks',
  async place(ctx) {
    if (!shouldPackBlocks(ctx)) return undefined;
    const children = blockChildren(ctx);
    const layoutOptions = rectPackLayoutOptions(ctx);
    if (ctx.blocks.size > MAX_CANDIDATE_BLOCKS) {
      // Very many blocks: a single rectpacking run (the candidates below only pay off at mid scale).
      return placementOfElkNode(await ctx.elk.layout({ id: 'blocks', layoutOptions, children, edges: [] }));
    }
    // rectpacking only honours a target ratio loosely and can leave a lone block
    // on the last row; also try height-sorted shelves and keep the tightest
    // canvas whose ratio stays near the target.
    const target = ctx.options.aspectRatio ?? 1.6;
    const shelf = await runPlacementStrategies([shelfPackBlocksPlacementStrategy], ctx);
    const candidates: Placement[] = shelf === undefined ? [] : [shelf];
    for (const ratio of PACK_ASPECT_CANDIDATES.map((f) => target * f)) {
      candidates.push(
        placementOfElkNode(
          await ctx.elk.layout({
            id: 'blocks',
            layoutOptions: { ...layoutOptions, 'elk.aspectRatio': String(ratio) },
            children: children.map((c) => ({ ...c })),
            edges: [],
          }),
        ),
      );
    }
    const area = (n: Placement): number => n.width * n.height;
    const inBand = (n: Placement): boolean => {
      const a = n.width / Math.max(1, n.height);
      return a >= PACK_BAND_MIN && a <= PACK_BAND_MAX;
    };
    if (ctx.options.aspectRatio !== undefined) {
      // An explicit caller ratio wins over compactness: closest candidate.
      const miss = (n: Placement): number => Math.abs(Math.log(n.width / Math.max(1, n.height) / target));
      return candidates.reduce((best, c) => (miss(c) < miss(best) ? c : best));
    }
    const pool = candidates.some(inBand) ? candidates.filter(inBand) : candidates;
    return pool.reduce((best, c) => (area(c) < area(best) ? c : best));
  },
};

/** Blocks placed by ELK's layered algorithm (no partitions, few enough to layer). */
export const elkLayeredPlacementStrategy: PlacementStrategy = {
  name: 'elk-layered-blocks',
  async place(ctx) {
    if (shouldPackBlocks(ctx) || ctx.options.partitions.size > 0) return undefined;
    return placementOfElkNode(
      await ctx.elk.layout({
        id: 'blocks',
        layoutOptions: layeredLayoutOptions(ctx),
        children: blockChildren(ctx),
        edges: blockEdges(ctx),
      }),
    );
  },
};

/** Built-in block placement chain, tried after any injected strategies. */
export const DEFAULT_PLACEMENT_STRATEGIES: readonly PlacementStrategy[] = [
  stubOrbitPlacementStrategy,
  layerRowsPlacementStrategy,
  packedBlocksPlacementStrategy,
  elkLayeredPlacementStrategy,
];

/**
 * Semantic-layer placement: every layer is a horizontal band, bands stack in
 * partition order, and the blocks of one band sit side by side (wrapping when
 * the band would grow wider than [[MAX_ROW_WIDTH]]). Each row is centred on the
 * widest one. Unlike a layered run over the blocks this cannot drag a wide
 * block sideways to sit under its parents, so the canvas stays as narrow as
 * its widest block.
 */
function stackLayerRows(blocks: ReadonlyMap<string, Block>, options: PlacementStrategyOptions): Placement {
  const bands = new Map<number, Block[]>();
  for (const block of blocks.values()) {
    const partition = options.partitions.get(block.key.slice(PACKAGE_PREFIX.length));
    const band = partition ?? Number.MAX_SAFE_INTEGER;
    const list = bands.get(band);
    if (list) list.push(block);
    else bands.set(band, [block]);
  }

  const rows: Block[][] = [];
  for (const band of [...bands.keys()].sort((a, b) => a - b)) {
    let row: Block[] = [];
    let rowWidth = 0;
    for (const block of bands.get(band)!) {
      if (row.length > 0 && rowWidth + BLOCK_SPACING + block.width > MAX_ROW_WIDTH) {
        rows.push(row);
        row = [];
        rowWidth = 0;
      }
      rowWidth += (row.length > 0 ? BLOCK_SPACING : 0) + block.width;
      row.push(block);
    }
    if (row.length > 0) rows.push(row);
  }

  const widthOf = (row: Block[]): number =>
    row.reduce((sum, b) => sum + b.width, 0) + BLOCK_SPACING * (row.length - 1);
  const inner = Math.max(0, ...rows.map(widthOf));
  // Neighbouring rows of small blocks share one row (in layer order, left to
  // right) instead of stacking into a narrow column above the big layer.
  const isSmall = (row: Block[]): boolean => row.every((b) => b.height <= SMALL_BLOCK_HEIGHT);
  for (let i = 0; i + 1 < rows.length; ) {
    const merged = [...rows[i], ...rows[i + 1]];
    if (isSmall(rows[i]) && isSmall(rows[i + 1]) && widthOf(merged) <= inner) {
      rows.splice(i, 2, merged);
    } else {
      i++;
    }
  }
  const positions = new Map<string, Point>();
  let y = CANVAS_MARGIN;
  for (const row of rows) {
    let x = CANVAS_MARGIN; // rows share one left edge
    for (const block of row) {
      positions.set(block.key, { x, y });
      x += block.width + BLOCK_SPACING;
    }
    y += Math.max(...row.map((b) => b.height)) + BLOCK_SPACING;
  }
  return {
    positions,
    width: inner + CANVAS_MARGIN * 2,
    height: Math.max(0, y - BLOCK_SPACING) + CANVAS_MARGIN,
  };
}
