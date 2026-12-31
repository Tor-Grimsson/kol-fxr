import { LabeledControlSection, Tree } from '@kolkrabbi/kol-component'
import { useTool } from '../shell/engine.js'
import { useTools } from '../shell/tools/ToolDockEditor.jsx'
import { insertImage } from '../shell/windows/InsertImage.jsx'

/* The File screen's Inserts (plan 91 8.2): what the screen can place, in the left rail's body in place of Pages and
   Layers while the switcher's Inserts is pressed. Its groups are the dock's own folds, in the dock's order (frame, pen,
   shapes, text), then the dock's Insert image; a row does what the dock's does (setTool arms the tool, insertImage opens
   its window). Select and the hand's fold move and look, they place nothing, so they are not here. The list is
   KOL's Tree with `groups`. */
export default function RailInserts() {
  const { setTool } = useTool()
  const folds = useTools().filter((t) => !t.divider && t.id !== 'select' && t.id !== 'hand')
  const groups = [...folds.map((t) => (t.more ?? [t]).map((v) => ({ ...v, run: () => setTool(v.id) }))), [{ id: 'image', icon: 'image', label: 'Insert image', run: insertImage }]]
  return (
    <LabeledControlSection variant="editor" label="Inserts">
      <Tree groups={groups.map((g) => g.map(({ id, icon, label }) => ({ id, icon, label })))} onSelect={({ id }) => groups.flat().find((r) => r.id === id).run()} />
    </LabeledControlSection>
  )
}
