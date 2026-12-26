/**
 * Compound layout — lay packages out as independent blocks, place the blocks,
 * then route the edges that cross block boundaries.
 *
 * A single hierarchical layered run (`INCLUDE_CHILDREN`) routes every edge but
 * stacks all layers of every package into one tall strip: the 660-entity
 * archguard `all-classes` graph came out 13455×79369. Here each top-level
 * package is laid out on its own (packed to a balanced rectangle), the blocks
 * are arranged as plain nodes — layered for small block counts, rectpacking for
 * large ones — and [[routeOrthogonal]] draws the cross-block edges around the
 * leaf boxes along the channels between blocks.
 *
 * The implementation is split by concern so no module has to know the whole
 * algorithm: [[./compound-block]] turns one package subtree into a block,
 * [[./box-pack]] packs boxes into rectangles, [[./block-placement]] decides
 * where the blocks go, [[./nested]] splits a lopsided nested block, and this
 * entry point only groups the model into blocks and routes the cross-block
 * edges.
 */

import type { ELK as ElkInstance } from 'elkjs';
import type { PlantUmlModel, PlantUmlEntity, PlantUmlPackage } from '../../foundation/model/model.js';
import type { EdgeLayout, LayoutResult, NodeLayout, PackageLayout, Point } from '../../foundation/layout.js';
import { routeOrthogonal, type RouteRequest } from '../routing/grid-router.js';
import type { Block } from './placement-strategy.js';
import type { CompoundOptions } from './options.js';
import { layoutBlock } from './compound-block.js';
import { placeBlocks } from './block-placement.js';
import { CANVAS_MARGIN, PACKAGE_PREFIX } from './constants.js';

export type { CompoundOptions } from './options.js';
export type { StubOrbit } from './placement-strategy.js';
export { gridPack, gridPackPlacementStrategy, orderedShelfPackPlacementStrategy } from './box-pack.js';
export {
  DEFAULT_PLACEMENT_STRATEGIES,
  DEFAULT_STUB_ORBIT,
  layerRowsPlacementStrategy,
  shelfPackBlocksPlacementStrategy,
  stubOrbitPlacementStrategy,
} from './block-placement.js';

/**
 * Entity count above which the compound layout switches to its cheaper
 * large-graph mode (see [[CompoundOptions.largeGraphThreshold]]).
 *
 * The cross-block router's A* cost grows with the lattice area, i.e. with the
 * canvas the compound pack produced — 0.3.0 measured a 2000-node nested graph
 * at ~282 s against 1.2 s at 300 nodes. The 800-node point is the knee of that
 * curve in the reported scale ladder (500 ≈ 1.4 s, 800 ≈ 4-7 s, 2000 ≈ 282 s).
 */
export const DEFAULT_LARGE_GRAPH_THRESHOLD = 800;
/**
 * Lattice pitch of the large-graph router. The default pitch is tied to the
 * canvas area and becomes very fine on a big canvas (one lattice vertex every
 * ~9-20 px), which makes every A* search explore hundreds of thousands of
 * states. A coarser lattice cuts that by roughly the square of the pitch ratio
 * while still leaving the 64 px gutters between blocks routable. 22 px is the
 * coarsest value that still finds a terminal vertex outside every node in the
 * dense nested fixtures; at 24 px a small package can sit entirely between
 * lattice rows and the router falls back to a node-crossing dog-leg.
 */
const LARGE_GRAPH_ROUTER_PITCH = 22;

/** Lattice cost of crossing a wire in a view with stub rails (their fans are crossing-prone), and elsewhere. */
const STUB_CROSSING_COST = 40;
const CROSSING_COST = 12;

export async function compoundLayout(
  elk: ElkInstance,
  model: PlantUmlModel,
  options: CompoundOptions,
): Promise<LayoutResult> {
  const pkgById = new Map(model.packages.map((p) => [p.id, p]));
  const topOfPackage = new Map<string, string>();
  const topPackageOf = (id: string): string => {
    const cached = topOfPackage.get(id);
    if (cached !== undefined) return cached;
    let cur = pkgById.get(id)!;
    const seen = new Set<string>([cur.id]);
    while (cur.parentId !== undefined && pkgById.has(cur.parentId) && !seen.has(cur.parentId)) {
      cur = pkgById.get(cur.parentId)!;
      seen.add(cur.id);
    }
    topOfPackage.set(id, cur.id);
    return cur.id;
  };

  /** Block key of an entity: its top-level package, or itself when it has none. */
  const blockOfEntity = new Map<string, string>();
  for (const entity of model.entities) {
    const pkgId = entity.packageId !== undefined && pkgById.has(entity.packageId) ? entity.packageId : undefined;
    blockOfEntity.set(entity.id, pkgId !== undefined ? PACKAGE_PREFIX + topPackageOf(pkgId) : entity.id);
  }

  // Group model parts by block.
  const entitiesByBlock = new Map<string, PlantUmlEntity[]>();
  for (const entity of model.entities) {
    const key = blockOfEntity.get(entity.id)!;
    const list = entitiesByBlock.get(key);
    if (list) list.push(entity);
    else entitiesByBlock.set(key, [entity]);
  }
  const packagesByBlock = new Map<string, PlantUmlPackage[]>();
  for (const pkg of model.packages) {
    const key = PACKAGE_PREFIX + topPackageOf(pkg.id);
    const list = packagesByBlock.get(key);
    if (list) list.push(pkg);
    else packagesByBlock.set(key, [pkg]);
  }
  const blockKeys: string[] = [];
  for (const pkg of model.packages) {
    if (topPackageOf(pkg.id) === pkg.id) blockKeys.push(PACKAGE_PREFIX + pkg.id);
  }
  for (const entity of model.entities) {
    const key = blockOfEntity.get(entity.id)!;
    if (!key.startsWith(PACKAGE_PREFIX) || !packagesByBlock.has(key)) {
      if (!blockKeys.includes(key)) blockKeys.push(key);
    }
  }

  const relationsByBlock = new Map<string, number[]>();
  const crossRelations: number[] = [];
  model.relations.forEach((relation, index) => {
    const sb = blockOfEntity.get(relation.source);
    const tb = blockOfEntity.get(relation.target);
    if (sb === undefined || tb === undefined) return;
    if (sb === tb) {
      const list = relationsByBlock.get(sb);
      if (list) list.push(index);
      else relationsByBlock.set(sb, [index]);
    } else {
      crossRelations.push(index);
    }
  });

  // 1. Lay each block out on its own.
  const blocks = new Map<string, Block>();
  for (const key of blockKeys) {
    const entities = entitiesByBlock.get(key) ?? [];
    const packages = packagesByBlock.get(key) ?? [];
    blocks.set(
      key,
      await layoutBlock(elk, model, key, entities, packages, relationsByBlock.get(key) ?? [], options),
    );
  }

  // 2. Place the blocks.
  const placed = await placeBlocks(elk, model, blocks, crossRelations, blockOfEntity, options);

  // 3. Absolute geometry.
  const nodes: NodeLayout[] = [];
  const packagesOut: PackageLayout[] = [];
  const edgePoints = new Map<number, Point[]>();
  for (const key of blockKeys) {
    const block = blocks.get(key)!;
    const at = placed.positions.get(key) ?? { x: CANVAS_MARGIN, y: CANVAS_MARGIN };
    for (const n of block.nodes) nodes.push({ ...n, x: n.x + at.x, y: n.y + at.y });
    for (const p of block.packages) packagesOut.push({ ...p, x: p.x + at.x, y: p.y + at.y });
    for (const index of block.unrouted ?? []) crossRelations.push(index);
    for (const [index, points] of block.edges) {
      edgePoints.set(index, points.map((p) => ({ x: p.x + at.x, y: p.y + at.y })));
    }
  }

  // 4. Route the edges that cross blocks.
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const requests: RouteRequest[] = [];
  for (const index of crossRelations) {
    const relation = model.relations[index];
    const source = nodeById.get(relation.source);
    const target = nodeById.get(relation.target);
    if (source && target) requests.push({ id: String(index), source, target });
  }
  const drawn = [...edgePoints].map(([index, points]) => ({
    source: model.relations[index].source,
    target: model.relations[index].target,
    points,
  }));
  // Large graphs route on a coarser lattice and skip the rip-up refinement:
  // the A* search is the superlinear term (see DEFAULT_LARGE_GRAPH_THRESHOLD),
  // and both knobs trade routing polish for a bounded layout time.
  const large = model.entities.length > (options.largeGraphThreshold ?? DEFAULT_LARGE_GRAPH_THRESHOLD);
  const routed = routeOrthogonal(requests, nodes, {
    width: placed.width,
    height: placed.height,
    frames: packagesOut,
    existing: drawn,
    ripupPasses: large ? 0 : options.ripupPasses,
    pitch: large ? LARGE_GRAPH_ROUTER_PITCH : undefined,
    crossingCost: model.entities.some((e) => e.stub) ? STUB_CROSSING_COST : CROSSING_COST,
  });
  for (const [id, points] of routed) edgePoints.set(Number(id), points);

  const edges: EdgeLayout[] = model.relations.map((relation, index) => ({
    id: `rel-${index}`,
    source: relation.source,
    target: relation.target,
    points: edgePoints.get(index) ?? [],
  }));

  return { nodes, edges, packages: packagesOut, width: placed.width, height: placed.height };
}
