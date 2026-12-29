import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ORTHOGONAL_EPSILON,
  countNonOrthogonalSegments,
  isOrthogonal,
  isOrthogonalSegment,
} from '../src/foundation/geom/orthogonality.js';
import { countNonOrthogonalSegments as countFromRouter } from '../src/foundation/edge-router.js';
import { parsePlantUml } from '../src/parse/parser.js';
import { ElkLayoutEngine } from '../src/layout/elk/elk.js';
import type { Point } from '../src/foundation/geom/rect.js';

const testDir = dirname(fileURLToPath(import.meta.url));

/** The routed polylines of a laid-out model — the corpus the two readings must agree on. */
async function routedPolylines(puml: string): Promise<Point[][]> {
  const layout = await new ElkLayoutEngine().layout(parsePlantUml(puml));
  expect(layout.edges.length).toBeGreaterThan(0);
  return layout.edges.map((e) => e.points);
}

describe('shared orthogonality predicate', () => {
  it('is one segment predicate: countNonOrthogonalSegments counts exactly the rejected segments', () => {
    const segments: [Point, Point][] = [
      [{ x: 0, y: 0 }, { x: 10, y: 0 }],
      [{ x: 0, y: 0 }, { x: 0, y: 10 }],
      [{ x: 0, y: 0 }, { x: 10, y: 10 }],
      [{ x: 3, y: 7 }, { x: 13, y: 27 }],
    ];
    const points = [segments[0][0], ...segments.map(([, b]) => b)];
    expect(countNonOrthogonalSegments(points)).toBe(
      segments.filter(([a, b]) => !isOrthogonalSegment(a, b)).length,
    );
  });

  it('pins the 0.01 tolerance on both sides, including degenerate runs', () => {
    const cases: { name: string; a: Point; b: Point; orthogonal: boolean }[] = [
      { name: 'horizontal', a: { x: 0, y: 0 }, b: { x: 10, y: 0 }, orthogonal: true },
      { name: 'vertical', a: { x: 0, y: 0 }, b: { x: 0, y: 10 }, orthogonal: true },
      { name: 'diagonal', a: { x: 0, y: 0 }, b: { x: 10, y: 10 }, orthogonal: false },
      { name: 'sliver (dy within tolerance)', a: { x: 0, y: 0 }, b: { x: 10, y: ORTHOGONAL_EPSILON }, orthogonal: true },
      {
        name: 'exact-epsilon on both axes',
        a: { x: 0, y: 0 },
        b: { x: ORTHOGONAL_EPSILON, y: ORTHOGONAL_EPSILON },
        orthogonal: true,
      },
      {
        name: 'just over epsilon on both axes',
        a: { x: 0, y: 0 },
        b: { x: ORTHOGONAL_EPSILON + 1e-7, y: ORTHOGONAL_EPSILON + 1e-7 },
        orthogonal: false,
      },
      { name: 'degenerate run', a: { x: 5, y: 5 }, b: { x: 5.005, y: 5.005 }, orthogonal: true },
    ];
    for (const c of cases) {
      expect(isOrthogonalSegment(c.a, c.b), c.name).toBe(c.orthogonal);
      expect(countNonOrthogonalSegments([c.a, c.b]), c.name).toBe(c.orthogonal ? 0 : 1);
    }
  });

  it('keeps isOrthogonal equivalent to the zero count over a hand-built polyline corpus', () => {
    const eps = ORTHOGONAL_EPSILON;
    const corpus: Point[][] = [
      [],
      [{ x: 0, y: 0 }],
      [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }],
      [{ x: 0, y: 0 }, { x: 10, y: 10 }],
      [{ x: 0, y: 0 }, { x: eps, y: eps }],
      [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 0 }],
      [{ x: 0, y: 0 }, { x: eps + 1e-7, y: eps + 1e-7 }, { x: 20, y: 5 }],
    ];
    for (const points of corpus) {
      expect(isOrthogonal(points), JSON.stringify(points)).toBe(
        countNonOrthogonalSegments(points) === 0,
      );
    }
  });

  it('agrees on the polylines of a routed model and keeps the edge-router import surface', async () => {
    // Pin: edge-router re-exports the shared function, not a second copy.
    expect(countFromRouter).toBe(countNonOrthogonalSegments);

    const polylines = await routedPolylines('@startuml\nA --> B\nB --> C\nC --> D\nA --> C\n@enduml');
    for (const points of polylines) {
      expect(isOrthogonal(points)).toBe(countNonOrthogonalSegments(points) === 0);
    }
  });

  it('agrees on every edge of the routed fixture corpus', async () => {
    const corpus: Point[][] = [];
    for (const name of ['archguard-class.puml', 'archguard-package.puml']) {
      const model = parsePlantUml(readFileSync(join(testDir, 'fixtures', name), 'utf8'));
      const layout = await new ElkLayoutEngine().layout(model);
      corpus.push(...layout.edges.map((e) => e.points));
    }
    expect(corpus.length).toBeGreaterThan(0);
    for (const points of corpus) {
      expect(isOrthogonal(points)).toBe(countNonOrthogonalSegments(points) === 0);
    }
  });
});
