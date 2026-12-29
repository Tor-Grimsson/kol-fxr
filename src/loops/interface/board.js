import { clamp } from '../../editor/lib/util.js'
import { WIDGETS, widgetById, widgetParams } from './widgets.js'

// The interface board's grid: which slot stands where. A board is `{ cols, rows, slots }`, each slot `{ id, widget, seed,
// locked, params, c, r, cs, rs }` in cells of the grid it was laid on. The grid a layer needs comes from its own shape
// (`cells` across its shorter side), so a new ratio lays the board out again at every read and writes nothing: the ratio
// it was made at still opens as it was. A slot a small grid has no cell for waits at `c: -1`. Pure; every edit returns a
// new board on the grid it was read at.
export function gridOf(cells, w, h) {
  const n = clamp(Math.round(cells) || 4, 1, 12), k = w / h
  return k >= 1 ? { cols: Math.max(n, Math.round(n * k)), rows: n } : { cols: n, rows: Math.max(n, Math.round(n / k)) }
}

const placed = (s) => s.c >= 0
const inside = (s, c, r) => placed(s) && c >= s.c && c < s.c + s.cs && r >= s.r && r < s.r + s.rs
const meet = (a, b) => a.c < b.c + b.cs && b.c < a.c + a.cs && a.r < b.r + b.rs && b.r < a.r + a.rs
const spot = ({ c, r, cs, rs }) => ({ c, r, cs, rs })

/* the same board on another grid: every slot near where it stood and as large as there is room for, one cell kept for
   each slot still to come; a board with no empty cell grows its slots until it has none again, where they can */
function relay(board, cols, rows) {
  const used = new Uint8Array(cols * rows)
  const mark = (s, v) => { for (let r = s.r; r < s.r + s.rs; r++) for (let c = s.c; c < s.c + s.cs; c++) used[r * cols + c] = v }
  const free = (c, r, cs, rs) => {
    if (c < 0 || r < 0 || c + cs > cols || r + rs > rows) return false
    for (let y = r; y < r + rs; y++) for (let x = c; x < c + cs; x++) if (used[y * cols + x]) return false
    return true
  }
  const kx = cols / board.cols, ky = rows / board.rows
  const full = board.slots.filter(placed).reduce((n, s) => n + s.cs * s.rs, 0) >= board.cols * board.rows
  const order = board.slots.map((s, i) => ({ s, i })).sort((a, b) => placed(b.s) - placed(a.s) || a.s.r - b.s.r || a.s.c - b.s.c || a.i - b.i)
  const out = []
  let left = cols * rows
  order.forEach(({ s }, k) => {
    const later = order.length - k - 1, c0 = placed(s) ? s.c * kx : 0, r0 = placed(s) ? s.r * ky : 0
    let cs = clamp(Math.round((s.cs ?? 1) * kx), 1, cols), rs = clamp(Math.round((s.rs ?? 1) * ky), 1, rows), at = null
    for (;;) {
      if (cs * rs === 1 || left - cs * rs >= later) {
        let best = Infinity
        for (let r = 0; r + rs <= rows; r++) for (let c = 0; c + cs <= cols; c++) {
          const d = (c - c0) ** 2 + (r - r0) ** 2
          if (d < best && free(c, r, cs, rs)) { best = d; at = { c, r, cs, rs } }
        }
      }
      if (at || cs * rs === 1) break
      if (cs >= rs) cs--
      else rs--
    }
    const next = { ...s, ...(at ?? { c: -1, r: -1, cs: 1, rs: 1 }) }
    if (at) { mark(next, 1); left -= cs * rs }
    out.push(next)
  })
  for (let grew = full; grew;) {
    grew = false
    for (const s of out) {
      if (!placed(s)) continue
      const grow = free(s.c + s.cs, s.r, 1, s.rs) ? { cs: s.cs + 1 }
        : free(s.c, s.r + s.rs, s.cs, 1) ? { rs: s.rs + 1 }
          : free(s.c - 1, s.r, 1, s.rs) ? { c: s.c - 1, cs: s.cs + 1 }
            : free(s.c, s.r - 1, s.cs, 1) ? { r: s.r - 1, rs: s.rs + 1 } : null
      if (grow) { Object.assign(s, grow); mark(s, 1); grew = true }
    }
  }
  return { cols, rows, slots: out }
}

const kept = new WeakMap()
/** the layer's board on the grid its shape needs */
export function boardOf(p, w, h) {
  const board = p.board ?? DEFAULT_BOARD
  const { cols, rows } = gridOf(p.cells, w, h)
  if (board.cols === cols && board.rows === rows) return board
  const key = `${cols}x${rows}`
  if (!kept.has(board)) kept.set(board, new Map())
  const seen = kept.get(board)
  if (!seen.has(key)) seen.set(key, relay(board, cols, rows))
  return seen.get(key)
}

/** the board's size in its own pixels: `size` across the shorter side */
export function pixelsOf(p, w, h) {
  const px = Math.min(w, h) / clamp(Math.round(p.size) || 200, 40, 600)
  return { W: Math.max(1, Math.round(w / px)), H: Math.max(1, Math.round(h / px)) }
}
/** a place on the grid as whole pixels, `gap` between two and round the edge */
export function rectOf(at, board, W, H, gap) {
  const g = Math.max(0, Math.round(gap ?? 0))
  const x = (c) => Math.round((c * (W - g)) / board.cols), y = (r) => Math.round((r * (H - g)) / board.rows)
  const x0 = x(at.c) + g, y0 = y(at.r) + g
  return { x: x0, y: y0, w: Math.max(1, x(at.c + at.cs) - x0), h: Math.max(1, y(at.r + at.rs) - y0) }
}
export const slotAt = (board, c, r) => board.slots.find((s) => inside(s, c, r)) ?? null
export function emptyCells(board) {
  const out = []
  for (let r = 0; r < board.rows; r++) for (let c = 0; c < board.cols; c++) if (!slotAt(board, c, r)) out.push({ c, r, cs: 1, rs: 1 })
  return out
}

/* EDITS */
export const setSlot = (board, id, patch) => ({ ...board, slots: board.slots.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
export const removeSlot = (board, id) => ({ ...board, slots: board.slots.filter((s) => s.id !== id) })
export const newSlot = (widget, seed) => ({ widget, seed, locked: false, params: widgetParams(widget) })
export function addSlot(board, at, widget, seed) {
  const id = `s${board.slots.reduce((n, s) => Math.max(n, Number(s.id.slice(1)) || 0), 0) + 1}`
  return { id, board: { ...board, slots: [...board.slots, { id, ...newSlot(widget, seed), c: at.c, r: at.r, cs: 1, rs: 1 }] } }
}

/* what is left of `s` beside `at`: the largest of the four pieces, or null under all of it */
function cut(s, at) {
  const pieces = [
    { ...spot(s), cs: at.c - s.c },
    { ...spot(s), c: at.c + at.cs, cs: s.c + s.cs - at.c - at.cs },
    { ...spot(s), rs: at.r - s.r },
    { ...spot(s), r: at.r + at.rs, rs: s.r + s.rs - at.r - at.rs },
  ].filter((q) => q.cs > 0 && q.rs > 0)
  return pieces.sort((a, b) => b.cs * b.rs - a.cs * a.rs)[0] ?? null
}
/** a slot takes a place: the ones under it give way, one covered whole goes to an empty cell; with none it stays as it was */
export function placeSlot(board, id, to) {
  const cs = clamp(to.cs, 1, board.cols), rs = clamp(to.rs, 1, board.rows)
  const at = { c: clamp(to.c, 0, board.cols - cs), r: clamp(to.r, 0, board.rows - rs), cs, rs }
  const homeless = []
  const next = { ...board, slots: board.slots.map((s) => {
    if (s.id === id) return { ...s, ...at }
    if (!placed(s) || !meet(s, at)) return s
    const rest = cut(s, at)
    if (!rest) homeless.push(s.id)
    return { ...s, ...(rest ?? { c: -1, r: -1, cs: 1, rs: 1 }) }
  }) }
  const empty = emptyCells(next)
  if (homeless.length > empty.length) return board
  return homeless.reduce((b, other, i) => setSlot(b, other, empty[i]), next)
}
/** a slot dropped on a cell: it changes places with the slot there, or moves to the empty cell */
export function dropSlot(board, id, c, r) {
  const a = board.slots.find((s) => s.id === id), b = slotAt(board, c, r)
  if (!a || b?.id === id) return board
  if (b) return setSlot(setSlot(board, a.id, spot(b)), b.id, spot(a))
  const at = { c, r, cs: a.cs, rs: a.rs }
  const fits = c + a.cs <= board.cols && r + a.rs <= board.rows && !board.slots.some((s) => s.id !== id && placed(s) && meet(s, at))
  return setSlot(board, id, fits ? at : { c, r, cs: 1, rs: 1 })
}
/** a slot's place while its edge or corner (`handle`, N to NW) is dragged to a cell */
export function stretch(s, handle, c, r) {
  let l = s.c, t = s.r, e = s.c + s.cs, b = s.r + s.rs
  if (handle.includes('W')) l = Math.min(c, e - 1)
  if (handle.includes('E')) e = Math.max(c + 1, l + 1)
  if (handle.includes('N')) t = Math.min(r, b - 1)
  if (handle.includes('S')) b = Math.max(r + 1, t + 1)
  return { c: l, r: t, cs: e - l, rs: b - t }
}
/** the slots that are not locked change places, none left where it was; `rand` is a 0 to 1 generator */
export function shuffleSlots(board, rand) {
  const loose = board.slots.filter((s) => placed(s) && !s.locked)
  if (loose.length < 2) return board
  const places = loose.map(spot)
  for (let i = places.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * i)
    ;[places[i], places[j]] = [places[j], places[i]]
  }
  const to = new Map(loose.map((s, i) => [s.id, places[i]]))
  return { ...board, slots: board.slots.map((s) => (to.has(s.id) ? { ...s, ...to.get(s.id) } : s)) }
}

/** a board from its plan, a row of letters a row of cells: every letter is one slot, `widgets` names them */
export function boardFrom(plan, widgets) {
  const slots = Object.entries(widgets).map(([letter, [widget, params]], i) => {
    const r = plan.findIndex((row) => row.includes(letter)), c = plan[r].indexOf(letter)
    return {
      id: `s${i + 1}`, ...newSlot(widget, i * 7 + 3), params: widgetParams(widget, params), c, r,
      cs: plan[r].lastIndexOf(letter) - c + 1, rs: plan.filter((row) => row[c] === letter).length,
    }
  })
  return { cols: plan[0].length, rows: plan.length, slots }
}

export const DEFAULT_BOARD = boardFrom(['aabb', 'aabb', 'cccd', 'eeed', 'ffgg'], {
  a: ['radar'], b: ['waveform'], c: ['spectrum'], d: ['levels', { rows: 9, segments: 8 }], e: ['sequencer', { steps: 16, tracks: 4 }], f: ['reel'], g: ['map'],
})
export const WIDGET_OPTIONS = WIDGETS.map((w) => ({ value: w.id, label: w.label }))
export { widgetById, widgetParams }
