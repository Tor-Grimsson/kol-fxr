import { Button, Dropdown, LabeledControl } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../nav/LabeledControlSection.jsx'
import { randomSeed, useComposeState, useLabsKeys, useLabsLayer, useLayerEdit } from './engine.js'
import { ParamList } from './Params.jsx'
import { LISTED_STYLES, styleById, presetsOf } from '../../generate/index.js'
import { generatePatch, labsSchema, rollGenerate } from '../generate/labsGenerate'

/* GENERATE IN LABS (plan 54 § 1.2, brought back onto kolbox in plan 56 W3): one generate layer, its Style and Preset as
   Labs' ladder reads them (a pick swaps the layer, Labs' one-layer rule), the style's own rows only (no Warp, Randomness,
   Repeat or Frame: those stay in the Editor's Generate window), and Randomize / Reset with Labs' keys (R resets to the
   preset, Shift+R rolls). The rolls keep the style's look (labsGenerate's `hold` keys) and re-roll a blank result. */
export function generateTitle(layer) {
  return `Generate / ${styleById(layer.genStyle).label}`
}

export default function GenerateLabs({ layer }) {
  const { updateLayer, palette } = useComposeState()
  const { setOnly } = useLabsLayer()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const style = styleById(layer.genStyle)
  const presets = presetsOf(style.id)
  const reset = () => setOnly('generate', generatePatch(layer, style.id, layer.genPreset ?? presets[0]?.id))
  const roll = () => updateLayer(layer.id, rollGenerate(layer, randomSeed()))
  useLabsKeys(reset, roll)
  const pickStyle = (id) => setOnly('generate', generatePatch(layer, id, presetsOf(id)[0]?.id))
  const pickPreset = (id) => setOnly('generate', generatePatch(layer, style.id, id))
  return (
    <>
      <LabeledControlSection variant="kolbox">
        <LabeledControl variant="kolbox" horizontal label="Style">
          <Dropdown variant="kolbox" className="min-w-0 flex-1" value={style.id} options={LISTED_STYLES.map((s) => ({ value: s.id, label: s.label }))} onChange={pickStyle} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Preset">
          <Dropdown variant="kolbox" className="min-w-0 flex-1" value={layer.genPreset ?? presets[0]?.id} options={presets.map((p) => ({ value: p.id, label: p.label }))} onChange={pickPreset} />
        </LabeledControl>
      </LabeledControlSection>
      <ParamList schema={labsSchema(style.id)} layer={layer} setProp={edit.setProp} palette={palette} />
      <LabeledControlSection variant="kolbox">
        <div className="flex gap-2">
          <Button variant="kolbox" tone="primary" className="flex-1" onClick={roll}>Randomize</Button>
          <Button variant="kolbox" onClick={reset}>Reset</Button>
        </div>
      </LabeledControlSection>
    </>
  )
}
