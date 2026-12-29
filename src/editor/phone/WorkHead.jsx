import { MobileTools, PhoneHoldButton } from '@kolkrabbi/kol-shell'
import { getPhoneRoll, useRollNames } from './phone.js'
import { transport, useComposeState, useTransport } from '../labs/engine.js'
import { labsAction } from '../ui/MenuMain.jsx'
import './phone.css'

/* THE RAIL'S HEAD in Labs, Morph and the Randomiser on mobile: KOL's MobileTools (one Play, the loop's length, Undo and
   Redo, then the screen's own) and the one Roll. It is a part of its own because the engine's clock draws it again on
   every tick. fxr's own row is in `_local/retired/148-mobile-views-to-kol/`. */
const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 30]
const secs = (n) => `${Math.round(n * 100) / 100} s`

/* Roll: a tap rolls what the body hands first, a long press lists every roll the body has */
function RollTap() {
  if (!useRollNames()) return null
  return <PhoneHoldButton label="Roll" icon="dices" rows={getPhoneRoll().map((r, i) => ({ label: r.label, run: () => getPhoneRoll()?.[i]?.run() }))} />
}

export default function WorkHead({ history = true, tools = [], roll = true }) {
  const tr = useTransport()
  const { canUndo, canRedo } = useComposeState()
  const looping = !!transport.clock.state.looping
  return (
    <>
      <MobileTools tools={[
        { icon: tr.playing ? 'pause' : 'play', label: tr.playing ? 'Pause' : 'Play', onPress: () => transport.toggle() },
        { icon: 'repeat', label: 'Loop length', text: secs(tr.loopSeconds), menu: [
          [{ label: 'Loop', check: looping, run: () => transport.clock.set({ looping: !looping }) }],
          LENGTHS.map((n) => ({ label: secs(n), check: Math.abs(n - tr.loopSeconds) < 0.01, run: () => tr.setLoopSeconds(n) })),
        ] },
        ...(history ? [
          { icon: 'undo', label: 'Undo', disabled: !canUndo, onPress: labsAction('undo') },
          { icon: 'redo', label: 'Redo', disabled: !canRedo, onPress: labsAction('redo') },
        ] : []),
        ...tools,
      ]} />
      <span className="flex-1" />
      {roll && <RollTap />}
    </>
  )
}
