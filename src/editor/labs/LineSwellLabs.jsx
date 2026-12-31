import { useEffect, useRef } from 'react'
import { AssetGrid, LabeledControl, LabeledControlSection } from '@kolkrabbi/kol-component'
import { PaintSlotRow } from '../shell/properties/Sections.jsx'
import { ParamRows } from './Params.jsx'
import { COLOUR_KINDS } from './GradientRow.jsx'
import { loopById, presetLayerPatch, presetParams, presetsInGroup, transport, useComposeState, useLayerEdit } from './engine.js'
import { boardValues, keyOf, motionStart, shownSpec, spanOf } from '../../generate/lineSwell/labs.js'
import LineSwellSettings from '../shell/lineSwell/LineSwellSettings.jsx'
import LineSwellHandles from './LineSwellHandles.jsx'
import { setAppSetting, useAppSettings } from '../lib/appSettings.js'
import PictureRow from './PictureRow.jsx'
import { carryPicture, takesPicture } from './picture.js'

/* LINE SWELL in Labs (R8.4): the open board's page as picture tiles, each the board drawn by its own loop at its defaults,
   then the board's own Tweaks panel (`LineSwellSettings` on the loop's spec: his sections, names, ranges and defaults).
   Above them, on a board that reads one, the piece's own picture (plan 104 2.3).
   The board's `loop` is the transport's length, times the cycles a `run` board needs to close (generate/lineSwell/labs.js). */
const GROUP = 'lineswell'

/* tiles draw one at a time after the first paint, so a page of still forms never holds the rail up */
let queue = Promise.resolve()
function Tile({ preset }) {
  const ref = useRef(null)
  useEffect(() => {
    let live = true
    queue = queue.then(() => new Promise((done) => setTimeout(() => {
      const cv = ref.current
      if (live && cv) {
        try { loopById(preset.loop).draw(cv.getContext('2d'), 0, cv.width, cv.height, presetParams(preset)) } catch { /* a board that cannot draw here stays blank */ }
      }
      done()
    })))
    return () => { live = false }
  }, [preset])
  return <canvas ref={ref} width={480} height={320} aria-hidden className="block w-full bg-ui-field" />
}

/* the board's Color section with the Editor's Fill row on Ink and Ground (plan 121 1.1): each shows the colour the board draws
   in, whatever palette names it, and a colour picked on one makes the palette Custom. A palette takes the gradients off. */
function BoardColors({ layer, def, section, patch }) {
  const row = (name) => def.params.find((p) => p.key === keyOf(name))
  const { ink, ground } = def.paintParams(layer)
  return (
    <LabeledControlSection variant="rail" label={section.title}>
      <ParamRows params={[row('palette')]} layer={layer} setProp={(k, v) => patch({ [k]: v, inkPaint: null, groundPaint: null })} />
      {[['ink', ink], ['ground', ground]].map(([key, color]) => (
        <LabeledControl key={key} horizontal labelWidth={88} label={row(key).label} data-tweak={key}>
          <div className="min-w-0 flex-1">
            <PaintSlotRow layer={layer} slot={`param:${key}`} kinds={COLOUR_KINDS} pickId={`${layer.id}:param:${key}`} kind={row(key).label} color={color}
              swatches={section.controls.find((c) => c.name === key).options} onColor={(v) => patch({ ink, ground, [key]: v, palette: 'custom' })} />
          </div>
        </LabeledControl>
      ))}
    </LabeledControlSection>
  )
}

export default function LineSwellLabs({ layer }) {
  const { updateLayer } = useComposeState()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const def = loopById(layer.loopId)
  const { spec } = def.lineSwell
  const presets = presetsInGroup(GROUP)
  const sub = (presets.find((p) => p.id === layer.presetId) ?? presets.find((p) => p.loop === layer.loopId))?.sub
  const values = boardValues(spec, layer)

  const seconds = values.loop ? values.loop * spanOf(spec, values) : null
  useEffect(() => { if (seconds) transport.setLoopSeconds(seconds) }, [seconds])

  const toLayer = (vals) => Object.fromEntries(Object.entries(vals).map(([k, v]) => [keyOf(k), v]))
  /* the form's saved slots: the app's store (plan 76 4.3), so a preset link that seeds a fresh layer still finds them */
  const form = def.id.replace(/^lineswell-/, '')
  const { lineSwellSlots = {} } = useAppSettings()
  const slotStore = { slots: lineSwellSlots[form] ?? [], setSlots: (list) => setAppSetting('lineSwellSlots', { ...lineSwellSlots, [form]: list }) }
  /* a value picked under Motion starts at an amount that shows on it (generate/lineSwell/labs.js `motionStart`) */
  const change = (name, v) => {
    const amount = name === 'motion' && v !== 'off' ? motionStart(form, v) : undefined
    edit.patch({ [keyOf(name)]: v, ...(amount !== undefined ? { [keyOf('motionAmount')]: amount } : {}) })
  }
  const shown = shownSpec(spec, values), colors = shown.sections.find((s) => s.controls.some((c) => c.editor === 'color'))
  return (
    <>
      {takesPicture(layer) && <PictureRow layer={layer} />}
      <LabeledControlSection variant="editor" label={sub}>
        <AssetGrid cols={2} aspect="3/2" nameWrap data-line-swell-tiles={sub} value={layer.presetId}
          onPick={({ id }) => id !== layer.presetId && updateLayer(layer.id, carryPicture(layer, 'loop', presetLayerPatch(presets.find((p) => p.id === id), GROUP)))}
          tiles={presets.filter((p) => p.sub === sub).map((p) => ({ id: p.id, 'data-tile': p.id, preview: <Tile preset={p} />, label: p.still ? <>{p.label}<span className="block text-oq-64">Still</span></> : p.label }))} />
      </LabeledControlSection>
      <LineSwellSettings form={form} spec={{ ...shown, sections: shown.sections.filter((s) => s !== colors) }} values={values} slotStore={slotStore}
        onChange={change} onValues={(vals) => edit.patch(toLayer(vals))} />
      {colors && <BoardColors layer={layer} def={def} section={colors} patch={edit.patch} />}
      {def.lineSwell.kind === 'form' && <LineSwellHandles layerId={layer.id} form={form} values={values} onValues={(vals) => edit.patch(toLayer(vals))} />}
    </>
  )
}
