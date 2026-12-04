/* TYPE'S DOCK (plan 91 12.16): the Editor's ToolRail, fed as ToolDockEditor feeds it, with Glyphs' six groups
 * (tools.js). Each group is one dock button holding the tool last picked from it; its chevron opens the group as a menu,
 * each row with its key at the right. A one-tool group is a plain slot. */
import { useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'
import { ToolRail } from '../editor/shell/frame/ToolRail.jsx'
import { GROUPS } from './tools.js'

export default function TypeDock({ tool, onPick }) {
  /* the tool last picked in each group: its button shows it */
  const [last, setLast] = useState(() => GROUPS.map((g) => g[0].id))
  const at = GROUPS.findIndex((g) => g.some((x) => x.id === tool))
  if (at >= 0 && last[at] !== tool) setLast((l) => l.map((id, i) => (i === at ? tool : id)))
  const tools = GROUPS.map((g, i) => (g.length > 1 ? { ...g.find((x) => x.id === last[i]), more: g } : g[0]))
  const [open, setOpen] = useState(null)
  return (
    <>
      <ToolRail variant="kolbox" tools={tools} value={tool} onChange={onPick} onVariants={(f, el) => setOpen({ f, el })} variantsOpen={open?.f.id} />
      <Menu variant="kolbox" aria-label="Tool variants" anchor={open?.el} open={!!open} onClose={() => setOpen(null)}
        onSelect={(row) => onPick(row.id)}
        groups={open ? [open.f.more.map((v) => ({ id: v.id, icon: v.icon, label: v.label, shortcut: v.kbd, check: v.id === tool }))] : []} />
    </>
  )
}
