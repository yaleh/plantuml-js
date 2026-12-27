import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { ELK } from 'elkjs';
import {
  parsePlantUml,
  applyView,
  transformModel,
  ElkLayoutEngine,
} from '../src/index.js';
import { computeLayoutMetrics } from '../src/metrics/layout-metrics.js';
import { PlantUmlModel, type PlantUmlEntity } from '../src/foundation/model/model.js';
import { layoutBlock } from '../src/layout/compound/compound-block.js';
import { DENSE_NODE_SPACING } from '../src/layout/compound/constants.js';

const testDir = dirname(fileURLToPath(import.meta.url));
const packagePuml = readFileSync(
  join(testDir, 'fixtures', 'archguard-package.puml'),
  'utf8',
);

describe('gap-layout-packing-viz-metrics-truth: packing', () => {
  it('wraps 12 disconnected nodes into a grid with aspect ratio ≤ 3', async () => {
    const model: PlantUmlModel = {
      diagramType: 'class',
      entities: Array.from({ length: 12 }, (_, i) => ({
        id: `n${i}`,
        name: `node_${i}`,
        kind: 'class' as const,
        members: [],
      })),
      relations: [],
      packages: [],
    };

    const layout = await new ElkLayoutEngine().layout(model);
    const m = computeLayoutMetrics(model, layout);
    expect(m.aspectRatio).toBeLessThanOrEqual(3);
  });

  it('renders the Tests Layer single-package view with aspect ratio ≤ 3', async () => {
    const model = parsePlantUml(packagePuml);
    const viewed = transformModel(
      applyView(model, { kind: 'package', id: 'Tests_Layer' }),
      { aggregate: true, cycles: true },
    );

    const layout = await new ElkLayoutEngine().layout(viewed);
    const m = computeLayoutMetrics(viewed, layout);
    expect(m.aspectRatio).toBeLessThanOrEqual(3);
  });
});

describe('DENSE_NODE_SPACING: one declaration, one value', () => {
  const compoundDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'layout', 'compound');

  it('is declared once in constants.ts and imported by every dense block module', () => {
    // The finding (dup-dense-node-spacing-three-copies) is a duplicated
    // literal: three module-local declarations of the same 36 px node gap.
    // A behavioural test cannot see a copy that happens to hold the same
    // number, so pin the declaration site too.
    for (const module of ['box-pack.ts', 'compound-block.ts', 'nested.ts']) {
      const source = readFileSync(join(compoundDir, module), 'utf8');
      expect(source, module).not.toMatch(/^const DENSE_NODE_SPACING\b/m);
      expect(source, module).toMatch(/import \{[^}]*\bDENSE_NODE_SPACING\b[^}]*\} from '\.\/constants\.js'/);
    }
    const constants = readFileSync(join(compoundDir, 'constants.ts'), 'utf8');
    expect(constants.match(/^export const DENSE_NODE_SPACING\b/gm)).toHaveLength(1);
    expect(DENSE_NODE_SPACING).toBe(36);
  });

  it('is the node gap ELK receives on a dense rect-packed block', async () => {
    const entities: PlantUmlEntity[] = Array.from({ length: 6 }, (_, i) => ({
      id: `e${i}`,
      name: `E${i}`,
      kind: 'class' as const,
      members: [],
      packageId: 'p',
    }));
    const model: PlantUmlModel = {
      diagramType: 'class',
      entities,
      relations: [{ source: 'e0', target: 'e1', type: 'dependency' }],
      packages: [{ id: 'p', name: 'P' }],
    };
    // A single very wide layer drives layoutBlock to its dense repack branch,
    // whose ELK options are the ones that carry the node gap.
    const captured: Record<string, string>[] = [];
    const elk = {
      layout: async (graph: { layoutOptions?: Record<string, string> }) => {
        captured.push(graph.layoutOptions ?? {});
        return { id: 'block', width: 20000, height: 40, children: [] };
      },
    } as unknown as ELK;

    await layoutBlock(elk, model, 'pkg::p', entities, model.packages, [0], {
      partitions: new Map(),
      dense: true,
      rectPackDense: true,
    });

    const repack = captured.find((options) => options['elk.algorithm'] === 'rectpacking');
    expect(repack?.['elk.spacing.nodeNode']).toBe(String(DENSE_NODE_SPACING));
  });
});
