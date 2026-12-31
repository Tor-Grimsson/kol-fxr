import { Button, Input, LabeledControl, LabeledControlSection, Switch, useMobile } from '@kolkrabbi/kol-component'
import { useComposeState, useLayerEdit } from './engine.js'
import GenerativeBody from './Generative.jsx'
import { ParamList } from './Params.jsx'
import { layerBoard, pickSlot, rollBoard, rollWidgets, shuffleBoard, usePickedSlot } from './boardEdit.js'
import { placeSlot, removeSlot, setSlot, widgetById, widgetParams, WIDGET_OPTIONS } from '../../loops/interface/board.js'

/* THE INTERFACE BOARD in Labs: the picked slot's own rows (its widget, its name, its size in cells, the widget's knobs)
   over the loop's settings, which are the board's: its grid, gap, pixels and colours. Its rolls are the board's too, Shuffle and the
   widgets' knobs, a locked slot left out of both. A slot is picked on the stage (BoardOverlay.jsx). */
export default function InterfaceLabs({ layer, tab, ...rest }) {
  const phone = useMobile()
  const { updateLayer } = useComposeState()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const id = usePickedSlot()
  const board = layerBoard(layer)
  const slot = board.slots.find((s) => s.id === id && s.c >= 0)
  const write = (next) => edit.patch({ board: next })
  const rolls = (take) => ({
    all: () => updateLayer(layer.id, rollBoard(layer, take())),
    rows: [
      { label: 'Shuffle', run: () => updateLayer(layer.id, shuffleBoard(layer, take())) },
      { label: 'Roll widgets', run: () => updateLayer(layer.id, rollWidgets(layer, take())) },
    ],
  })
  return (
    <>
      {tab === 'generate' && slot && (
        <LabeledControlSection variant="editor" label="Slot" end={<Button iconOnly="trash" aria-label="Remove slot" onClick={() => { updateLayer(layer.id, { board: removeSlot(board, id) }); pickSlot(null) }} />}>
          <ParamList flat layer={{ widget: slot.widget }} schema={[{ key: 'widget', label: 'Widget', type: 'select', options: WIDGET_OPTIONS }]}
            setProp={(k, v) => write(setSlot(board, id, { widget: v, params: widgetParams(v) }))} />
          {/* the slot's own name: the switch hides it alone, the input names it; both only while the board shows names */}
          {layer.names !== false && (
            <LabeledControl horizontal label="Name">
              {slot.named !== false && <Input size="xs" aria-label="Slot name" className="min-w-0 flex-1" value={slot.name ?? ''} placeholder={widgetById(slot.widget).label} onChange={(e) => write(setSlot(board, id, { name: e.target.value }))} />}
              <span className={slot.named !== false ? 'flex' : 'flex flex-1 justify-end'}><Switch size={phone ? undefined : 'xs'} variant="bare" aria-label="Show name" checked={slot.named !== false} onChange={(v) => write(setSlot(board, id, { named: !!v }))} /></span>
            </LabeledControl>
          )}
          <ParamList flat layer={{ ...widgetParams(slot.widget, slot.params), cs: slot.cs, rs: slot.rs, seed: slot.seed, locked: slot.locked }}
            schema={[
              { key: 'cs', label: 'Wide', type: 'range', min: 1, max: board.cols, step: 1, default: 1, animatable: false },
              { key: 'rs', label: 'High', type: 'range', min: 1, max: board.rows, step: 1, default: 1, animatable: false },
              { key: 'locked', label: 'Locked', type: 'toggle', default: false },
              ...widgetById(slot.widget).params,
              { key: 'seed', label: 'Seed', type: 'range', min: 1, max: 99, step: 1, default: 1, animatable: false },
            ]}
            setProp={(k, v) => {
              if (k === 'cs' || k === 'rs') write(placeSlot(board, id, { ...slot, [k]: v }))
              else if (k === 'seed' || k === 'locked') write(setSlot(board, id, { [k]: v }))
              else write(setSlot(board, id, { params: { ...slot.params, [k]: v } }))
            }} />
        </LabeledControlSection>
      )}
      <GenerativeBody layer={layer} tab={tab} rolls={rolls} {...rest} />
    </>
  )
}
