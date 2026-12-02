import { forwardRef } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { Tooltip } from '@kolkrabbi/kol-component'

/* RailSwitcher: fxr's own icon strip, the narrow Rail at the far left that switches spaces (plan 64 1.2). Copied from
   KOL's RailSwitcher (kol-component organisms/RailSwitcher.jsx, kolbox, already all utilities), so its look is fxr's to
   change. One change from it, his (2026-11-28, "its a fuckign HOVER STATES", then his reference of Figma's own strip): the
   screen shown is a filled 32 tile in Figma's own selected colours, never the accent at full strength. Read from Figma's
   strip in Chrome's dev tools (2026-11-28): in dark the tile is an opaque #394360 and its glyph #7cc4f8 (brand #0c8ce9);
   in light #e5f4ff and #007be5. Both sit in fxr's sheet beside its accents (kolbox.css, --fxr-accent-selected and
   --fxr-accent-on-selected). A hovered tile is the light grey fill (fg-04). The mark
   wears the same selected tile while its menu is open, as Figma's logo does.
   Top to bottom: the mark (it opens the host's main menu), a divider, the spaces, and the foot rows at the bottom. 48
   wide plus its 1 edge line (49), the mark a 32 square at 8 in and 8 down (4 padding round its glyph); the divider 16 by
   1 under it. Each space is a 48 by 40 row, the full width, the rows touching; its hover a 32 tile centred in it.
   variant: kolbox, the one look (kept so the DS's props stay); markIcon, markLabel (its tooltip and name, default "Main menu"), markOpen (the menu is open), onMark;
   items: the spaces [{ value, icon, label }]; foot: the rows at the foot [{ value?, icon, label, onClick? }];
   value: the current space's value (marked); onSelect: called with the pressed row (a space, or a foot row without its
   own onClick). The mark's element is the forwarded ref, so a host anchors its menu on it. */
const tile = 'inline-flex size-8 items-center justify-center rounded-track'
/* the selected tile's glyph and its fill: Figma's own two values (kolbox.css) */
const SOFT = 'text-(--fxr-accent-on-selected)'
const TILE = 'bg-(--fxr-accent-selected)'
const rowCls = 'group relative flex h-10 w-12 shrink-0 items-center justify-center gap-0.5 py-1'
const focus = 'outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-accent'

function Row({ row, lit, onSelect }) {
  return (
    <Tooltip variant="kolbox" asChild label={row.label}>
      <button type="button" aria-label={row.label} aria-current={lit ? 'page' : undefined} data-space={row.value}
        onClick={() => (row.onClick ? row.onClick() : onSelect?.(row))}
        className={`${rowCls} ${focus}`}>
        <span className={`${tile} ${lit ? `${TILE} ${SOFT}` : 'text-text group-hover:bg-hover'}`}><IconLoader name={row.icon} size={18} /></span>
      </button>
    </Tooltip>
  )
}

const RailSwitcher = forwardRef(function RailSwitcher({ variant: _variant = 'kolbox', markIcon = 'wave', markLabel = 'Main menu', markOpen = false, onMark, items = [], foot = [], value, onSelect, className = '', ...rest }, ref) {
  return (
    <nav aria-label="Spaces" data-rail-switcher="kolbox"
      className={`relative flex h-full w-(--kol-kolbox-rail-w-collapsed) shrink-0 flex-col items-start bg-panel pt-2 pb-1 after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-(--kol-kolbox-line) ${className}`.trim()} {...rest}>
      <Tooltip variant="kolbox" asChild label={markLabel}>
        <button ref={ref} type="button" aria-label={markLabel} aria-haspopup="menu" aria-expanded={markOpen} onClick={onMark} data-mark
          className={`${tile} ml-2 shrink-0 p-1 ${markOpen ? `${TILE} ${SOFT}` : 'text-text hover:bg-hover'} ${focus}`}>
          <IconLoader name={markIcon} size={18} />
        </button>
      </Tooltip>
      <span aria-hidden className="mx-4 mt-2 mb-[7px] h-px w-4 shrink-0 bg-(--kol-kolbox-line)" data-rail-switcher-divider />
      <div className="flex flex-col">{items.map((r) => <Row key={r.value} row={r} lit={r.value === value} onSelect={onSelect} />)}</div>
      {foot.length > 0 && <div className="mt-auto flex flex-col">{foot.map((r) => <Row key={r.value ?? r.label} row={r} lit={r.value != null && r.value === value} onSelect={onSelect} />)}</div>}
    </nav>
  )
})

export default RailSwitcher
