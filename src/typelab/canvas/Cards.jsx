/* THE CARDS UNDER A LETTER (plan 83, Glyphs' way): the letter's (name, code point, side bearings, width), and beside it
 * the selection's (X, Y, width, height, the counts) or one point's (X, Y, ΔX and ΔY to the one before, the length L of
 * the segment between them). Screen pixels, placed by the canvas under the letter's dimensions. */

const n = (v) => Math.round(v)
const Cell = ({ k, v }) => <span className="flex gap-1"><span className="text-oq-64">{k}</span><span data-v={k}>{v}</span></span>

export function Card({ children, ...rest }) {
  return <div className="pointer-events-none flex flex-col gap-0.5 rounded-sm bg-ui-field px-2 py-1.5 font-mono text-[11px] leading-4 text-surface-on-primary" {...rest}>{children}</div>
}

export const codeOf = (ch) => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`

export function LetterCard({ ch, lsb, rsb, width }) {
  return (
    <Card data-letter-card={ch}>
      <span className="flex gap-2"><span data-v="name">{ch}</span><span className="text-oq-64" data-v="code">{codeOf(ch)}</span></span>
      <span className="flex gap-3"><Cell k="LSB" v={n(lsb)} /><Cell k="RSB" v={n(rsb)} /><Cell k="W" v={n(width)} /></span>
    </Card>
  )
}

export function SelectionCard({ box, points, paths }) {
  return (
    <Card data-selection-card>
      <span className="flex gap-3"><Cell k="X" v={n(box.x0)} /><Cell k="Y" v={n(box.y0)} /></span>
      <span className="flex gap-3"><Cell k="W" v={n(box.x1 - box.x0)} /><Cell k="H" v={n(box.y1 - box.y0)} /></span>
      <span data-v="counts">{points} {points === 1 ? 'point' : 'points'}, {paths} {paths === 1 ? 'path' : 'paths'}</span>
    </Card>
  )
}

export function PointCard({ node, prev }) {
  const dx = prev ? node.x - prev.x : 0, dy = prev ? node.y - prev.y : 0
  return (
    <Card data-point-card>
      <span className="flex gap-3"><Cell k="X" v={n(node.x)} /><Cell k="Y" v={n(node.y)} /></span>
      <span className="flex gap-3"><Cell k="ΔX" v={n(dx)} /><Cell k="ΔY" v={n(dy)} /><Cell k="L" v={n(Math.hypot(dx, dy))} /></span>
    </Card>
  )
}
