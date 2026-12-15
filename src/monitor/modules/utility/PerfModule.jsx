// PerfModule — 4HP 1U, system resource monitor
// Direct DOM refs — no React re-renders, avoids layout cascade in zoomed rack. The face is KOL's `ModulePerf`
// (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.3); the readings and their colours are written here.

import { useEffect, useRef } from 'react'
import { ModulePerf } from '@kolkrabbi/kol-hardware'
import { useCasePower } from '../../hooks/useCasePower.jsx'
import Module from './Module'

export default function PerfModule({ id = 'perf1' }) {
  const { timingRef } = useCasePower()
  const msRef = useRef(null)
  const fpsRef = useRef(null)
  const modRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      const t = timingRef.current
      const ms = t.evalMs ?? 0
      const pct = Math.round((ms / 16.67) * 100)
      const color = pct < 120 ? 'var(--kol-ctl-led-green)' : pct < 180 ? 'var(--kol-ctl-led-yellow)' : 'var(--kol-ctl-led-red)'

      if (msRef.current) {
        msRef.current.textContent = `${ms.toFixed(1)}ms`
        msRef.current.style.color = color
      }
      if (fpsRef.current) fpsRef.current.textContent = `${t.fps ?? 0}fps`
      if (modRef.current) modRef.current.textContent = `${t.moduleCount ?? 0}mod`
      if (barRef.current) {
        barRef.current.style.height = `${Math.min(100, Math.round(pct / 3))}%`
        barRef.current.style.backgroundColor = color
      }
    }, 250)
    return () => clearInterval(interval)
  }, [timingRef])

  return (
    <Module label="Perf" enabled={true} u={1}>
      <ModulePerf barRef={barRef} msRef={msRef} fpsRef={fpsRef} modRef={modRef} ms="0.0ms" fps="60fps" mods="0mod" />
    </Module>
  )
}
