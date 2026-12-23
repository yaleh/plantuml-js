/**
 * chrome.mjs — the single home for headless-Chrome helpers shared by the
 * render/measure scripts.
 *
 * `measure-svg-text.mjs`, `render-docs.mjs` and `render-samples.mjs` each used to
 * carry a byte-identical copy of `chromeBin()` (and `render-docs`/`render-samples`
 * a byte-identical `screenshot()` with the full `--headless … --screenshot` flag
 * list). They diverge only in what they do *with* the binary — `--dump-dom` for
 * text measurement vs `--screenshot` for PNG rasterisation — so the resolution
 * and rasterisation machinery lives here once and every script imports it.
 *
 * `rawShotArgs()` is exported for `render-samples.mjs`'s parallel tiling, which
 * needs the async (`runAsync`) form of the same invocation.
 */

import { execFile, execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

/** Canvases above this many pixels are not rasterised: headless Chrome is OOM-killed on them. */
export const MAX_PNG_PIXELS = 100e6;

let chromeBinCache;

/**
 * Resolve a headless-Chrome binary, trying CHROME_BIN and the common package
 * names in order; the first candidate that answers `--version` wins and is
 * cached. Throws when none is installed.
 */
export function chromeBin() {
  if (chromeBinCache) return chromeBinCache;
  const candidates = [
    process.env.CHROME_BIN,
    'google-chrome',
    'google-chrome-stable',
    'chromium',
    'chromium-browser',
    'chrome',
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ['--version'], { stdio: 'ignore' });
      chromeBinCache = candidate;
      return candidate;
    } catch {
      // try the next candidate
    }
  }
  throw new Error(
    'no headless Chrome binary found (set CHROME_BIN or install chromium)',
  );
}

/**
 * Build the headless-Chrome screenshot invocation for one SVG. Returns the
 * runner rather than running it so callers can choose sync (`run`) or async
 * (`runAsync`, for parallel tiling) execution.
 */
export function rawShotArgs(svgPath, pngPath, width, height) {
  const bin = chromeBin();
  const w = Math.max(1, Math.ceil(width));
  const h = Math.max(1, Math.ceil(height));
  const url = pathToFileURL(svgPath).href;
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${w},${h}`,
    `--screenshot=${pngPath}`,
    url,
  ];
  return {
    run: () => execFileSync(bin, args, { stdio: ['ignore', 'ignore', 'pipe'] }),
    runAsync: () => promisify(execFile)(bin, args, { maxBuffer: 1 << 20 }),
  };
}

/**
 * Rasterise one SVG to PNG synchronously. Returns true when a PNG was written,
 * false when the canvas was above MAX_PNG_PIXELS and was intentionally skipped
 * (the SVG itself is still written by the caller).
 */
export function screenshot(svgPath, pngPath, width, height) {
  const pixels = Math.ceil(width) * Math.ceil(height);
  if (pixels > MAX_PNG_PIXELS) {
    console.log(
      `skipping PNG for ${basename(svgPath)}: ${Math.round(pixels / 1e6)} MP exceeds the ${MAX_PNG_PIXELS / 1e6} MP limit (SVG still written)`,
    );
    return false;
  }
  rawShotArgs(svgPath, pngPath, width, height).run();
  return true;
}
