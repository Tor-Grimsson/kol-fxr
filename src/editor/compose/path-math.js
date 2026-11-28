/* path-math — fxr's own since plan 58 W1.1 (2026-11-28): the geometry and `PathNodeOverlay` came back from
 * @kolkrabbi/kol-component into `compose/vector/`, where the editor's vector tools grow. This file stays the one door
 * the rest of the editor imports the path functions through. */
export {
  pathD, pathBounds, shiftNode, normalizePath, scalePathNodes, normalizePathRings,
  rotatePathNodes, dist, nearestSegmentT, splitSegment, smoothNode,
} from './vector/pathMath.js'
