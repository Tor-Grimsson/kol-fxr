import { useRef, useState } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { Menu, Tooltip } from '@kolkrabbi/kol-component'

/* SplitButton: fxr's own split button, the kind the DS does not have (the user, 2026-11-28: "this is a BEAST of a split
   button.. this is what I want", on Figma's Present button). Built from that button as it reads in Chrome's dev tools:
   the main half 32 by 32, corners 5 on its outer side, its glyph at 18 (ours at 18 draws the 14 or so Figma's
   draws inside its 24 box); the arrow half 16 by 32, corners 5 on its outer
   side; 1 apart. At rest neither has a fill. A hover on either half fills BOTH (the field fill). While its menu is open
   the arrow half wears the selected tile (kolbox.css --fxr-accent-selected and --fxr-accent-on-selected) and the main
   half has no fill. The menu is the DS's base Menu, under the arrow.
   shift: px to the right, for a glyph that reads off-centre (Figma sets its play 1 right of centre).
   glyph: the icon's box; set it so the DRAWN glyph is Figma's size. Figma's Present glyph, read in dev tools
   (2026-11-28), is drawn 14 by 16 in the 32 tile with a 1 px line; its chevron 6 by 3.5. Our icons fill their boxes by
   different amounts (the play is drawn 10.5 by 12 of its 24), so the play takes a 32 box to draw 14 by 16. The line is
   kolbox's 1 px at any size (`kol-kolbox-icon`), or a bigger box would thicken it.
   icon, label: the main half's glyph and its name (tooltip and aria-label); onClick: its press.
   menuLabel: the arrow half's name; groups: the Menu's groups (rows { label, icon?, check?, shortcut?, submenu?, run }). */
const HALF = 'flex h-8 shrink-0 items-center justify-center outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent'
export default function SplitButton({ icon, glyph = 18, shift = 0, filled = false, label, onClick, menuLabel = 'More', groups = [], className = '', ...rest }) {
  /* `filled`: the field fill is both halves' ground at rest (his, 2026-11-28: "just 'on' as background"); a hover on
     either half takes both one step stronger */
  const ground = filled ? 'bg-field group-hover/split:bg-(--kol-fg-12)' : 'group-hover/split:bg-field'
  const arrow = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <div className={`group/split inline-flex shrink-0 gap-px ${className}`.trim()} data-split-button {...rest}>
      {/* neither half names itself while the menu is open (plan 77 W9): the menu is what is read then */}
      <Tooltip variant="kolbox" asChild label={label}>
        <button type="button" aria-label={label} onClick={onClick} data-split-main
          className={`${HALF} w-8 rounded-l-[5px] text-text ${open ? (filled ? 'bg-field' : '') : ground}`}>
          <IconLoader name={icon} size={glyph} className="kol-kolbox-icon" style={shift ? { transform: `translateX(${shift}px)` } : undefined} />
        </button>
      </Tooltip>
      <Tooltip variant="kolbox" asChild label={menuLabel}>
        <button ref={arrow} type="button" aria-label={menuLabel} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-split-arrow
          className={`${HALF} w-4 rounded-r-[5px] ${open ? 'bg-(--fxr-accent-selected) text-(--fxr-accent-on-selected)' : `text-text ${ground}`}`}>
          {/* Figma's small chevron (his, 2026-11-28: "it shoudl be much smaller"): drawn 6 by 3 with the 1 px line */}
          <IconLoader name="chevron-down" size={8} className="kol-kolbox-icon" />
        </button>
      </Tooltip>
      <Menu variant="kolbox" aria-label={menuLabel} anchor={arrow} open={open} onClose={() => setOpen(false)} onSelect={(r) => r.run?.()} groups={groups} />
    </div>
  )
}
