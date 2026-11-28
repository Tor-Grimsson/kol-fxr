import { useState } from 'react'
import { loopsOf, toggleRegion } from './regions.js'

/* PAINT (plan 58 W5.1), the overlay's part: with the Paint tool every area the path's line encloses can be pressed.
   A press fills it with the path's fill colour (a path with no fill takes a light grey); a press on a filled area
   clears it. One press, one undo entry. Drawn inside the overlay's layer-local group. */
const FALLBACK = '#D9D9D9'

export default function PaintLayer({ layer, local, updateLayer, beginTransaction, commitTransaction }) {
  const [over, setOver] = useState(null)
  const loops = loopsOf(layer.nodes, !!layer.closed)
  const press = (e) => {
    e.preventDefault(); e.stopPropagation()
    const p = local(e)
    const next = toggleRegion(layer, p.x, p.y, layer.color ?? FALLBACK)
    if (!next) return
    beginTransaction()
    updateLayer(layer.id, { regions: next })
    commitTransaction()
  }
  /* largest first, so a small area inside a big one is on top and takes its own press */
  return [...loops].reverse().map((l, i) => (
    <path key={i} d={l.d}
      fill={over === i ? 'color-mix(in srgb, var(--kol-accent-primary) 24%, transparent)' : 'transparent'}
      stroke="none" style={{ pointerEvents: 'all', cursor: 'crosshair' }}
      onMouseEnter={() => setOver(i)} onMouseLeave={() => setOver((o) => (o === i ? null : o))}
      onMouseDown={press} data-vector-region={i} />
  ))
}
