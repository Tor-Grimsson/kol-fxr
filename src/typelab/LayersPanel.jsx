/* THE LETTER'S LAYERS (plan 91 12.2): Glyphs' Layers panel on the File screen's layer row. Its versions of the letter,
 * each row KOL's LayerRow at its defaults, 8 apart, as the Editor's Layers; a press makes a layer the
 * active one (drawn in the word and exported), a double press on its row renames it (the prompt). Under the list Glyphs' foot: add and remove at the left, Duplicate at the
 * right. The eye: on an inactive layer it shows that layer faint behind the letter (its ghost); on the active one it
 * hides the letter's own ink in the edit view (letterView.js). Replaces the rail's "Layers of <letter>" (the old section
 * is in _local/retired/088-type-right-rail-before-12.2-12.4-12.11/; the TreeRow rows in 223-type-rail-effects-kerning-layers/). */
import { LabeledControlSection, LayerRow } from '@kolkrabbi/kol-component'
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

/* a row's box 8 from the rail's edges, as KOL's LeftRail wraps its own LayerRow */
const OUT = 'ml-[calc(var(--kol-rail-row-out,0px)*-1)] w-[calc(100%+var(--kol-rail-row-out,0px)+var(--kol-rail-row-out-end,0px))] min-w-0 shrink-0'

export default function LayersPanel({ ch, ops, onAdd }) {
  const { hidden } = useLetterView()
  const active = ops.list.find((l) => l.active)
  return (
    <LabeledControlSection variant="editor" label="Layers">
      <div className="flex flex-col gap-2" data-layers={ch}>
        {ops.list.map((l) => {
          const shown = l.active ? !hidden.includes(ch) : !!l.ghost
          return (
            <div key={l.id} className={OUT} data-layer={l.name} data-layer-active={l.active || undefined} data-layer-shown={shown || undefined}>
              <LayerRow name={l.name} selected={l.active} visible={shown} onToggleVisible={() => (l.active ? toggleHidden(ch) : ops.ghost(l.id))}
                onClick={() => ops.activate(l.id)} onDoubleClick={(e) => e.target.closest('.kol-tree-row') && ops.rename(l.id)} />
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
