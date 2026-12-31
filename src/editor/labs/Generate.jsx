import { Button, ButtonGroup, LabeledControl, LabeledControlSection, useMobile } from '@kolkrabbi/kol-component'
import { proxied, randomSeed, useComposeState, useLabsKeys, useLabsLayer, useLayerEdit } from './engine.js'
import { InputList, ModulateList, ModulationList, ParamList } from './Params.jsx'
import RailDropdown from '../phone/RailDropdown.jsx'
import { LISTED_STYLES, styleById, presetsOf } from '../../generate/index.js'
import { motionRows } from '../../generate/motion.js'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import PictureRow from './PictureRow.jsx'
import { carryPicture, onPicture, takesPicture } from './picture.js'
import TouchRows from '../phone/TouchRows.jsx'
import { ROLLS_TAB } from '../phone/phone.js'
import Rolls, { useChainRolls } from './Rolls.jsx'
import { generatePatch, labsSchema, randomGenerate, rollGenerate } from '../generate/labsGenerate'

/* Its Animation tab (plan 104 3.3, 3.5): one value in motion (generate/motion.js), the inputs, and on a phone the finger. */
/* GENERATE IN LABS (plan 54 § 1.2, brought back onto kolbox in plan 56 W3): one generate layer, its Style and Preset as
   Labs' ladder reads them (a pick swaps the layer, Labs' one-layer rule), the style's own rows only (no Warp, Randomness,
   Repeat or Frame: those stay in the Editor's Generate window), and Randomize / Reset with Labs' keys (R resets to the
   preset, Shift+R rolls). The rolls keep the style's look (labsGenerate's `hold` keys) and re-roll a blank result.
   Randomize and Reset are KOL's ButtonGroup row (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17). */
export function generateTitle(layer) {
  return `Generate / ${styleById(layer.genStyle).label}`
}

export default function GenerateLabs({ layer, tab = 'generate', grid }) {
  const { updateLayer, palette } = useComposeState()
  const { setOnly: swap } = useLabsLayer()
  const setOnly = (type, patch) => swap(type, carryPicture(layer, type, patch))
  const phone = useMobile()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const style = styleById(layer.genStyle)
  const presets = presetsOf(style.id)
  const reset = () => setOnly('generate', generatePatch(layer, style.id, layer.genPreset ?? presets[0]?.id))
  const roll = () => updateLayer(layer.id, rollGenerate(layer, randomSeed()))
  useLabsKeys(reset, roll)
  const pickStyle = (id) => setOnly('generate', generatePatch(layer, id, presetsOf(id)[0]?.id))
  const pickPreset = (id) => setOnly('generate', generatePatch(layer, style.id, id))
  const schema = labsSchema(style.id)
  /* Source, Image reads the piece's picture; with none yet it asks for one (plan 104 2.2) */
  const setProp = (k, v) => {
    if (k !== 'fKind' || v !== 'image') return edit.setProp(k, v)
    if (layer.picture) return updateLayer(layer.id, onPicture(layer))
    return pickMedia({ place: false }).then((p) => {
      if (p) updateLayer(layer.id, { _beforePicture: Object.fromEntries(Object.keys(onPicture(layer)).map((key) => [key, layer[key]])), ...onPicture(layer), picture: { src: proxied(p.url), srcType: p.kind === 'video' ? 'video' : 'image', fit: 'fill' } })
    })
  }
  const chainRolls = useChainRolls(layer)
  if (tab === ROLLS_TAB) {
    return (
      <Rolls grid={grid} all={roll} groups={[
        { rows: [{ label: 'Preset', run: () => pickPreset(presets[randomSeed() % presets.length]?.id) }, { label: 'Style', run: () => setOnly('generate', randomGenerate(layer, randomSeed())) }] },
        ...chainRolls,
        { rows: [{ label: 'Reset to defaults', run: reset }] },
      ]} />
    )
  }
  if (tab === 'anim') {
    return (
      <>
        {phone && <TouchRows layer={layer} setProp={edit.setProp} />}
        <ParamList schema={motionRows(layer)} layer={layer} setProp={edit.setProp} palette={palette} />
        <InputList schema={[...schema, ...motionRows(layer)]} layer={layer} setProp={edit.setProp} />
        <ModulationList layer={layer} schema={[...schema, ...motionRows(layer)]} setProp={edit.setProp} />
        <ModulateList schema={[...motionRows(layer), ...schema]} layer={layer} setProp={edit.setProp} />
      </>
    )
  }
  return (
    <>
      {takesPicture(layer) && <PictureRow layer={layer} />}
      <LabeledControlSection variant="editor">
        <LabeledControl horizontal label="Style">
          <RailDropdown name="style" className="min-w-0 flex-1" value={style.id} options={LISTED_STYLES.map((s) => ({ value: s.id, label: s.label }))} onChange={pickStyle} />
        </LabeledControl>
        <LabeledControl horizontal label="Preset">
          <RailDropdown name="preset" className="min-w-0 flex-1" value={layer.genPreset ?? presets[0]?.id} options={presets.map((p) => ({ value: p.id, label: p.label }))} onChange={pickPreset} />
        </LabeledControl>
      </LabeledControlSection>
      <ParamList schema={schema} layer={layer} setProp={setProp} palette={palette} />
      <LabeledControlSection variant="editor">
        <ButtonGroup wrap>
          {/* variant accent: the row's main action, beside Reset */}
          <Button variant="accent" className="flex-1" onClick={roll}>Randomize</Button>
          <Button onClick={reset}>Reset</Button>
        </ButtonGroup>
      </LabeledControlSection>
    </>
  )
}
