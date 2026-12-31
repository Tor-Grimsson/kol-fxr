import { useSyncExternalStore } from 'react'

/* THE VECTOR EDIT'S STATE (plan 58, 2026-11-28): what is being edited inside a path, shared by the three surfaces that
 * show it: the node overlay on the canvas (PathNodeOverlay), the tool strip above the toolbar (VectorStrip) and the
 * right rail's Vector section. A tiny external store in the editor's own idiom (filesDialogStore, railExtras): the
 * overlay sits in the canvas subtree, the rail in another, and a context would have to wrap both.
 *   layerId  the path in node editing, null outside it
 *   tool     'move' | 'lasso' | 'paint' | 'bend' | 'cut' | 'erase' | 'width'
 *   sel      the selected nodes' indexes
 *   handle   one selected handle end, { index, side: 'in' | 'out' }, or null
 *   picked   what KOL's overlay says of the selected nodes (its `onPicked`): their one x, y and mode, null where they
 *            differ, and `onX`, `onY`, `onMode` that set them all; null with none selected */
const EMPTY = { layerId: null, tool: 'move', sel: [], handle: null, picked: null }
let state = EMPTY
const listeners = new Set()

export const getVectorEdit = () => state
export function setVectorEdit(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((l) => l())
}
export const resetVectorEdit = () => { state = EMPTY; listeners.forEach((l) => l()) }
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
export const useVectorEdit = () => useSyncExternalStore(subscribe, getVectorEdit, getVectorEdit)

/* A NODE'S HANDLE MODE (W4, Figma's three buttons): what dragging one handle does to the other.
 *   'none'    nothing: the two are independent
 *   'angle'   the other keeps its length and turns to stay opposite
 *   'mirror'  the other mirrors it, angle and length (what fxr's handles always did; the default) */
export const HANDLE_MODES = ['none', 'angle', 'mirror']
export const modeOf = (n) => (HANDLE_MODES.includes(n?.mode) ? n.mode : 'mirror')

/* the other handle after `side` was dragged to (x, y), by the node's mode */
export function otherHandle(n, side, x, y, mode = modeOf(n)) {
  const other = side === 'out' ? n.in : n.out
  if (mode === 'none') return other
  if (mode === 'mirror') return { x: 2 * n.x - x, y: 2 * n.y - y }
  /* angle: opposite direction, its own length kept (a missing one takes the dragged handle's) */
  const len = Math.hypot(x - n.x, y - n.y) || 1
  const keep = other ? Math.hypot(other.x - n.x, other.y - n.y) : len
  return { x: n.x - ((x - n.x) / len) * keep, y: n.y - ((y - n.y) / len) * keep }
}
