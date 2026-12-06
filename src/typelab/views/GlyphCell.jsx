/* A GLYPH'S CELL (plan 91 12.9, 12.10, 12.12): the drawn glyph large with its name under it, as Glyphs' Font view and
   its edit view's left bar draw one. Sizes are Glyphs', measured from his screenshots (the table in plan 91 12.10):
   `cap` the glyph's cap height in px (the whole em is drawn at that scale, the glyph's own advance wide), the name 10
   in the UI sans, a long name cut in the middle. The selected cell is a filled block; a colour label fills the cell.
   The glyph is filled, never stroked. */

/* Glyphs cuts a long name in its middle ("Acir...mflex"); `max` characters in all */
export const midCut = (s, max) => (s.length <= max ? s : `${s.slice(0, Math.ceil((max - 1) / 2))}…${s.slice(s.length - Math.floor((max - 1) / 2))}`)

export function GlyphArt({ d, advance, params, cap }) {
  const k = cap / params.capHeight
  const h = (params.ascender - params.descender) * k
  const w = Math.max(advance, 1) * k
  return (
    <svg width={w} height={h} viewBox={`0 ${-params.ascender} ${Math.max(advance, 1)} ${params.ascender - params.descender}`} className="block shrink-0 overflow-visible" aria-hidden>
      <path d={d} transform="scale(1 -1)" fill="currentColor" fillRule="nonzero" stroke="none" />
    </svg>
  )
}

/* THE SELECTED CELL (audit 2026-12-03, 12.10, 12.12): Glyphs' is a solid block with the glyph and its name in the full
   ink (image 54: 54.7 by 62.7, radius 4, the ink white on the fill). Glyphs fills it with its accent; fxr's is a neutral
   block, the strongest neutral fill short of the ink (fg 24), the ink full */
export const SELECTED = 'bg-(--kol-fg-24) text-text'

/* THE COLOUR LABELS (plan 94 3.3): Glyphs' 12 in Glyphs' order, each kept in the file by its key. KOL's palette holds 8
   of them (teal stands for light blue, blue for dark blue, neutral for charcoal) and its green-light is light green;
   brown, magenta and light gray are KOL's palette keys since kol-theme 0.255.0, Glyphs' own values (plan 95 3.4) */
export const LABELS = ['red', 'orange', 'brown', 'yellow', 'light-green', 'green', 'teal', 'blue', 'purple', 'magenta', 'light-gray', 'neutral']
const OWN = { 'light-green': 'var(--kol-palette-green-light)' }
export const labelFill = (k) => OWN[k] ?? `var(--kol-palette-${k})`

/* tile: { c, d, advance, name }; `label` a palette key (the cell's fill); `selected` the filled block */
export default function GlyphCell({ tile, params, cap, name: nameMax, selected, label, className = '', style, ...rest }) {
  return (
    <button type="button" data-glyph-cell={tile.c} data-selected={selected || undefined} data-label={label || undefined} title={tile.name} {...rest}
      style={{ ...(label && !selected && { backgroundColor: labelFill(label) }), ...style }}
      className={`relative flex flex-col items-center justify-end overflow-hidden rounded-[4px] pb-1 text-text outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent ${selected ? SELECTED : label ? '' : 'hover:bg-hover'} ${className}`}>
      <span className="flex min-h-0 flex-1 items-center justify-center">
        {/* a glyph with no shape yet leaves its cell empty, as Glyphs does */}
        {tile.d ? <GlyphArt d={tile.d} advance={tile.advance} params={params} cap={cap} /> : <span data-cell-empty />}
      </span>
      <span className="w-full truncate px-0.5 text-center font-sans text-[10px] leading-3 font-normal" data-cell-name>{midCut(tile.name, nameMax)}</span>
    </button>
  )
}
