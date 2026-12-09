/* A letter's frame (plan 07, W1 — his original #66, Figma 29:11980): a bare 16:9
 * surface whose content is fixed — ascender → descender fills 81% of the height,
 * the spec lines run full width, the companions sit in the descender band.
 * Nothing pans inside a frame; the canvas moves the frame. */

import { useLayoutEffect, useRef, useState } from 'react'
import Canvas from '../canvas/Canvas.jsx'
import Specimen from '../Specimen.jsx'

const RATIO = 630 / 1120 /* the frame is 16:9 — 1120 × 630 at 100% (Figma 29:11980) */

export default function Frame({ w, h, layout, params, locks, overrides, canvasProps, companions, ...rest }) {
  /* the letter stays put while a parameter moves (plan 14, 1.8): the scale is the em's (1000 units over 81% of the
   * height), the baseline sits where an 800 ascender puts it, and the letter's origin is fixed 290 units left of
   * the middle. The lines move; the letter grows from its own origin. */
  const s = (0.81 * h) / 1000
  const base = 0.1 * h + 800 * s
  const band = 200 * s
  /* fxr (plan 68 2.1, his ruling: one ground colour, edges are 1 px lines): the frame is a line in the border ink on
   * the canvas's ground, no second surface (was the lab's sunken surface). Plan 69 1.1: the companions in the muted
   * ink, their caption in fxr's label type */
  return (
    <div className="relative overflow-hidden border border-ui-line" style={{ width: w, height: h }} {...rest}>
      <Canvas {...canvasProps} layout={layout} params={params} frameT={{ z: s, x: w / 2 - 290 * s, y: base }} specFull />
      {companions && (
        <div className="pointer-events-none absolute inset-x-0 flex flex-col items-center gap-1" style={{ top: base + band * 0.16 }} data-companions>
          <Specimen text={companions} params={params} locks={locks} overrides={overrides} className="text-oq-64" style={{ height: band * 0.5 }} />
          <span className="text-label text-oq-64">companions</span>
        </div>
      )}
    </div>
  )
}

/* A frame that fills its box at 16:9 (the Code view's letter) */
export function FitFrame(props) {
  const ref = useRef(null)
  const [box, setBox] = useState(null)
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => { const r = el.getBoundingClientRect(); setBox({ w: r.width, h: r.height }) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const w = box ? Math.min(box.w, box.h / RATIO) : 0
  return (
    <div ref={ref} className="flex min-h-0 flex-1 items-center justify-center">
      {box && <Frame w={w} h={w * RATIO} {...props} />}
    </div>
  )
}
