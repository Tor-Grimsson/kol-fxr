import { forwardRef } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { Tooltip } from '@kolkrabbi/kol-component'

/* TileButton: fxr's icon button at the ONE size (the user, 2026-11-28: "use this goddamn size everwhere ?! why are we
   all over the place"): the split button's main half (ui/SplitButton.jsx, Figma's own): 32 by 32, corners 5, no fill at
   rest, the field fill on hover. The glyph's box is 18 by default: our icons fill their boxes, Figma's sit about 14 high
   inside a 24 box (its File glyph reads 10 by 14 in dev tools), and ours at 18 draw 14 to 15 high. The line is kolbox's
   1 px at any size (`kol-kolbox-icon`), as Figma's. `glyph`: the icon's box, set so the DRAWN glyph is the right size (a
   chevron takes 12: ours is drawn the full height of its box).
   `active`: its menu is open, or it is the one picked: the selected tile (kolbox.css --fxr-accent-selected and
   --fxr-accent-on-selected), as Figma's logo while its menu is open.
   `filled`: the field fill is its ground at rest, not only its hover (his, 2026-11-28: "just 'on' as background"), for
   a control that floats over a picture (the landing); its hover is one step stronger.
   `join`: 'left' or 'right' keeps the corners only on that outer side, for two tiles standing 1 apart as one control
   (the landing's arrows). `label`: its name (tooltip and aria-label). The ref is the button's. */
const CORNERS = { left: 'rounded-l-[5px]', right: 'rounded-r-[5px]' }
const TileButton = forwardRef(function TileButton({ icon, label, onClick, join, glyph = 18, active = false, filled = false, className = '', ...rest }, ref) {
  return (
    <Tooltip variant="kolbox" asChild label={label}>
      <button ref={ref} type="button" aria-label={label} onClick={onClick} data-tile-button
        className={`flex size-8 shrink-0 items-center justify-center outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent ${active ? 'bg-(--fxr-accent-selected) text-(--fxr-accent-on-selected)' : filled ? 'bg-field text-text hover:bg-(--kol-fg-12)' : 'text-text hover:bg-field'} ${CORNERS[join] ?? 'rounded-[5px]'} ${className}`.trim()} {...rest}>
        <IconLoader name={icon} size={glyph} className="kol-kolbox-icon" />
      </button>
    </Tooltip>
  )
})
export default TileButton
