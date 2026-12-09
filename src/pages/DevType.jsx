import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Input, LabeledControl } from '@kolkrabbi/kol-component'
import Canvas from '../typelab/canvas/Canvas.jsx'
import { layoutText } from '../typelab/layout.js'
import { PARAMS } from '../typelab/params.js'
import { newProject, LAYERS } from '../typelab/project.js'
import { paramsAt, setKey, newMotion } from '../typelab/motion.js'

/* #/dev/type: the type lab's engine and canvas copied into src/typelab/ (plan 68 1.1), proved before any screen is
   built. A project, its string, the 13 parameters as plain number fields, and Play running a clip of weight 40 to 200
   over 2 s on the time axis (the lab's motion.js). Dev server only. */
const CLIP = setKey(setKey({ ...newMotion(), duration: 2 }, 'weight', 'weight', 0, 40), 'weight', 'weight', 1, 200)

export default function DevType() {
  const [project, setProject] = useState(() => newProject('Dev'))
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const last = useRef(0)
  useEffect(() => {
    if (!playing) return undefined
    let raf
    last.current = performance.now()
    const tick = (now) => {
      const dt = (now - last.current) / 1000 / CLIP.duration
      last.current = now
      setT((v) => (v + dt) % 1)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])
  const params = playing ? paramsAt(project.params, CLIP, t) : project.params
  const layout = useMemo(() => layoutText(project.text, params, project.locks, project.overrides), [project, params])
  const setParam = (k, v) => setProject((p) => ({ ...p, params: { ...p.params, [k]: v } }))
  return (
    <div className="flex h-full min-h-0" data-dev-type>
      <div className="flex w-72 shrink-0 flex-col gap-2 overflow-y-auto p-4">
        <LabeledControl variant="kolbox" horizontal label="text">
          <Input variant="kolbox" aria-label="text" value={project.text} onChange={(e) => setProject((p) => ({ ...p, text: e.target.value }))} className="min-w-0 flex-1" />
        </LabeledControl>
        {Object.entries(PARAMS).map(([k, d]) => (
          <LabeledControl key={k} variant="kolbox" horizontal label={d.label}>
            <Input variant="kolbox" type="number" aria-label={d.label} data-param={k} min={d.min} max={d.max} step={d.step || 1} value={project.params[k]}
              onChange={(e) => { const n = parseFloat(e.target.value); if (Number.isFinite(n)) setParam(k, n) }} className="min-w-0 flex-1" />
          </LabeledControl>
        ))}
        <Button variant="kolbox" pressed={playing} aria-pressed={playing} onClick={() => setPlaying((p) => !p)} data-play>{playing ? 'Pause' : 'Play'}</Button>
      </div>
      <div className="relative min-w-0 flex-1 bg-(--kol-kolbox-canvas)">
        <Canvas layout={layout} params={params} view={LAYERS} tool="select" mode="generate" caret={0} edited={-1} sel={null}
          fit={{ l: 24, r: 24 }} onSelect={() => {}} onEdit={() => {}} />
      </div>
    </div>
  )
}
