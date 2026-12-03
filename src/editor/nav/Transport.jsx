import { Input } from '@kolkrabbi/kol-component'
import { ToolRailSlot } from '@kolkrabbi/kol-component'
import { ToolRail } from '../shell/frame/ToolRail.jsx'

/* AppFloatNav: fxr's own transport (plan 64 1.4), on Labs, Morph and the Editor. Copied from KOL's AppFloatNav (kol-shell
   AppFloatNav.jsx, its kolbox transport, `TransportKolbox`; the phone nav and the other looks are KOL's), its time's type
   (kol-theme `.kol-transport--kolbox .kol-transport-time`) rewritten as utilities on kolbox's tokens. It keeps KOL's name
   and props so its three users change one import line (`variant` and `transport` are passed and not read).
   On ToolRail's shell (fxr's, the frame's): Play and Pause each a slot with the current state lit, Rewind, Stop and the
   time (mono 12 / 16 in the ink); after a rule, Loop and its length ("Loop / 4 s", the length's words as the field's
   prefix, on one line, the value hugging its text), the Timeline slot (`onTimeline`, lit while `timeline` is up) and
   `more` (further slots). The length commits on Enter or blur; a unit is part of the value.
   `rewindLabel`: the Rewind slot's name (the type lab's "To the start", plan 68 2.3); unset, Rewind as before. */
export default function AppFloatNav({ playing = false, time = 0, loop = false, loopLength = 4, timeline = false, onPlay, onRewind, onStop, onLoop, onLoopLength, onTimeline, more, rewindLabel = 'Rewind', className = '' }) {
  const length = `${loopLength} s`
  const commit = (e) => {
    const n = parseFloat(e.target.value)
    if (n > 0) onLoopLength?.(n)
    else e.target.value = length
  }
  return (
    <ToolRail
      variant="kolbox"
      className={className}
      end={
        <>
          <ToolRailSlot icon="repeat" label="Loop" lit={loop} onClick={() => onLoop?.(!loop)} />
          <Input variant="kolbox"
            key={length}
            prefix="Loop /"
            aria-label="Loop length in seconds"
            defaultValue={length}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            hug
            className="[&>span:first-child]:w-auto [&>span:first-child]:whitespace-nowrap"
          />
          {onTimeline && <ToolRailSlot icon="panel-bottom" label="Timeline" lit={timeline} onClick={onTimeline} />}
          {more}
        </>
      }
    >
      <ToolRailSlot icon="play" label="Play" lit={playing} onClick={() => onPlay?.(true)} />
      <ToolRailSlot icon="pause" label="Pause" lit={!playing} onClick={() => onPlay?.(false)} />
      <ToolRailSlot icon="rewind" label={rewindLabel} onClick={onRewind} />
      <ToolRailSlot icon="stop" label="Stop" onClick={onStop} />
      <span className="w-16 px-2 font-mono text-value text-text tabular-nums">{time.toFixed(2)} s</span>
    </ToolRail>
  )
}
