import { LabeledControl, LabeledControlSection } from '@kolkrabbi/kol-component'
import RailDropdown from './RailDropdown.jsx'
import { touchPair } from './touch.js'

/* WHAT ONE FINGER DRIVES (plan 103 1.4): the two sliders under it, or off. Not drawn for a piece that takes the finger
   itself (phone/touch.js). */
export default function TouchRows({ layer, setProp }) {
  const pair = touchPair(layer)
  if (!pair?.list.length) return null
  const options = [{ value: 'off', label: 'Off' }, ...pair.list.map((p) => ({ value: p.key, label: p.label }))]
  return (
    <LabeledControlSection variant="editor" label="Touch">
      <LabeledControl horizontal label="X"><RailDropdown name="X" value={pair.x?.key ?? 'off'} options={options} onChange={(v) => setProp('_touchX', v)} /></LabeledControl>
      <LabeledControl horizontal label="Y"><RailDropdown name="Y" value={pair.y?.key ?? 'off'} options={options} onChange={(v) => setProp('_touchY', v)} /></LabeledControl>
    </LabeledControlSection>
  )
}
