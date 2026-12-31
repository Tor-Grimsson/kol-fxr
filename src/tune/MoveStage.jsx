import { useEffect, useMemo, useRef, useState } from 'react'
import { Transport } from '@kolkrabbi/kol-shell'
import { ToolSplit } from '@kolkrabbi/kol-component'
import { MOVE_HELP, MOVE_LABELS, MOVE_SPEC, between, movesOf, partsSvg, secondsOf, swing } from './move.js'
import { isRuled } from './engine/rules.js'

/* THE MOVING FORM ON THE TUNER'S STAGE (plan 105 1.5): the transport at the stage's foot and, while it runs or stands paused,
   the form alone over the board, on the board's own sheet and at its own place. Stop gives the board back. Play with no roll to go to
   picks the next one. What is picked is what shows: while it stands paused, any change (a roll, the rule set, a setting, the
   reference) ends it and gives the board back; while it runs, it runs on with the change. Only The mark moves (./move.js), so
   Your own parts has neither the transport nor the Move section. The frames are written straight into the drawing, so nothing else on the screen is drawn again. */
export default function MoveStage({ store }) {
  const s = store.use()
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(null)
  const at = useRef(0), drawing = useRef(null)
  const gen = s?.gen, ends = useMemo(() => (gen ? movesOf(gen) : null), [gen]), seconds = gen ? secondsOf(gen) : 4
  const on = s?.tab === 'generate' && !isRuled(gen), loop = gen?.moveLoop !== false
  const draw = () => { if (ends && drawing.current) drawing.current.innerHTML = partsSvg(between(ends, swing(at.current)), 480 * (Math.max(0.4, Math.min(1.4, +gen.size || 1))), 'var(--kol-construction-form)', 'stage') }
  const drawRef = useRef(draw)
  drawRef.current = draw
  useEffect(() => { if (!on || !ends) { setPlaying(false); setT(null); at.current = 0 } }, [on, ends])
  useEffect(() => { if (!playing) { at.current = 0; setT(null) } }, [gen, s?.reference]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { drawRef.current() }, [ends, t != null])
  useEffect(() => {
    if (!playing) return undefined
    let raf, last = performance.now()
    const step = (now) => {
      const n = at.current + (now - last) / 1000 / seconds
      /* Loop off: there and back once, then the board again */
      if (n >= 1 && !loop) { at.current = 0; setPlaying(false); setT(null); return }
      at.current = n % 1
      last = now
      drawRef.current(); setT(at.current)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [playing, seconds, loop])
  if (!on) return null
  const play = (go) => {
    if (go && !ends) store.set((x) => ({ gen: { ...x.gen, moveTo: ((+x.gen.random || 0) % 24) + 1 } }))
    if (go) setT(at.current)
    setPlaying(go)
  }
  return (
    <>
      {t != null && ends && (
        <div className="absolute inset-0 z-[7] bg-(--kol-kolbox-canvas) p-6" data-theme="dark" data-move-stage={t.toFixed(3)}>
          <svg viewBox="-600 -400 1200 800" data-theme="light" data-theme-variant="kolbox" role="img" aria-label="The form moving between two rolls" className="block h-full w-full" style={{ backgroundColor: 'var(--kol-construction-ground)' }}>
            <g ref={drawing} />
          </svg>
        </div>
      )}
      <div className="absolute bottom-10 left-1/2 z-[8] -translate-x-1/2" data-move-transport>
        <Transport playing={playing} time={(t ?? 0) * seconds} loop={loop} length={seconds}
          before={<><ToolSplit icon="rewind" label="To the start" onClick={() => { at.current = 0; if (t != null) setT(0); draw() }} /><ToolSplit icon="stop" label="Stop" onClick={() => { setPlaying(false); at.current = 0; setT(null) }} /></>}
          onPlay={play} onLength={(n) => store.set((x) => ({ gen: { ...x.gen, moveSeconds: Math.min(20, Math.max(1, n)) } }))} onLoop={(v) => store.set((x) => ({ gen: { ...x.gen, moveLoop: v } }))} />
      </div>
    </>
  )
}

/* the right rail's rows, under Generate's Layout tab (./TunePanel.jsx SystemPanel `own`): the roll the form goes to, and,
   once there is one, how long there and back takes */
export const moveRows = (store, gen) => ({
  spec: +gen.moveTo > 0 ? MOVE_SPEC : { moveTo: MOVE_SPEC.moveTo },
  values: { moveTo: gen.moveTo ?? 0, moveSeconds: gen.moveSeconds ?? 4 }, labels: MOVE_LABELS, help: MOVE_HELP,
  onChange: (k, v) => store.set((x) => ({ gen: { ...x.gen, [k]: +v } })),
})
