import { Children } from 'react'

/* LabeledControlSection: fxr's own rail section, a rail being fxr's to shape (plan 64). The DS's kolbox section carried
   line for line (kol-component LabeledControlSection, its kolbox branch: a 1 px rule at the top, a 40 high head with the
   `label` 16 in and its `end` actions, 4 to the rows, the rows inset 16 and 8 apart, 16 under them), with ONE change,
   his (2026-11-28, "rail padding missing above theme and type?"): a section with no head had its rows 5 under the rule
   and 16 over the next one. It now has the same 16 above its rows as under them.
   It keeps the DS's two class names, `kol-section--kolbox` and `kol-section-title--kolbox`, so the theme's own rules for
   the rule's colour, the title's type and the head's buttons still reach it; nothing here restyles a DS part.
   Same props: label, end, className, children (`variant` is accepted and ignored: this is the kolbox section). */
export default function LabeledControlSection({ label, end, className = '', children }) {
  const rows = Children.toArray(children)
  const open = rows.length > 0
  const head = Boolean(label || end)
  return (
    <section
      className={`kol-section--kolbox relative flex flex-col gap-1 ${!head && open ? 'pt-4' : 'pt-px'} ${open ? 'pb-4' : ''} before:absolute before:inset-x-0 before:top-0 before:h-px ${className}`}
      data-rail-section={label ?? ''}
    >
      {head && (
        <header className="flex h-10 items-center pr-2 pl-4">
          <h3 className="kol-section-title--kolbox min-w-0 flex-1 truncate">{label}</h3>
          {end && <span className="flex shrink-0 items-center gap-1">{end}</span>}
        </header>
      )}
      {open && <div className="flex flex-col gap-2 px-4 in-data-rail:[--kol-kolbox-row-cols:minmax(0,1fr)_minmax(0,1fr)_var(--kol-spacing-4)_var(--kol-spacing-4)]">{rows}</div>}
    </section>
  )
}
