// Cube pattern — the Atlas Pattern 06 generator (lobby ticket AtlasCubePatternGenerator, plan 76 W5): the board's 13
// controls at his tuned defaults, drawn by the Cube lattice's drawing (cubeLattice.js, the same mechanism, W29.3) in
// Ground white and Ink black. Only the clock is this file's.
//
// LOOP OFF (the default): the board's three clocks, run free at his off-beat rates. t (seconds), front (rows) and shift
// (rows) each advance by dt × speed while the transport plays and Playing is on, dt read from fxr's one clock
// (editor/params/clock.js), so a control moved mid-run or a pause never jumps the picture, and an offline render steps
// the same dt every time. Stop and rewind start them over (a new epoch).
// LOOP ON: every clock makes a whole number of its cycles in the transport's loop length (the Cube lattice's snap), so
// the picture is a function of `u` and a render of one loop, or any number of loops, repeats exactly. At margin 0 with
// whole cubes it also tiles side to side: the cubes run past both edges, the sweep snaps to whole waves, the node
// wave to whole cycles across the width and the breath holds still, so the column cut at the left edge is the one cut
// at the right.

import cubeLattice, { drawCubeLattice, latticeClocks } from './cubeLattice.js'
import { transport } from '../../editor/params/transport.js'
import { now as clockNow } from '../../editor/params/clock.js'

const WIDE = 1440                 // the board's width; the Cube lattice draws in its units, scaled to the layer
const WAVE_ROWS_PER_S = 1.6, BREATH_PERIOD = 6, NODE_WAVE_RATE = 1.6, NODE_WAVE_PITCH = 140, GROW = 6
const on = (v) => v === true || v === 'true'
const KEYS = ['speed', 'direction', 'scroll', 'cubes', 'margin', 'spin', 'breath', 'sweep', 'spacing', 'nodes', 'nodeSize', 'pulse']
/* everything the 13 controls do not set is the Cube lattice's default: its board look */
const BASE = Object.fromEntries(cubeLattice.params.map((q) => [q.key, q.default]))

/* the three clocks of one layer, keyed by its id; a new epoch (stop, rewind, a render's start) starts them over */
const clocks = new Map()
export function clocksOf(key, epoch) {
  let st = clocks.get(key)
  if (!st || st.epoch !== epoch) { st = { t: 0, front: 0, shift: 0, last: null, playing: false, epoch }; clocks.set(key, st) }
  return st
}
/* one step: dt is the time since the last draw (at most 0.05 s, as on the board), 0 on the frame play resumes */
export function advance(st, ms, playing, p) {
  const dt = playing && st.playing && st.last != null ? Math.min(0.05, Math.max(0, (ms - st.last) / 1000)) : 0
  st.last = ms
  st.playing = playing
  if (dt > 0) {
    const sp = p.speed, dir = p.direction === 'up' ? -1 : 1
    st.t += dt * sp
    st.front += dt * sp * WAVE_ROWS_PER_S * dir
    st.shift += dt * sp * p.scroll
  }
  return st
}
/* the board's clocks as the Cube lattice reads them */
export const freeClocks = (st) => ({ front: st.front, shiftRows: st.shift, breathArg: st.t * Math.PI * 2 / BREATH_PERIOD, nodeArg: st.t * NODE_WAVE_RATE, dashOff: 0, bandPh: 0 })

/* the Cube lattice's params for these controls; `loop` is the loop length in seconds when Loop is on */
export function latticeParams(p, loop) {
  const q = { ...BASE }
  for (const k of KEYS) if (p[k] !== undefined) q[k] = p[k]
  if (loop == null) return q
  q.loopLength = loop
  q.start = 0
  if (q.margin === 0 && Number.isInteger(q.cubes)) {
    const period = GROW + q.spacing
    q.whole = false
    q.breath = 0          // a frame that swells about its centre meets no neighbour
    q.sweep = Math.round(q.sweep / period) * period
    q.nodeWave = WIDE / (2 * Math.PI * Math.max(1, Math.round(WIDE / (2 * Math.PI * NODE_WAVE_PITCH))))
  }
  return q
}
/* `u` on a 1e-9 grid, so a phase one whole loop later (u + 1, wrapped) reads the same to the bit */
const grid = (u) => (Math.round(u * 1e9) / 1e9) % 1

export default {
  id: 'cube-pattern',
  label: 'Cube pattern',
  group: 'shape',
  kind: '2d',
  duration: 8,
  params: [
    { key: 'playing', label: 'Playing', type: 'toggle', default: true, noRandom: true, when: (l) => !on(l.loopSnap) },
    { key: 'speed', label: 'Speed', type: 'range', min: 0, max: 2, step: 0.05, default: 0.85, section: 'Motion' },
    { key: 'direction', label: 'Direction', type: 'select', default: 'down', options: [{ value: 'down', label: 'Down' }, { value: 'up', label: 'Up' }], section: 'Motion' },
    { key: 'scroll', label: 'Scroll', type: 'range', min: -1.5, max: 1.5, step: 0.05, default: -0.3, section: 'Motion' },
    { key: 'loopSnap', label: 'Loop', type: 'toggle', default: false, noRandom: true, section: 'Motion' },
    { key: 'cubes', label: 'Cubes', type: 'range', min: 3, max: 24, step: 0.5, default: 4.5, section: 'Shape' },
    { key: 'margin', noRandom: true, label: 'Margin', type: 'range', min: 0, max: 400, step: 4, default: 148, format: (v) => `${v} px`, section: 'Shape' },
    { key: 'spin', label: 'Spin', type: 'range', min: 0, max: 360, step: 15, default: 0, format: (v) => `${v}°`, section: 'Shape' },
    { key: 'breath', label: 'Breath', type: 'range', min: 0, max: 0.1, step: 0.005, default: 0.035, section: 'Shape' },
    { key: 'sweep', label: 'Sweep', type: 'range', min: 0, max: 4, step: 0.1, default: 3.5, section: 'Wave' },
    { key: 'spacing', noRandom: true, label: 'Spacing', type: 'range', min: 0, max: 8, step: 0.25, default: 0, section: 'Wave' },
    { key: 'nodes', collapsed: true, label: 'Nodes', type: 'toggle', default: true, section: 'Nodes' },
    { key: 'nodeSize', noRandom: true, label: 'Node size', type: 'range', min: 4, max: 40, step: 1, default: 14, format: (v) => `${v} px`, section: 'Nodes' },
    { key: 'pulse', noRandom: true, label: 'Pulse', type: 'range', min: 0, max: 1, step: 0.05, default: 0.35, section: 'Nodes' },
  ],
  draw(ctx, u, w, h, p) {
    if (on(p.loopSnap)) {
      const q = latticeParams(p, transport.getLoopSeconds())
      drawCubeLattice(ctx, w, h, q, latticeClocks(grid(u), q))
      return
    }
    const st = advance(clocksOf(p.id ?? '', transport.getEpoch()), clockNow(), transport.isPlaying() && p.playing !== false, p)
    drawCubeLattice(ctx, w, h, latticeParams(p), freeClocks(st))
  },
}
