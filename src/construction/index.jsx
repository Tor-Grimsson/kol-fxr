import { createContext, useContext } from 'react'

/* ONE CONSTRUCTION STYLE (plan 73 1.1, 2026-11-29). The six marks of the Atlas lockup sheet (Figma `❖ library--atlas`,
   node 1182:45214 "Lockup structure"), and nothing else: Form, FrameLine, Guide, Anchor, Dimension, UnitBlock. Every
   number is the sheet's, read off the node by the lead (_tmp/2026-11-29-plan73/atlas-measures.md). Each mark is SVG,
   drawn in the drawing's own units, but its line widths, dashes, anchor, ticks and numbers are screen pixels whatever
   the zoom: the drawing says how many screen pixels one of its units is through <ConstructionScale value={k}>.
   Colours are the roles in src/editor/kolbox.css (--color-construction-*), Light and Dark. Every element carries
   `data-mark` with its kind, so a screen can count what it draws. Other props pass through to the mark's root. */

/* screen pixels per drawing unit (1 when the drawing is shown at its own size) */
export const ConstructionScale = createContext(1)
const useK = () => useContext(ConstructionScale) || 1

const LINE = 'var(--color-construction-line)'
const GUIDE = 'var(--color-construction-guide)'
const ACCENT = 'var(--color-construction-accent)'
const GROUND = 'var(--color-construction-ground)'
const FORM = 'var(--color-construction-form)'
/* the number's face: fxr's mono at 14, regular (the sheet's DM Mono is the one named difference) */
const NUMBER = { fontFamily: 'var(--font-mono)', fontWeight: 400 }

/* A line's stroke lies on its left as it runs (in screen terms, y down), as the sheet's export draws it: a level line
   run left to right sits above its y, an upright one run downward right of its x, so a line on a whole unit is one
   crisp pixel. `w` is the stroke in screen pixels, `k` the scale. A path `d` is drawn as given. */
const onLeft = (x1, y1, x2, y2, w, k) => {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, o = w / 2 / k, nx = (y2 - y1) / len * o, ny = -(x2 - x1) / len * o
  return `M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}`
}
const seg = (d, x1, y1, x2, y2, w, k) => d ?? onLeft(x1, y1, x2, y2, w, k)

/* the shape itself: solid ink, no outline */
export function Form({ d, fillRule, ...rest }) {
  return <path data-mark="form" d={d} fill={FORM} fillRule={fillRule} stroke="none" {...rest} />
}

/* a thin solid grey line that runs past the form to the drawing's edge: the box and the type lines.
   A line from (x1, y1) to (x2, y2), 1 px on its left as it runs, or any path `d`, centred on it. */
export function FrameLine({ d, x1, y1, x2, y2, ...rest }) {
  const k = useK()
  return <path data-mark="frame" d={seg(d, x1, y1, x2, y2, 1, k)} fill="none" stroke={LINE} strokeWidth={1} vectorEffect="non-scaling-stroke" {...rest} />
}

/* the same weight, dashed 3 on 4, stopping at the frame: what the form is built on inside its box (a dash on a line that does not scale is read in screen pixels) */
export function Guide({ d, x1, y1, x2, y2, ...rest }) {
  const k = useK()
  return <path data-mark="guide" d={seg(d, x1, y1, x2, y2, 1, k)} fill="none" stroke={GUIDE} strokeWidth={1} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" {...rest} />
}

/* a hollow circle 7 across, centred where a guide or a frame line meets another: filled with the ground, a 1 line
   inside its edge (so the line's middle is at 3). `corner` draws it as a square of the same 7 (Type's corner knots) */
export function Anchor({ x, y, corner = false, ...rest }) {
  const k = useK()
  if (corner) return <rect data-mark="anchor" x={x - 3 / k} y={y - 3 / k} width={6 / k} height={6 / k} fill={GROUND} stroke={GUIDE} strokeWidth={1} vectorEffect="non-scaling-stroke" {...rest} />
  return <circle data-mark="anchor" cx={x} cy={y} r={3 / k} fill={GROUND} stroke={GUIDE} strokeWidth={1} vectorEffect="non-scaling-stroke" {...rest} />
}

/* a span from (x1, y1) to (x2, y2) in the accent, 1.5, a tick 10 long square to it at each end, and its number 6
   beyond the line, middle on the span's middle. `side` 1 sets the number to the span's right (or below a level span),
   -1 to its left (or above). Two more forms the Tuner's board needs (plan 73 3.1): a span given as a path `d` (an
   angle's arc: no ticks), its number at `at` [x, y]; and a number alone at `at` (a corner's angle, a ladder's rung),
   set from that point as the engine placed its label (`anchor` start, middle or end; on its baseline). */
export function Dimension({ x1, y1, x2, y2, d, at, anchor = 'start', n, side = 1, ...rest }) {
  const k = useK()
  if (d != null || x1 == null) {
    return (
      <g data-mark="dimension" {...rest}>
        {d != null && <path d={d} fill="none" stroke={ACCENT} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
        {n != null && at && <text x={at[0]} y={at[1]} fill={ACCENT} fontSize={14 / k} style={NUMBER} textAnchor={anchor} xmlSpace="preserve">{n}</text>}
      </g>
    )
  }
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, t = 5 / k
  const px = -dy / len, py = dx / len, upright = Math.abs(dy) >= Math.abs(dx)
  const tick = (x, y) => onLeft(x + px * t, y + py * t, x - px * t, y - py * t, 1.5, k)
  const mx = (x1 + x2) / 2 + (upright ? side * 6 / k : 0), my = (y1 + y2) / 2 + (upright ? 0 : side * 6 / k)
  return (
    <g data-mark="dimension" {...rest}>
      <path d={onLeft(x1, y1, x2, y2, 1.5, k) + tick(x1, y1) + tick(x2, y2)} fill="none" stroke={ACCENT} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      {n != null && (
        <text x={mx} y={my} fill={ACCENT} fontSize={14 / k} style={NUMBER} dominantBaseline={upright ? 'central' : side > 0 ? 'hanging' : 'auto'}
          textAnchor={upright ? (side > 0 ? 'start' : 'end') : 'middle'}>{n}</text>
      )}
    </g>
  )
}

/* a tinted block of the accent with its number: a clear space (the accent filled and lined 1 inside its edge, the
   whole block at 14%, the number centred in it) or, with `gap`, a gap (the accent at 6%, no line, the number under it).
   `nAt` [x, y] and `nAnchor` set the number elsewhere (beside the block, where a control covers its middle) */
export function UnitBlock({ x, y, w, h, n, gap = false, nAt, nAnchor = 'middle', ...rest }) {
  const k = useK(), i = 0.5 / k
  return (
    <g data-mark="unit" {...rest}>
      {gap
        ? <rect x={x} y={y} width={w} height={h} fill={ACCENT} fillOpacity={0.06} stroke="none" />
        : <rect x={x + i} y={y + i} width={w - 2 * i} height={h - 2 * i} fill={ACCENT} stroke={ACCENT} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.14} />}
      {n != null && (
        <text x={nAt ? nAt[0] : x + w / 2} y={nAt ? nAt[1] : gap ? y + h + 27 / k : y + h / 2} fill={ACCENT} fontSize={14 / k} style={NUMBER} dominantBaseline="central" textAnchor={nAt ? nAnchor : 'middle'}>{n}</text>
      )}
    </g>
  )
}
