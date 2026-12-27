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
