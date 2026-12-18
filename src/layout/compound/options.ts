/**
 * Options for the compound layout: the placement knobs every block/box strategy
 * may consult ([[PlacementStrategyOptions]]) plus the compound-specific routing
 * and strategy-injection knobs.
 *
 * Kept in its own module so the layout, block, and placement modules can all
 * name the option shape without importing the entry module back (a package
 * cycle between `compound/` and `elk/` would otherwise be impossible to avoid).
 */

import type { PlacementStrategy, PlacementStrategyOptions } from './placement-strategy.js';

export interface CompoundOptions extends PlacementStrategyOptions {
  edgeRouting?: string;
  /** Rip-up passes of the cross-block router; its default when omitted. */
  ripupPasses?: number;
  /**
   * Entity count above which the cross-block router degrades to a coarser
   * lattice with no rip-up passes. Default [[DEFAULT_LARGE_GRAPH_THRESHOLD]].
   */
  largeGraphThreshold?: number;
  /**
   * Extra block-placement strategies tried, in order, before the built-in
   * chain; the first to return a placement wins (see [[./placement-strategy]]).
   */
  placementStrategies?: PlacementStrategy[];
}
