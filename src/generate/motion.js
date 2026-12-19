/* A GENERATE STYLE THAT MOVES (plan 104 3.3): one of its values swings about where it is set, or runs through its range
 * and round again, once a loop. The same three settings the swells have: `motion` (the value's key, or 'off'),
 * `motionKind` ('swing' | 'run') and `motionAmount`, here the share of the value's own range it covers, so one amount
 * suits a count and an angle alike. Pure: the caller gives the loop's t, 0 to 1. */
import { schemaFor } from './index.js'

const HIDE = new Set(['Warp', 'Randomness', 'Repeat', 'Frame'])
export const movable = (layer) => schemaFor(layer.genStyle).filter((r) => r.type === 'range' && r.min != null && r.max != null
  && !HIDE.has(r.section) && !/seed/i.test(r.key) && (!r.when || r.when(layer)))
export const generateMoves = (layer) => !!layer?.motion && layer.motion !== 'off' && layer.genStyle !== 'lineSwell'
export const MOTION_START = 0.15

export function motionRows(layer) {
  const on = (l) => generateMoves(l)
  return [
    { key: 'motion', label: 'Motion', type: 'select', default: 'off', section: 'Motion', options: [{ value: 'off', label: 'Off' }, ...movable(layer).map((r) => ({ value: r.key, label: r.label }))] },
    { key: 'motionKind', label: 'Kind', type: 'segmented', default: 'swing', section: 'Motion', options: [{ value: 'swing', label: 'Swing' }, { value: 'run', label: 'Run' }], when: on },
    { key: 'motionAmount', label: 'Amount', type: 'range', min: 0, max: 1, step: 0.01, default: MOTION_START, section: 'Motion', when: on },
  ]
}

/* the loop's end is its start, exactly */
export function movedAt(layer, at01) {
  const t = at01 - Math.floor(at01)
  if (!generateMoves(layer)) return layer
  const r = schemaFor(layer.genStyle).find((x) => x.key === layer.motion)
  if (!r || r.min == null || r.max == null) return layer
  const span = r.max - r.min, amt = (layer.motionAmount ?? MOTION_START) * span, at = Number(layer[r.key] ?? r.default ?? r.min)
  let v
  if (layer.motionKind === 'run') v = r.min + ((((at - r.min + amt * t) % span) + span) % span)
  else v = Math.min(r.max, Math.max(r.min, at + amt * Math.sin(Math.PI * 2 * t)))
  if ((r.step ?? 1) >= 1) v = Math.round(v)
  return { ...layer, [r.key]: v }
}
