import { TreeRow } from '@kolkrabbi/kol-component'
import { useTool } from '../shell/engine.js'
import { useTools } from '../shell/tools/ToolDockEditor.jsx'
import { insertImage } from '../shell/windows/InsertImage.jsx'
import LabeledControlSection from '../nav/LabeledControlSection.jsx'

/* The File screen's Inserts (plan 91 8.2): what the screen can place, in the left rail's body in place of Pages and
   Layers while the switcher's Inserts is pressed. Its groups are the dock's own folds, in the dock's order (frame, pen,
   shapes, text), then the dock's Insert image; a row does what the dock's does (setTool arms the tool, insertImage opens
   its window). Select and the hand's fold move and look, they place nothing, so they are not here. The rows are the
   Layers rows' TreeRow at their size (24 high, 8 apart, 8 in, the name at 400, LayersList.jsx). */
export default function RailInserts() {
  const { setTool } = useTool()
  const folds = useTools().filter((t) => !t.divider && t.id !== 'select' && t.id !== 'hand')
  const groups = [...folds.map((t) => (t.more ?? [t]).map((v) => ({ ...v, run: () => setTool(v.id) }))), [{ id: 'image', icon: 'image', label: 'Insert image', run: insertImage }]]
  return (
    <LabeledControlSection variant="kolbox" label="Inserts">
      {/* -ml-4 -mr-2 undo the section's row inset, as kolbox.css does for Layers' list, so the rows sit 8 in from both edges */}
      <div className="-mr-2 -ml-4 flex flex-col gap-4 px-2 pt-1" data-rail-inserts>
        {groups.map((g) => (
          <div key={g[0].id} className="flex flex-col gap-2" data-inserts-group>
            {g.map((r) => <TreeRow list key={r.id} icon={r.icon} label={r.label} onClick={r.run} data-insert={r.id} className="h-6! [--kol-tree-row-title-weight:var(--kol-ui-list-row-weight)]" />)}
          </div>
        ))}
      </div>
    </LabeledControlSection>
  )
}
