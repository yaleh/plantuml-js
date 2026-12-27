/** Constants shared by the modules the compound layout was split into. */

/**
 * Id prefix of a package block (see [[Block.key]]). Declared once in the
 * layout contract ([[../../foundation/layout.PACKAGE_PREFIX]]) — the ELK engine
 * parses node ids with the same value, so compound re-exports rather than
 * keeping a second literal.
 */
export { PACKAGE_PREFIX } from '../../foundation/layout.js';

/** Border kept free around the whole canvas for outer routing lanes, px. */
export const CANVAS_MARGIN = 40;

/** Gap between blocks: wide enough for several routing lanes, px. */
export const BLOCK_SPACING = 64;

/**
 * Node gap inside packed (dense) blocks: tight enough for a very large graph,
 * wide enough to leave one routing lane, px. Shared by the layered block path
 * ([[./compound-block]]), the nested split path ([[./nested]]) and the shelf
 * pack ([[./box-pack]]) so the three stay the same number.
 */
export const DENSE_NODE_SPACING = 36;
