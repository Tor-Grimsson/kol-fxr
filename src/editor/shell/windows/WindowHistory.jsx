import { WindowHistory as KolWindowHistory } from '@kolkrabbi/kol-component'
import { rowLabelForLayer, useComposeState } from '../engine.js'

/* What changed between two snapshots, in one line: HistoryPanel's own `describe`, carried verbatim (the real file keeps
   it private). */
function describe(a, b) {
  const before = new Map(a.layers.map((l) => [l.id, l]))
  const after = new Map(b.layers.map((l) => [l.id, l]))
  const added = b.layers.find((l) => !before.has(l.id))
  if (added) return `Add ${rowLabelForLayer(added)}`
  const removed = a.layers.find((l) => !after.has(l.id))
  if (removed) return `Delete ${rowLabelForLayer(removed)}`
  const changed = b.layers.find((l) => before.get(l.id) !== l)
  if (changed) {
    const was = before.get(changed.id)
    const keys = Object.keys({ ...was, ...changed }).filter((k) => was[k] !== changed[k])
    const moved = keys.every((k) => k === 'x' || k === 'y')
    return `${moved ? 'Move' : 'Edit'} ${rowLabelForLayer(changed)}`
  }
  if (a.layers.map((l) => l.id).join() !== b.layers.map((l) => l.id).join()) return 'Reorder layers'
  return 'Select'
}

/* History is KOL's `WindowHistory` (kol-component 0.422.0): fxr hands it the rows, oldest first ("Open", then `describe`'s
   line for each step), the current step and a step back or forward through the engine's undo and redo, so the stacks stay
   one truth. fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
export default function WindowHistory({ onClose }) {
  const { historyPast: past, historyFuture: future, layers, selectedIds, undo, redo } = useComposeState()
  const states = [...past, { layers, selectedIds }, ...future]
  const current = past.length
  const goTo = (i) => {
    for (let k = current; k > i; k--) undo()
    for (let k = current; k < i; k++) redo()
  }
  const rows = states.map((st, i) => (i === 0 ? 'Open' : describe(states[i - 1], st)))
  return <KolWindowHistory rows={rows} current={current} onGoTo={goTo} onClose={onClose} />
}
