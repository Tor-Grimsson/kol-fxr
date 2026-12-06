import { Children, useState } from 'react'
import Icon from '../ui/Icon.jsx'

/* LabeledControlSection: fxr's own rail section, a rail being fxr's to shape (plan 64). The DS's kolbox section carried
   line for line (kol-component LabeledControlSection, its kolbox branch: a 1 px rule at the top, a 40 high head with the
   `label` 16 in and its `end` actions, 4 to the rows, the rows inset 16 and 8 apart, 16 under them), with ONE change,
   his (2026-11-28, "rail padding missing above theme and type?"): a section with no head had its rows 5 under the rule
   and 16 over the next one. It now has the same 16 above its rows as under them.
   It keeps the DS's two class names, `kol-section--kolbox` and `kol-section-title--kolbox`, so the theme's own rules for
   the rule's colour, the title's type and the head's buttons still reach it; nothing here restyles a DS part.
   Same props: label, end, className, children (`variant` is accepted and ignored: this is the kolbox section).
   `collapsible` (plan 91 6.2, Figma's Pages and Layers heads): a press on the head collapses the section to its head and a
   second expands it; pointing at the head shows the chevron in the 16 gutter left of the title, its middle 8 from the
   rail's edge (9 left of the title's ink, measured from his shot), its glyph 6 for Figma's 5.5 by 3.5 ink (KOL's chevron draws
   an 8, 7 wide), at rest none, so the title never moves. The
   collapsed section carries `data-collapsed` (SectionSplit.jsx lets it go to its head's height). */
export default function LabeledControlSection({ label, end, collapsible = false, className = '', children }) {
  const rows = Children.toArray(children)
  const [collapsed, setCollapsed] = useState(false)
  const hasRows = rows.length > 0
  const canCollapse = collapsible && hasRows
  const open = hasRows && !(canCollapse && collapsed)
  const head = Boolean(label || end)
  const toggle = () => setCollapsed((c) => !c)
  return (
    <section
      className={`kol-section--kolbox relative flex flex-col gap-1 ${!head && open ? 'pt-4' : 'pt-px'} ${open ? 'pb-4' : ''} before:absolute before:inset-x-0 before:top-0 before:h-px ${className}`}
      data-rail-section={label ?? ''}
      data-collapsed={(canCollapse && collapsed) || undefined}
    >
      {head && (
        <header data-rail-head className={`group/head relative flex h-10 items-center pr-2 pl-4 ${canCollapse ? 'cursor-default' : ''}`} onClick={canCollapse ? toggle : undefined}>
          {canCollapse && (
            <button type="button" aria-label={label} aria-expanded={open} onClick={(e) => { e.stopPropagation(); toggle() }}
              className="absolute top-1/2 left-0.5 flex size-3 -translate-y-1/2 items-center justify-center text-oq-48 opacity-0 outline-none [&_svg]:size-1.5! group-hover/head:opacity-100 focus-visible:opacity-100"
              data-section-chevron>
              <Icon name="chevron-down" className={open ? '' : '-rotate-90'} />
            </button>
          )}
          {/* plan 91 5.1 and 6.1: the title at KOL's title weight (550). The audit 2026-12-03 re-measured his shots with the
              app drawn antialiased, as Figma on a Mac: "Position" and "Layers" read 550's ink exactly; the 450 set here
              before was matched under Chrome's default smoothing, which draws every stem heavier. A section with nothing
              in it reads oq-72 in the right rail, as Figma dims an empty Fill, Stroke or Effects */}
          <h3 className={`kol-section-title--kolbox min-w-0 flex-1 truncate ${hasRows ? '' : 'in-data-[rail=right]:text-(--kol-oq-72)'}`}>{label}</h3>
          {end && <span className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>{end}</span>}
        </header>
      )}
      {/* the rows 16 in and 8 from the right, two fields and one 24 icon column (plan 91 5.1, Figma's 88, 88, 24 in the
          240 rail); a row with two icons takes its columns in kolbox.css (plan 91 block) */}
      {open && <div className="flex flex-col gap-2 pr-2 pl-4 in-data-rail:[--kol-kolbox-row-cols:minmax(0,1fr)_minmax(0,1fr)_var(--kol-spacing-6)]">{rows}</div>}
    </section>
  )
}
