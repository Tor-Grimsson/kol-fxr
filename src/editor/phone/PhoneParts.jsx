import { useRef, useState } from 'react'
import { Button, LabeledControl, LabeledControlSection, Menu, TabsRow } from '@kolkrabbi/kol-component'
import { PhoneButton, PhoneHoldButton } from '@kolkrabbi/kol-shell'
import { getPhoneRoll, openRolls, useRollNames } from './phone.js'
import RailDropdown from './RailDropdown.jsx'
import { touchPair } from './touch.js'
import { transport, useComposeState, useTransport } from '../labs/engine.js'
import { labsAction } from '../ui/MenuMain.jsx'
import './phone.css'

/* What Labs and Morph share on mobile, on KOL's PhoneTopBar, PhoneRail and PhoneCatalog: the rows of More, and the
   rail's head controls (one Play, the loop's length, Undo, Redo, Roll). The parts fxr drew itself are in
   `_local/retired/139-phone-parts-to-kol/`. */

const go = (hash) => () => { window.location.hash = hash }

/* the rows every editing screen's More ends with: the places */
export const PLACES = [
  { label: 'Home', run: go('#/home') },
  { label: 'Labs', run: go('#/labs') },
  { label: 'Morph', run: go('#/morph') },
  { label: 'Randomiser', run: () => openRolls() },
]

/* the rail's head row; the 16 margin is the rail's */
export const PhoneHead = ({ children }) => <div className="flex min-w-0 flex-1 items-center">{children}</div>

const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 30]
const secs = (n) => `${Math.round(n * 100) / 100} s`

/* the loop's length; pressed, the lengths and the loop switch */
export function LoopChip({ seconds, loop, onSeconds, onLoop }) {
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  const rows = LENGTHS.map((n) => ({ label: secs(n), check: Math.abs(n - seconds) < 0.01, run: () => onSeconds(n) }))
  return (
    <>
      <span ref={at} className="flex shrink-0">
        <Button variant="ghost" iconLeft="repeat" aria-label="Loop length" className={`tabular-nums ${loop ? '' : '[&_.kol-btn-svg]:opacity-40'}`} onClick={() => setOpen(true)}>{secs(seconds)}</Button>
      </span>
      <Menu aria-label="Loop length" anchor={at} open={open} onClose={() => setOpen(false)} onSelect={(row) => row.run?.()} size="lg"
        groups={[[{ label: 'Loop', check: loop, run: () => onLoop(!loop) }], rows]} />
    </>
  )
}

/* Roll: a tap rolls what the body hands first, a long press lists every roll the body has */
export function RollTap() {
  if (!useRollNames()) return null
  return <PhoneHoldButton label="Roll" icon="dices" rows={getPhoneRoll().map((r, i) => ({ label: r.label, run: () => getPhoneRoll()?.[i]?.run() }))} />
}

/* the rail's tab row */
export function PhoneTabs({ tabs, value, onChange }) {
  if (!tabs?.length) return null
  return <TabsRow variant="track" fill className="w-full" tabs={tabs} value={value} onChange={onChange} />
}

/* WHAT ONE FINGER DRIVES (plan 103 1.4): the two sliders under it, or off. Not drawn for a piece that takes the finger
   itself (phone/touch.js). */
export function TouchRows({ layer, setProp }) {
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

/* Play and the loop, the head's first two: one button that plays and pauses, the length chip */
export function PlayLoop() {
  const tr = useTransport()
  return (
    <>
      <PhoneButton icon={tr.playing ? 'pause' : 'play'} label={tr.playing ? 'Pause' : 'Play'} onClick={() => transport.toggle()} />
      <LoopChip seconds={tr.loopSeconds} loop={!!transport.clock.state.looping} onSeconds={tr.setLoopSeconds} onLoop={(on) => transport.clock.set({ looping: on })} />
    </>
  )
}

/* Undo and Redo on the screen's history */
export function UndoRedo() {
  const { canUndo, canRedo } = useComposeState()
  return (
    <>
      <PhoneButton icon="undo" label="Undo" disabled={!canUndo} onClick={labsAction('undo')} />
      <PhoneButton icon="redo" label="Redo" disabled={!canRedo} onClick={labsAction('redo')} />
    </>
  )
}
