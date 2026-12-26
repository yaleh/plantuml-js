/**
 * One block, laid out on its own: the compound layout treats each top-level
 * package (or bare top-level entity) as a block, runs ELK over that block's
 * entities and nested packages, and repacks or splits the result when the
 * layered run comes out too wide, too sparse, or too lopsided.
 *
 * The result is a [[Block]] — block-local nodes/packages plus the intra-block
 * edge polylines the cross-block router does not have to redraw.
 */

import type { ELK as ElkInstance, ElkNode, ElkExtendedEdge } from 'elkjs';
import type { PlantUmlModel, PlantUmlEntity, PlantUmlPackage, PlantUmlRelation } from '../../foundation/model/model.js';
import {
  estimateEntitySize,
  PACKAGE_LABEL,
  type NodeLayout,
  type PackageLayout,
  type Point,
} from '../../foundation/layout.js';
import { relationSemantics } from '../../foundation/model/relation-semantics.js';
import { mergeElkOptions } from '../graph/elk-graph.js';
import { edgeSectionPoints } from '../graph/edge-points.js';
import {
  runPlacementStrategies,
  type Block,
  type PlacementStrategyOptions,
} from './placement-strategy.js';
import type { CompoundOptions } from './options.js';
import { elkNodeFromPlacement, gridPackPlacementStrategy, packageMinWidth, packShelves, requirePlacement } from './box-pack.js';
import { splitNestedBlock } from './nested.js';
import { PACKAGE_PREFIX } from './constants.js';

/** Block aspect ratio beyond which a flat block is repacked instead of layered. */
const BLOCK_MAX_ASPECT = 2.2;

/**
 * Width beyond which a lopsided nested block is split into child blocks and
 * rect-packed; narrower strips keep their (low-crossing) layered routing.
 */
const NESTED_SPLIT_WIDTH = 3500;

/** Clearance ELK keeps between an edge and a node / another edge inside a block. */
const EDGE_NODE_SPACING = 12;
const EDGE_EDGE_SPACING = 10;

/** A layered block with at least this many nodes at lower density is repacked. */
const SPARSE_MIN_NODES = 30;
/** Vertical distance (px) between node centres beyond which they sit on different layers. */
const FLOW_LAYER_GAP = 24;
/** Unconnected boxes from this many up are laid out as an equal-column grid. */
const GRID_MIN_NODES = 6;
/** Canvas ratio an equal-column grid aims for, and the gap between its cells. */
const GRID_ASPECT = 1.3;
const GRID_GAP = 24;
/** Dense (very large) graphs keep the uniform grid: the looser blocks pack into a smaller canvas. */
const DENSE_GRID_GAP = 40;
const DENSE_GRID_ROW_GAP = 50;
/** Row gap, as tight as the column gap: the grid router finds its lanes between rows either way. */
const GRID_ROW_GAP = 24;
const SPARSE_DENSITY = 0.16;

/** Hub rail: gap between hubs / columns, and the shortest column height before wrapping. */
const HUB_RAIL_GAP = 16;
const HUB_RAIL_MIN_HEIGHT = 400;

/** Node gap inside packed blocks of a dense (very large) graph; leaves one routing lane. */
const DENSE_NODE_SPACING = 36;

/** ELK-layout one block (a top-level package subtree, or a single bare entity). */
export async function layoutBlock(
  elk: ElkInstance,
  model: PlantUmlModel,
  key: string,
  entities: PlantUmlEntity[],
  packages: PlantUmlPackage[],
  relationIndexes: number[],
  options: CompoundOptions,
): Promise<Block> {
  if (!key.startsWith(PACKAGE_PREFIX) || packages.length === 0) {
    const entity = entities[0];
    const size = estimateEntitySize(entity);
    return {
      key,
      width: size.width,
      height: size.height,
      nodes: [{ id: entity.id, x: 0, y: 0, width: size.width, height: size.height }],
      packages: [],
      edges: new Map(),
    };
  }

  const topId = key.slice(PACKAGE_PREFIX.length);
  const pkgNodes = new Map<string, ElkNode>();
  for (const pkg of packages) {
    if (pkg.id === topId) continue;
    pkgNodes.set(pkg.id, {
      id: PACKAGE_PREFIX + pkg.id,
      children: [],
      layoutOptions: mergeElkOptions(
        {
          'elk.padding': '[top=26,left=10,bottom=10,right=10]',
          'elk.nodeSize.constraints': '[MINIMUM_SIZE]',
          'elk.nodeSize.minimum': `[${packageMinWidth(pkg.name).toFixed(1)}, ${PACKAGE_LABEL.tabHeight + 36}]`,
        },
        {},
        options.elk,
      ),
    });
  }
  const rootChildren: ElkNode[] = [];
  const touched = new Set<string>();
  for (const r of model.relations) {
    touched.add(r.source);
    touched.add(r.target);
  }
  // Summarised hubs without any drawn edge are not part of the layered graph:
  // they get a rail along the package side instead of a row on top of it.
  const hubs: PlantUmlEntity[] = [];
  for (const entity of entities) {
    const size = estimateEntitySize(entity);
    if (entity.packageId === topId && (entity.usageCount ?? 0) > 0 && !touched.has(entity.id)) {
      hubs.push(entity);
      continue;
    }
    const leaf: ElkNode = { id: entity.id, width: size.width, height: size.height };
    const owner = entity.packageId !== undefined && entity.packageId !== topId ? pkgNodes.get(entity.packageId) : undefined;
    if (owner) owner.children!.push(leaf);
    else rootChildren.push(leaf);
  }
  for (const pkg of packages) {
    if (pkg.id === topId) continue;
    const node = pkgNodes.get(pkg.id)!;
    const parent = pkg.parentId !== undefined && pkg.parentId !== topId ? pkgNodes.get(pkg.parentId) : undefined;
    if (parent) parent.children!.push(node);
    else rootChildren.push(node);
  }

  const edges: ElkExtendedEdge[] = relationIndexes.map((index) => {
    const relation = model.relations[index];
    const reversed = relationSemantics(relation.type).isReversed();
    return {
      id: `rel-${index}`,
      sources: [reversed ? relation.target : relation.source],
      targets: [reversed ? relation.source : relation.target],
    };
  });

  const pkg = packages.find((p) => p.id === topId)!;
  const hasNested = packages.length > 1;
  const defaults: Record<string, string> = {
    'elk.algorithm': 'layered',
    'elk.direction': 'DOWN',
    'elk.edgeRouting': options.edgeRouting ?? 'ORTHOGONAL',
    'elk.spacing.nodeNode': '40',
    'elk.layered.spacing.nodeNodeBetweenLayers': '60',
    'elk.layered.portConstraints': 'FIXED_SIDE',
    'elk.aspectRatio': '1.6',
    'elk.separateConnectedComponents': 'true',
    'elk.layered.nodePlacement.strategy': 'INTERACTIVE',
    'elk.spacing.edgeNode': String(EDGE_NODE_SPACING),
    'elk.spacing.edgeEdge': String(EDGE_EDGE_SPACING),
    'elk.padding': '[top=26,left=10,bottom=10,right=10]',
  };
  const named: Record<string, string> = {};
  if (options.edgeRouting !== undefined) named['elk.edgeRouting'] = options.edgeRouting;
  if (options.aspectRatio !== undefined) named['elk.aspectRatio'] = String(options.aspectRatio);
  if (hasNested) defaults['elk.hierarchyHandling'] = 'INCLUDE_CHILDREN';

  const layoutOptions = mergeElkOptions(defaults, named, options.elk);

  const graph: ElkNode = { id: 'block', layoutOptions, children: rootChildren, edges };
  let result = await elk.layout(graph);
  // Dependency order of the plain layered run (layer by layer, left to right):
  // a repack keeps it so dependents stay above what they consume.
  const flowOrder = flowOrderOf(result.children ?? []);
  let repacked = false;
  let aspect = (result.width ?? 0) / Math.max(1, result.height ?? 1);
  const wide = (result.width ?? 0) > NESTED_SPLIT_WIDTH;
  if (hasNested && wide && (aspect > BLOCK_MAX_ASPECT || aspect < 1 / BLOCK_MAX_ASPECT)) {
    return splitNestedBlock(elk, model, key, entities, packages, relationIndexes, options, layoutBlock);
  }
  let sparse = !hasNested && rootChildren.length >= SPARSE_MIN_NODES && blockDensity(rootChildren, result) < SPARSE_DENSITY;
  if (sparse) {
    // Fold the long layer chain into several rows before giving up on layering.
    const wrapped = await elk.layout({
      ...graph,
      layoutOptions: { ...layoutOptions, 'elk.layered.wrapping.strategy': 'MULTI_EDGE' },
    });
    if (blockDensity(rootChildren, wrapped) > blockDensity(rootChildren, result)) {
      result = wrapped;
      sparse = blockDensity(rootChildren, result) < SPARSE_DENSITY;
    }
  }
  const gridable = !hasNested && relationIndexes.length === 0 && rootChildren.length >= GRID_MIN_NODES;
  const flowRank = new Map(flowOrder.map((id, index) => [id, index]));
  const ordered = rootChildren
    .slice()
    .sort((a, b) => (flowRank.get(a.id) ?? 0) - (flowRank.get(b.id) ?? 0));
  if (gridable) {
    // Unconnected boxes have no flow to follow: an equal-column grid reads
    // better than ragged shelf rows.
    const placement = await runPlacementStrategies([gridPackPlacementStrategy], {
      boxes: ordered,
      order: flowOrder,
      aspect: GRID_ASPECT,
      gap: options.dense ? DENSE_GRID_GAP : GRID_GAP,
      rowGap: options.dense ? DENSE_GRID_ROW_GAP : GRID_ROW_GAP,
      tight: !options.dense,
    });
    result = elkNodeFromPlacement('block', requirePlacement(placement, 'grid packing'), ordered);
    repacked = true;
  } else if (!hasNested && (options.dense || sparse || aspect > BLOCK_MAX_ASPECT || aspect < 1 / BLOCK_MAX_ASPECT)) {
    // A single wide layer cannot be wrapped by the layered algorithm; pack the
    // boxes into a balanced rectangle, rows in dependency order, and let the
    // grid router draw the edges.
    result =
      options.dense && options.rectPackDense
        ? await elk.layout({
            id: 'block',
            layoutOptions: mergeElkOptions(
              {
                'elk.algorithm': 'rectpacking',
                'elk.aspectRatio': '1.6',
                'elk.spacing.nodeNode': String(DENSE_NODE_SPACING),
                'elk.padding': '[top=26,left=10,bottom=10,right=10]',
              },
              options.aspectRatio !== undefined ? { 'elk.aspectRatio': String(options.aspectRatio) } : {},
              options.elk,
            ),
            children: rootChildren,
          })
        : elkNodeFromPlacement(
            'block',
            await packShelves(ordered, flowOrder, options, (h) => (hubs.length > 0 ? placeHubRail(hubs, h).width : 0)),
            ordered,
          );
    repacked = true;
  }

  const nodes: NodeLayout[] = [];
  const packagesOut: PackageLayout[] = [];
  const offsets = new Map<string, Point>([['block', { x: 0, y: 0 }]]);
  const flatten = (node: ElkNode, ox: number, oy: number): void => {
    const x = (node.x ?? 0) + ox;
    const y = (node.y ?? 0) + oy;
    offsets.set(node.id, { x, y });
    if (node.id.startsWith(PACKAGE_PREFIX)) {
      packagesOut.push({ id: node.id.slice(PACKAGE_PREFIX.length), x, y, width: node.width ?? 0, height: node.height ?? 0 });
      for (const child of node.children ?? []) flatten(child, x, y);
    } else {
      nodes.push({ id: node.id, x, y, width: node.width ?? 0, height: node.height ?? 0 });
    }
  };
  for (const child of result.children ?? []) flatten(child, 0, 0);

  let width = Math.max(result.width ?? 0, packageMinWidth(pkg.name));
  let height = Math.max(result.height ?? 0, PACKAGE_LABEL.tabHeight + 36);

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const edgeMap = new Map<number, Point[]>();
  if (!repacked) {
    for (const edge of result.edges ?? []) {
      const index = Number((edge.id ?? '').slice('rel-'.length));
      const relation: PlantUmlRelation = model.relations[index];
      const reversed = relationSemantics(relation.type).isReversed();
      const points = elkEdgePoints(edge, nodeById, offsets);
      edgeMap.set(index, reversed ? points.slice().reverse() : points);
    }
  }

  if (hubs.length > 0) {
    const rail = placeHubRail(hubs, height);
    for (const n of nodes) {
      n.x += rail.width;
    }
    for (const p of packagesOut) {
      p.x += rail.width;
    }
    for (const points of edgeMap.values()) for (const pt of points) pt.x += rail.width;
    nodes.push(...rail.nodes);
    width += rail.width;
    height = Math.max(height, rail.height);
  }
  packagesOut.push({ id: topId, x: 0, y: 0, width, height });

  return repacked
    ? { key, width, height, nodes, packages: packagesOut, edges: edgeMap, unrouted: relationIndexes }
    : { key, width, height, nodes, packages: packagesOut, edges: edgeMap };
}

/** Ids of `children` in layer order (top layer first), left to right within a layer. */
function flowOrderOf(children: ElkNode[]): string[] {
  const sorted = children
    .map((c) => ({ id: c.id, cx: (c.x ?? 0) + (c.width ?? 0) / 2, cy: (c.y ?? 0) + (c.height ?? 0) / 2 }))
    .sort((a, b) => a.cy - b.cy || a.cx - b.cx);
  const out: string[] = [];
  let layer: typeof sorted = [];
  let layerY = -Infinity;
  const flush = (): void => {
    layer.sort((a, b) => a.cx - b.cx);
    for (const n of layer) out.push(n.id);
    layer = [];
  };
  for (const n of sorted) {
    if (n.cy - layerY > FLOW_LAYER_GAP) {
      flush();
      layerY = n.cy;
    }
    layer.push(n);
  }
  flush();
  return out;
}

/** Node area ÷ block area of a layered result; low means a sparse, mostly empty block. */
function blockDensity(children: ElkNode[], result: ElkNode): number {
  const area = (result.width ?? 0) * (result.height ?? 0);
  if (area <= 0) return 1;
  return children.reduce((sum, c) => sum + (c.width ?? 0) * (c.height ?? 0), 0) / area;
}

/**
 * Stack summarised hubs in column(s) on the package's left side, below the label
 * tab. Columns wrap at the block height (at least [[HUB_RAIL_MIN_HEIGHT]]).
 * `width` is the space the rail takes from the left edge, gap included.
 */
function placeHubRail(
  hubs: PlantUmlEntity[],
  blockHeight: number,
): { nodes: NodeLayout[]; width: number; height: number } {
  const top = 26;
  const limit = Math.max(blockHeight - 10, HUB_RAIL_MIN_HEIGHT);
  const nodes: NodeLayout[] = [];
  let x = 10;
  let y = top;
  let colWidth = 0;
  let bottom = top;
  for (const entity of hubs) {
    const size = estimateEntitySize(entity);
    if (y > top && y + size.height > limit) {
      x += colWidth + HUB_RAIL_GAP;
      y = top;
      colWidth = 0;
    }
    nodes.push({ id: entity.id, x, y, width: size.width, height: size.height });
    colWidth = Math.max(colWidth, size.width);
    y += size.height + HUB_RAIL_GAP;
    bottom = Math.max(bottom, y - HUB_RAIL_GAP);
  }
  return { nodes, width: x + colWidth + HUB_RAIL_GAP * 2 - 10, height: bottom + 10 };
}

function elkEdgePoints(
  edge: ElkExtendedEdge,
  nodeById: Map<string, NodeLayout>,
  offsets: Map<string, Point>,
): Point[] {
  return edgeSectionPoints(edge, nodeById, offsets, 'block');
}
