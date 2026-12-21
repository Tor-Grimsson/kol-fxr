import { ToolRail, Transport } from '@kolkrabbi/kol-shell'
import { transport, useTransport } from './engine.js'
import { useChainRolls } from './Rolls.jsx'
import { getPhoneRoll, useHasRoll } from '../phone/phone.js'
import { ToolSplit } from '@kolkrabbi/kol-component'

/* The engine's clock as kolbox's parts read it: the position in the loop in seconds, the loop's length and the loop
   switch (the DS clock's own `looping`). It re-renders on every tick, so only the leaf that draws the time calls it. */
export function useClock() {
  const tr = useTransport()
  return {
    ...tr,
    time: tr.t * tr.loopSeconds,
    loop: !!transport.clock.state.looping,
    setLoop: (on) => transport.clock.set({ looping: on }),
  }
}

/* The transport on the engine's clock (plan 115 4.1, his P18: kol-shell's Transport, nothing added inside it): play and
   pause, rewind, stop, the time, loop and its length. Undo, Redo, Output and File are the menus' and their keys; ⇧\
   still hides the rails. */
export default function LabsTransport() {
  const c = useClock()
  return (
    <Transport
      playing={c.playing}
      time={c.time}
      loop={c.loop}
      length={Math.round(c.loopSeconds * 100) / 100}
      onPlay={(on) => (on ? c.play() : c.pause())}
      before={<><ToolSplit icon="rewind" label="Rewind" onClick={c.rewind} /><ToolSplit icon="stop" label="Stop" onClick={c.stop} /></>}
      onLoop={c.setLoop}
      onLength={c.setLoopSeconds}
    />
  )
}

/* THE DICE (plan 115 4.1, his P19: "ROLL I think should take dice icon in Toolbar ... ToolSplit and on click we get the
   randomise options"): a press rolls the piece, the arrow lists each part to roll. An effect's are its chain's rolls
   (labs/Rolls.jsx); a generative piece's are the ones its body hands up (Generative.jsx, the phone's Roll rows) */
export function LabsDice({ layer }) {
  if (!layer) return null
  return <Dice key={layer.id} layer={layer} />
}
function Dice({ layer }) {
  const chain = useChainRolls(layer)
  useHasRoll()
  const groups = layer.type === 'photo'
    ? chain.map((g) => g.rows.map((r) => ({ ...r, label: g.label === 'Effects' ? r.label : `${g.label}: ${r.label}` }))).filter((g) => g.length)
    : [getPhoneRoll() ?? []].filter((g) => g.length)
  const first = groups[0]?.[0]
  if (!first) return null
  return (
    <ToolRail>
      <ToolSplit icon="dices" label={first.label} variant="action" groups={groups} onSelect={(r) => r.run?.()} onClick={first.run} menuLabel="Roll" placement="top-start" data-labs-dice />
    </ToolRail>
  )
}
