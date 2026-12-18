import { describe, it, expect } from 'vitest';
import type { ElkExtendedEdge, ElkEdgeSection } from 'elkjs';
import type { NodeLayout, Point } from '../src/foundation/layout.js';
import { edgeSectionPoints, sectionPoints, straightEdge } from '../src/layout/graph/edge-points.js';

const nodeById = new Map<string, NodeLayout>([
  ['a', { id: 'a', x: 0, y: 0, width: 20, height: 10 }],
  ['b', { id: 'b', x: 100, y: 50, width: 20, height: 10 }],
]);

function edgeWith(
  sections: ElkEdgeSection[],
  container?: string,
): ElkExtendedEdge {
  return { id: 'e', sources: ['a'], targets: ['b'], sections, container };
}

const threePoints: ElkEdgeSection[] = [
  { id: 's', startPoint: { x: 1, y: 2 }, bendPoints: [{ x: 5, y: 6 }], endPoint: { x: 9, y: 10 } },
];

describe('sectionPoints', () => {
  it('returns start, bend and end points in order', () => {
    expect(sectionPoints(threePoints[0])).toEqual([
      { x: 1, y: 2 },
      { x: 5, y: 6 },
      { x: 9, y: 10 },
    ]);
  });

  it('omits missing start and end points', () => {
    // ELK's types require both endpoints, but the mapper guards them as optional.
    const partial = { id: 's', bendPoints: [{ x: 5, y: 6 }] } as unknown as ElkEdgeSection;
    expect(sectionPoints(partial)).toEqual([{ x: 5, y: 6 }]);
  });
});

describe('edgeSectionPoints', () => {
  it('shifts every point by the offset of the explicit container', () => {
    const offsets = new Map<string, Point>([['block', { x: 10, y: 20 }]]);
    expect(edgeSectionPoints(edgeWith(threePoints, 'block'), nodeById, offsets, 'root')).toEqual([
      { x: 11, y: 22 },
      { x: 15, y: 26 },
      { x: 19, y: 30 },
    ]);
  });

  it('uses the caller-supplied default container when the edge names none', () => {
    const offsets = new Map<string, Point>([
      ['root', { x: 100, y: 100 }],
      ['block', { x: 10, y: 20 }],
    ]);
    const edge = edgeWith(threePoints);
    expect(edgeSectionPoints(edge, nodeById, offsets, 'block')[0]).toEqual({ x: 11, y: 22 });
    expect(edgeSectionPoints(edge, nodeById, offsets, 'root')[0]).toEqual({ x: 101, y: 102 });
  });

  it('collapses consecutive coincident points', () => {
    const sections: ElkEdgeSection[] = [
      {
        id: 's',
        startPoint: { x: 1, y: 2 },
        bendPoints: [{ x: 1, y: 2 }, { x: 1.005, y: 2.005 }],
        endPoint: { x: 9, y: 10 },
      },
    ];
    expect(edgeSectionPoints(edgeWith(sections), nodeById, new Map(), 'root')).toEqual([
      { x: 1, y: 2 },
      { x: 9, y: 10 },
    ]);
  });

  it('falls back to a straight source→target line below two points', () => {
    expect(edgeSectionPoints(edgeWith([]), nodeById, new Map(), 'root')).toEqual([
      { x: 10, y: 5 },
      { x: 110, y: 55 },
    ]);
  });
});

describe('straightEdge', () => {
  it('returns no points when either endpoint is unknown', () => {
    const edge: ElkExtendedEdge = { id: 'e', sources: ['a'], targets: ['missing'] };
    expect(straightEdge(edge, nodeById)).toEqual([]);
  });
});
