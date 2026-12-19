/* A string drawn by the engine as one SVG, sized to its ink box —
 * Home's card covers and Glyph's preview strip (plan 06, 3.3 and 6.2). */

import { useMemo } from 'react'
import { layoutText } from './layout.js'

export default function Specimen({ text, params, locks = {}, overrides = {}, own, kern, className = '', ...rest }) {
  const layout = useMemo(() => layoutText(text, params, locks, overrides, own, kern), [text, params, locks, overrides, own, kern])
  const items = layout.lines.flatMap((l) => l.items)
  const w = Math.max(1, ...layout.lines.map((l) => l.width))
  const top = params.ascender
  const bottom = layout.lines[layout.lines.length - 1].y + params.descender
  return (
    <svg viewBox={`0 ${-top} ${w} ${top - bottom}`} className={className} fill="currentColor" {...rest}>
      <g transform="scale(1 -1)">
        {items.map((it) => it.kind === 'glyph' && <path key={it.i} d={it.glyph.d} transform={`translate(${it.x} ${it.y})`} />)}
      </g>
    </svg>
  )
}
