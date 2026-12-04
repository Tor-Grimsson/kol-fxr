/* THE LETTER'S LAYERS (plan 91 12.2): Glyphs' Layers panel on the File screen's layer row. Its versions of the letter,
 * each row an eye (the layer's ink on the canvas) then its name, on KOL's TreeRow list as LayersList.jsx draws it (24
 * high, 8 in, the field fill when selected, UI sans 11 at the File screen's row weight, 450 since its audit fix); a press makes a layer the active one (drawn in the word
 * and exported), a double press renames it. Under the list Glyphs' foot: add and remove at the left, Duplicate at the
 * right. The eye: on an inactive layer it shows that layer faint behind the letter (its ghost); on the active one it
 * hides the letter's own ink in the edit view (letterView.js). Replaces the rail's "Layers of <letter>" (the old section
 * is in _local/retired/088-type-right-rail-before-12.2-12.4-12.11/). */
import { IconToggle, TreeRow } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act } from '../editor/shell/properties/parts.jsx'
import { duplicateLayer } from './letterState.js'
import { toggleHidden, useLetterView } from './letterView.js'

/* ADD (Glyphs' +): a new layer of the letter as the engine draws it, nothing of the active one's edits or own values;
   Duplicate copies the active one */
export function addLayer(project, ch) {
  const next = duplicateLayer(project, ch)
  const overrides = { ...(next.overrides || {}) }, own = { ...(next.own || {}) }
  delete overrides[ch]; delete own[ch]
  return { ...next, overrides, own }
}

export default function LayersPanel({ ch, ops, onAdd }) {
  const { hidden } = useLetterView()
  const active = ops.list.find((l) => l.active)
  return (
    <LabeledControlSection label="Layers">
      <div className="-mx-2 flex flex-col" data-layers={ch}>
        {ops.list.map((l) => {
          const shown = l.active ? !hidden.includes(ch) : !!l.ghost
          return (
            <div key={l.id} className="relative" data-layer={l.name} data-layer-active={l.active || undefined} data-layer-shown={shown || undefined}>
              <TreeRow list label={l.name} active={l.active}
                className="h-6! pl-7! [--kol-tree-row-title-weight:var(--kol-ui-row-weight)]"
                onClick={() => ops.activate(l.id)} onDoubleClick={() => ops.rename(l.id)} />
              <span className="absolute inset-y-0 left-1 flex items-center">
                <IconToggle size="2xs" icon={shown ? 'eye-on' : 'eye-off'} label={shown ? `Hide ${l.name}` : `Show ${l.name}`} pressed={shown}
                  onClick={() => (l.active ? toggleHidden(ch) : ops.ghost(l.id))} data-layer-eye={l.name} />
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex items-center gap-2" data-layers-foot>
        <Act icon="plus" label={`Add a layer of ${ch}`} onClick={onAdd} data-layer-add />
        <Act icon="minus" label={active ? `Remove ${active.name}` : 'Remove'} disabled={ops.list.length < 2} onClick={() => active && ops.remove(active.id)} data-layer-remove />
        <span className="flex-1" />
        <Act icon="copy" label={`Duplicate ${active?.name ?? 'the layer'}`} onClick={ops.duplicate} data-layer-duplicate />
      </div>
    </LabeledControlSection>
  )
}
