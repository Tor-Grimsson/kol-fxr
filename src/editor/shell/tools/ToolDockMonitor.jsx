import { ToolRailSlot } from '@kolkrabbi/kol-component'
import { ToolRail } from '../frame/ToolRail.jsx'

/* Monitor's dock (plan 61 W6, picture 08): the rack's keys and its loose buttons ([Show], [Lock], the Cables pair,
   [Modules]) as kolbox's tool dock, the Editor's (ToolDockEditor). Every tool is a one-shot `{ id, icon, label, kbd,
   lit, onClick }` or `{ divider: true }`; Monitor's screen (src/monitor/rack/VideoModulo.jsx) hands them in. A lit tool
   is the dock's `children` form, ToolRail's own slot with `lit` and its rule between groups. */

export default function ToolDockMonitor({ tools }) {
  return (
    <ToolRail variant="kolbox">
      {tools.map((t, i) => (t.divider
        ? <span key={`d${i}`} className="h-6 w-px shrink-0 bg-border" />
        : <ToolRailSlot key={t.id} icon={t.icon} label={t.label} kbd={t.kbd} lit={!!t.lit} onClick={t.onClick} />))}
    </ToolRail>
  )
}
