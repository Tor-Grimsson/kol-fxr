import { comboLabel, shortcutsBySection } from '../engine.js'
import { press, pressable } from '../../search/rows.js'
import { KbdKeys, LabeledControl, LabeledControlSection } from '@kolkrabbi/kol-component'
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
        <LabeledControlSection variant="editor" key={section} label={section}>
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
   KOL's CommandOverlay in its shortcuts mode (ticket ShortcutsSheetFromKol; fxr's own query, rows and folds are in
   _local/retired/100-window-shortcuts-own-search/). Empty, a fold a section; typed, the keys that match, best first; Enter
   presses the lit key. A key's caps are `combo` (the drawn keys), its press is `run` (the keymap's grammar, search/rows.js).
   sections: a screen's own keys in keymap's shape [{ section, items: [{ id, label, combo, keys }] }] (Write, plan 65 4.1);
   left out, the engine's keymap for the view, as before. */
const withRun = (sections) => sections.map(({ section, items }) => ({
  section,
  items: items.map((k) => ({ id: k.id, label: k.label, combo: k.keys, ...(pressable(k.combo) && { run: () => setTimeout(() => press(k.combo)) }) })),
}))

export default function WindowShortcuts({ onClose, view = 'editor', sections }) {
  return <CommandOverlay mode="shortcuts" open onClose={onClose} shortcuts={withRun(sections ?? keymap(view))} empty="No shortcut by that name." />
}
