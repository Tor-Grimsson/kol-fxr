/* THE FONT TAB (plan 91 12.9): the font's overview, as Glyphs' Font view. Every glyph as a cell in the font's order,
   the drawn glyph large with its name under it, a cell taking its colour label as its fill, the selected cell the
   filled block. A press selects a cell, a double press opens a new edit tab holding its glyph (his ruling 2). Under the
   grid: add and remove at the left, the count in the middle ("1 selected 207/207 glyphs"), the cells' size at the
   right. Measured from Glyphs (12.10's table, 1 point to 1 px): the cell 92 by 90 at the default size, the cells
   touching, the glyph's cap 45, the name 10. No run of wide glyphs: fxr's font has no ligatures. */
import { Button, Slider } from '@kolkrabbi/kol-component'
import { GlyphCell } from '@kolkrabbi/kol-component'

export default function FontView({ shown, total, tiles, params, labels, selected, onSelect, onOpen, size, onSize, onAdd, onRemove }) {
  const w = Math.round(92 * size), h = Math.round(90 * size)
  return (
    <div className="absolute inset-0 flex flex-col" data-font-view>
      <div className="min-h-0 flex-1 overflow-y-auto" data-font-grid>
        <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fill, ${w}px)` }}>
          {shown.map((g) => (
            <GlyphCell key={g.char} tile={tiles[g.char]} params={params} cap={45 * size} name={Math.max(6, Math.round(16 * size))} selected={g.char === selected} label={labels[g.char]}
              onClick={() => onSelect(g.char)} onDoubleClick={() => onOpen(g.char)} style={{ height: h }} />
          ))}
        </div>
      </div>
      <div className="relative flex h-10 shrink-0 items-center gap-1 px-3" data-font-foot>
        <Button variant="kolbox" iconOnly="plus" aria-label="Add a glyph" onClick={onAdd} />
        <Button variant="kolbox" iconOnly="minus" aria-label="Remove the glyph" onClick={onRemove ?? undefined} disabled={!onRemove} />
        <span className="pointer-events-none absolute inset-x-0 text-center font-sans text-[11px] leading-4 text-surface-on-primary" data-font-count>{selected ? 1 : 0} selected {shown.length}/{total} glyphs</span>
        <span className="ml-auto w-24"><Slider variant="kolbox" aria-label="Cell size" min={0.5} max={2} step={0.05} value={size} onChange={onSize} readout="none" /></span>
      </div>
    </div>
  )
}
