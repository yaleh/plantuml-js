/**
 * ELK edge-section → polyline mapping shared by the flat (`elk-result`) and
 * compound (`compound`) engines: normalise a section's start/bend/end points,
 * shift them by their container's offset, drop points that coincide with the
 * previous one, and fall back to a straight source→target line when the
 * sections yield no usable polyline.
 *
 * The two engines differ only in which container an edge without an explicit
 * `container` belongs to — `root` for the flat engine, `block` for the
 * compound one — so that id is a parameter rather than a copied default.
 */

import type { ElkExtendedEdge, ElkEdgeSection } from 'elkjs';
import type { NodeLayout, Point } from '../../foundation/layout.js';

/** A section's start point, bend points and end point, in order. */
export function sectionPoints(section: ElkEdgeSection): Point[] {
  const pts: Point[] = [];
  if (section.startPoint) pts.push(section.startPoint);
  for (const b of section.bendPoints ?? []) pts.push(b);
  if (section.endPoint) pts.push(section.endPoint);
  return pts;
}

/** Straight line between the centres of an edge's source and target nodes. */
export function straightEdge(
  edge: ElkExtendedEdge,
  nodeById: Map<string, NodeLayout>,
): Point[] {
  const source = nodeById.get(edge.sources?.[0] ?? '');
  const target = nodeById.get(edge.targets?.[0] ?? '');
  if (!source || !target) return [];
  return [
    { x: source.x + source.width / 2, y: source.y + source.height / 2 },
    { x: target.x + target.width / 2, y: target.y + target.height / 2 },
  ];
}

/** Points closer than this (in both axes) are treated as the same vertex. */
const COINCIDENT_TOLERANCE = 0.01;

/**
 * Map an ELK edge's sections to an absolute polyline.
 *
 * Each section point is shifted by the offset of the edge's container, with
 * `defaultContainerId` standing in for sections that carry no container.
 * Consecutive coincident points are collapsed; when fewer than two points
 * remain the edge is drawn as a straight line between its node centres.
 */
export function edgeSectionPoints(
  edge: ElkExtendedEdge,
  nodeById: Map<string, NodeLayout>,
  offsets: Map<string, Point>,
  defaultContainerId: string,
): Point[] {
  const base = offsets.get(edge.container ?? defaultContainerId) ?? { x: 0, y: 0 };
  const points: Point[] = [];
  for (const section of edge.sections ?? []) {
    for (const p of sectionPoints(section)) {
      const shifted = { x: p.x + base.x, y: p.y + base.y };
      const last = points[points.length - 1];
      if (
        !last ||
        Math.abs(last.x - shifted.x) > COINCIDENT_TOLERANCE ||
        Math.abs(last.y - shifted.y) > COINCIDENT_TOLERANCE
      ) {
        points.push(shifted);
      }
    }
  }
  return points.length >= 2 ? points : straightEdge(edge, nodeById);
}
