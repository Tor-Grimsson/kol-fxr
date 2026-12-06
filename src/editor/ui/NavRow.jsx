import { IconLoader } from '@kolkrabbi/kol-icons'
import Icon from './Icon.jsx'

/* NavRow: fxr's own navigation row (the user, 2026-11-28: "WHY wouldnt we OWN OUR OWN NAVIGATION"). Home's rail drew
   KOL's TreeRow, a tree's row, whose selected look is the same field fill as its hover, so the place on screen read as a
   hover that was stuck. His ruling (2026-11-28, "remove the fucking STATE on RECENTS") took the place's mark away; his
   ruling 2026-12-04 (plan 93 2.1, "I am in RECENTS indicated by the BLUE ACTIVE STATE in the rail") puts Figma's back:
   in Home's rail (`sm`) the row of the place on screen takes Figma's lit fill (his picture 05: 59 67 94,
   `--fxr-accent-selected`), a colour of its own, never the hover's (fg-04). In the other sizes `selected` only sets
   aria-current. `lit`: files are being dragged over it (the field fill).
   Every list you go somewhere from draws it (plan 64 1.1); the trees draw KOL's TreeRow `list`.
   size: the box of the TreeRow size the list drew (kolbox's ListRow): xs 24 (the 16 glyph 8 in, 8 to the label; the
   selected label in the heading weight), sm 28 (the 18 glyph 6 in, 10 to the label, muted at rest; Home's rail), md 30
   (16, 6 in, 8), lg 40 (20, 12 in, 12; 16 / 22 in the muted ink). Type 11 / 16 (text-row), radius 4. Hover fills when
   enabled (md, lg and links always).
   `iconColor`: the glyph drawn in that colour (a folder's own, plan 77 2.3). `count`: the meta role at the right; `trailing`: nodes after it. `href`: the row is a link through `linkComponent` (a
   router's Link, given `to`; else an anchor). Other props land on the row (data-*, onDoubleClick, onContextMenu, title). */
const SIZE = {
  xs: { row: 'h-6 gap-2 pl-2', icon: 16 },
  /* Home's rail, on Figma's own file-browser row (read in Chrome's dev tools, 2026-11-28): a 28 pill in a 32 pitch, the
     glyph's 24 box 12 in from the rail and the label 8 after it (44), the glyph in the full ink, 11 / 16 at 450,
     antialiased. Our 18 glyph sits centred where that 24 box is: 7 in from the pill, 11 to the label. */
  sm: { row: 'h-7 gap-[11px] pl-[7px] antialiased', icon: 18 },
  md: { row: 'h-7.5 gap-2 pl-[6px]', icon: 16 },
  lg: { row: 'h-10 gap-3 pl-3', icon: 20 },
}
const FOCUS = 'outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent'

export default function NavRow({ size = 'sm', icon, iconColor, label, selected = false, lit = false, disabled = false, onClick, count, trailing, href, linkComponent: Link = 'a', expanded, onToggle, className = '', ...rest }) {
  const Tag = href != null ? Link : 'button'
  const own = href != null ? (Link === 'a' ? { href } : { to: href }) : { type: 'button', disabled }
  const v = SIZE[size] ?? SIZE.sm
  const lg = size === 'lg'
  const type = lg ? 'text-[16px] leading-[22px] [font-weight:var(--kol-kolbox-label-weight,500)]' : 'text-row'
  const ink = lg ? 'text-muted hover:text-text' : 'text-text'
  const here = selected && size === 'sm'
  const hover = here ? 'bg-(--fxr-accent-selected)' : lg || size === 'md' || href != null ? 'hover:bg-hover' : 'enabled:hover:bg-hover'
  return (
    <Tag {...own} aria-current={selected || undefined} onClick={onClick} data-nav-row
      className={`relative flex w-full min-h-(--kol-kolbox-ctl) min-w-0 shrink-0 items-center rounded-control pr-2 text-left ${v.row} ${type} ${ink} ${hover} ${FOCUS} disabled:opacity-40 ${lit && !here ? 'bg-field' : ''} ${className}`.trim()} {...rest}>
      {icon && (iconColor ? <span className="flex" style={{ color: iconColor }}><Icon name={icon} size={v.icon} /></span> : <Icon name={icon} size={v.icon} />)}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count != null && <span className="shrink-0 font-mono text-meta text-muted tabular-nums">{count}</span>}
      {trailing}
    </Tag>
  )
}
