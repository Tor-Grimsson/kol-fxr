// MenuModule — the right-click menu on a module (plan 16 W2; plan 61 W6 on kolbox's Menu, picture 12): Park (Return
// when the module is parked) and Delete. `openAt(e, { mod, parked })` from any row that shows a module: the rack's
// slots, the left Rail's parked shelf and its Rack rows. The menu closes on any row. The ContextMenu version is in
// `_tmp/2026-11-28-monitor-own-chrome/src/monitor/rack/ModuleMenu.jsx`.
import { useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'

/* a point the menu opens at, as the Editor's page menu (shell/layers/LayerMenu.jsx pointAnchor) */
const pointAnchor = (x, y) => ({ getBoundingClientRect: () => new DOMRect(x, y - 4, 0, 0), contains: () => false })

export function useModuleMenu({ onPark, onReturn, onDelete }) {
  const [at, setAt] = useState(null)
  const openAt = (e, p) => { e.preventDefault(); setAt({ ...p, anchor: pointAnchor(e.clientX, e.clientY) }) }
  /* "Open module page" stayed in kol-monitor: its module pages are not carried into fxr (plan 57 W1) */
  const rows = !at ? [] : [
    at.parked ? (onReturn && { label: 'Return', run: () => onReturn(at.mod.id) }) : (onPark && { label: 'Park', run: () => onPark(at.mod.id) }),
    onDelete && { label: 'Delete', run: () => onDelete(at.mod.id) },
  ].filter(Boolean)
  const element = (
    <Menu variant="kolbox" aria-label="Module" anchor={at?.anchor} open={!!at} onClose={() => setAt(null)}
      onSelect={(row) => { setAt(null); row.run?.() }} groups={[rows]} />
  )
  return { openAt, element }
}
