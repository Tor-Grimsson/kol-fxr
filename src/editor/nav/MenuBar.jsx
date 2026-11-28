import { useRef, useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'

/* MenuBar: fxr's own menu bar, the writer's (plan 64 1.4). Copied from KOL's MenuBar (kol-shell MenuBar.jsx, its kolbox
   branch; the bar, capsule and folio looks are KOL's others), with its kolbox look (kol-theme `.kol-menubar--kolbox`
   and its trigger) rewritten as utilities on kolbox's tokens. The top rail's 56 on the panel fill, 16 in, the rails'
   line under it; each trigger the kolbox control height, 8 in, radius 4, the label type in the ink, the field fill on
   hover and while its list is open, the accent's focus line. The lists are `Menu variant="kolbox"` dropped from their
   trigger; once one is open, pointing at another opens it; Escape or a press outside closes. `menus` `[{ label, items }]`
   (Menu's rows) and `children` at the far right. */
export default function MenuBar({ menus = [], children }) {
  const [open, setOpen] = useState(null)
  const refs = useRef({})
  const current = menus.find((m) => m.label === open)
  return (
    <nav aria-label="Menu bar" className="flex h-14 shrink-0 items-center border-b border-border bg-panel px-4">
      {menus.map(({ label }) => (
        <button key={label} ref={(el) => { refs.current[label] = el }} type="button" aria-haspopup="menu" aria-expanded={open === label}
          onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((o) => (o === label ? null : label))} onPointerEnter={() => { if (open && open !== label) setOpen(label) }}
          className={`inline-flex h-(--kol-kolbox-ctl) items-center rounded-control px-2 font-sans text-label text-text outline-none hover:bg-field focus-visible:outline-1 focus-visible:outline-accent ${open === label ? 'bg-field' : ''}`}>{label}</button>
      ))}
      {current && <Menu key={open} variant="kolbox" aria-label={open} anchor={refs.current[open]} open onClose={() => setOpen(null)} items={current.items} />}
      <div className="ml-auto flex items-center gap-1">{children}</div>
    </nav>
  )
}
