import { useEffect, useRef } from 'react'
import { drawn, hostDraws } from '../params/clock.js'

/* A FRAME IS DONE WHEN ITS LAYERS SAY SO (plan 75 1.2): every host below that draws to a canvas (or shows a clip)
   registers while mounted, saying whether it redraws on every step of the clock (`moving`), and reports
   `ready(at, dpr)` once its canvas holds the frame of draw tick `at` (read in its render, beside the transport's ctx) at
   backing ratio `dpr`. A render awaits every moving host (clock.framesDrawn) before it reads, atFullRes every host's
   ratio; nothing waits a fixed time. A host that is waiting on an async
   part (a Pixi pass, a raster, a GL host loading, a clip's seek) reports when that lands and it draws again. */
export function useFrameReady(moving) {
  const key = useRef(null)
  if (!key.current) key.current = Symbol('layer host')
  useEffect(() => hostDraws(key.current, moving), [moving])
  return (at, dpr = null) => drawn(key.current, { tick: at, dpr })
}
