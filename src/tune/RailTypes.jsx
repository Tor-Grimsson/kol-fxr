import { useMemo } from 'react'
import { AssetGrid, LabeledControlSection, LayerRow, RailHint } from '@kolkrabbi/kol-component'
import { FAMILIES, markOf, marksOf, tilesOf, useLibraryMarks } from './LibraryPicker.jsx'
import { RuleRolls, pickRuleSet } from './Rules.jsx'
import { SYSTEM_START, SystemRolls, systemWrite } from './TunePanel.jsx'
import { systemMeasures } from './engine/index.js'
import { RULE_SETS, isRuled, rollRules, ruled } from './engine/rules.js'
import { partsOf, partsSvg } from './move.js'
import { libraryImage } from './tune.js'

/* THE TYPES (plan fills, effects, tuner 6.6, 6.8): Generate's left rail lists what a form can start from, each with its
   picture, and the picked type's tiles under the list. The mark and Your own parts are the rule sets (engine/rules.js);
   Flow, Piano, Shape and Radial are the four families of the library's drawn marks (public/tune/svg-library.json, whose
   names begin with the family's id). A pick in a family puts that mark in Tune as its source, and the list stays, so
   another tile or type is one press away. The rows are KOL's LayerRow with the picture as its glyph, as Layers' own
   (../editor/shell/layers/LayersList.jsx). `family` is the visit's: which family is open, never saved */

/* a picture in the row's 16 glyph box, in the row's ink: `body` is SVG of this repo's own */
const TypeGlyph = ({ box, body }) => <svg width={16} height={16} viewBox={box} className="pointer-events-none shrink-0" aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />
/* The mark on its start; Your own parts as the criteria's first roll; a family's first mark */
const setBody = (id) => (id === 'mark' ? partsSvg(partsOf(systemMeasures(SYSTEM_START)), 480, 'currentColor', 'type-mark') : `<path d="${ruled({ rules: rollRules(undefined, 1) ?? undefined }).d}" fill="currentColor"/>`)
const markBody = (svg) => svg.replace(/<\/?svg[^>]*>/g, '').replaceAll('#000000', 'currentColor')

export default function RailTypes({ store }) {
  const s = store.use()
  const [lib, failed] = useLibraryMarks()
  const glyphs = useMemo(() => Object.fromEntries(RULE_SETS.map((r) => [r.id, <TypeGlyph key={r.id} box="-240 -240 480 480" body={setBody(r.id)} />])), [])
  if (!s) return null
  const type = s.family ?? (isRuled(s.gen) ? 'parts' : 'mark'), family = FAMILIES.find((f) => f.id === type)
  const open = (id) => store.start({ ...store.get(), family: id })
  const take = (m) => { const source = { kind: 'library', ...m }; store.set({ tab: 'modify', source, img: libraryImage(source) }, { step: true }) }
  const row = (t, glyph, onClick) => <LayerRow key={t.id} glyph={glyph} name={t.name} selected={t.id === type} onClick={onClick} data-tune-type={t.id} />
  return (
    <>
      <LabeledControlSection variant="editor" label="Types">
        {/* the row inset of Layers' list, as the Inserts rail sets it (../editor/ui/RailInserts.jsx) */}
        <div className="-mr-2 -ml-4 flex flex-col gap-2 px-2 pt-1" data-tune-types>
          {RULE_SETS.map((r) => row(r, glyphs[r.id], () => pickRuleSet(store, r.id)))}
          {FAMILIES.map((f) => row(f, <TypeGlyph box="0 0 128 128" body={lib ? markBody(lib.svg[marksOf(lib, f.id)[0]]) : ''} />, () => open(f.id)))}
        </div>
      </LabeledControlSection>
      {type === 'parts' && <RuleRolls store={store} />}
      {type === 'mark' && <SystemRolls values={s.gen} onPick={(n) => store.set((t) => ({ gen: systemWrite(t.gen, 'random', n) }))} />}
      {family && (
        <LabeledControlSection variant="editor" label={family.name}>
          {failed ? <RailHint docked>The library could not be read.</RailHint>
            : !lib ? <RailHint docked>Loading…</RailHint>
              : <AssetGrid cols={2} tiles={tilesOf(lib, family)} value={s.tab === 'modify' && s.source?.kind === 'library' ? s.source.name : null} onPick={(t) => take(markOf(lib, t.id))} data-type-tiles />}
        </LabeledControlSection>
      )}
    </>
  )
}
