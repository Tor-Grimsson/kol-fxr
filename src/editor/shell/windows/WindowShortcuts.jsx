import { useEffect, useMemo, useState } from 'react'
import { comboLabel, shortcutsBySection } from '../engine.js'
import { allRows, results, shortcutFolds } from '../../search/rows.js'
import { KbdKeys, LabeledControl } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../nav/LabeledControlSection.jsx'
import { CommandOverlay } from '@kolkrabbi/kol-component'

/* Shortcuts: the engine's keymap grouped by section, each row its label and its combo, read from the engine, never typed
   here. view: whose keys, the editor's or 'labs' (the real sheet reads the mounted chrome; round 4, 7.3); a view no key
   names (Home) gets the keys that hold everywhere.
   Round 4, W12, one source in two places, as the real hub has it: the S sheet (this window, the real CommandOverlay in
   its shortcuts mode: the search modal with no field, each section a fold that starts open, ↑↓ Navigate, ↵ Collapse,
   Esc Close, ⌘↵ Collapse all) and Settings' Shortcuts tab (ShortcutsList, the real rail's tab: the sections as rows). */
export const keymap = (view) => shortcutsBySection(view).map(({ section, items }) => ({
  section,
  items: items.map((s) => ({ id: s.id, label: s.label, combo: s.combo, keys: comboLabel(s.combo) })),
}))

export function ShortcutsList({ view = 'editor' }) {
  return (
    <div data-window="shortcuts">
      {keymap(view).map(({ section, items }) => (
        <LabeledControlSection variant="kolbox" key={section} label={section}>
          {items.map((s, i) => (
            <LabeledControl variant="kolbox" horizontal key={`${s.id}-${i}`} label={s.label} labelWidth={160}>
              <span className="flex flex-1 justify-end" data-combo><KbdKeys variant="kolbox" keys={s.keys} size="md" /></span>
            </LabeledControl>
          ))}
        </LabeledControlSection>
      ))}
    </div>
  )
}

/* THE SHEET HAS A SEARCH FIELD (his, 2026-11-28: "didnt we have search available in shortcuts?", "I dont see search"):
   the DS's search window in its search mode, holding only this screen's shortcuts. Empty, it is the sheet as it was, a
   fold a section; typed, the DS's engine (kol-search, search/rows.js) lists the shortcuts that match, best first, and
   Enter presses the one that is lit.
   sections: a screen's own keys in keymap's shape [{ section, items: [{ id, label, keys }] }] (Write, plan 65 4.1); left
   out, the engine's keymap for the view, as before. */
export default function WindowShortcuts({ onClose, view = 'editor', sections }) {
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const key = sections ? JSON.stringify(sections) : view
  const rows = useMemo(() => allRows({ shortcuts: sections ?? keymap(view) }), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const typed = query.trim() !== ''
  const list = typed ? results(rows, query) : shortcutFolds(rows)
  useEffect(() => { setActive(0) }, [query])
  return (
    <CommandOverlay variant="kolbox" open onClose={onClose} query={query} onQueryChange={setQuery} placeholder="Search shortcuts…"
      groups={[{ title: 'Shortcuts', rows: list }]} active={active} onActive={setActive}
      onSelect={(row) => { if (row.run) { onClose?.(); row.run() } }} empty="No shortcut by that name." />
  )
}
