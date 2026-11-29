/* The Glyph view's canvas (plan 07, 1.1): the edited letter's frame on an infinite
 * canvas — one board, one glyph. Pinch / ⌥-scroll zooms at the pointer, scroll pans —
 * the frame moves; its content is fixed. Picking another letter swaps the board.
 * Each frame: the header row 12 above a 1120 × 630 surface (Figma 29:11980).
 * fxr (plan 68 1.1): the header's SceneBreadcrumb and ZoomReadout (kol-shell) are cut; the zoom is the frame's own
 * (the right rail's second row) and the crumb has no place in fxr's frame. The empty row keeps the frame's place. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Frame from './Frame.jsx'

const FW = 1120, FH = 630, GAP = 200, HEAD = 30

/* fxr (plan 68 2.1), each unset as before: `zoomTo` { n, z } zooms about the middle, `fitKey` fits the frame again, and
 * `onView({ z, font })` hands back the zoom shown (the frame's, 1 = 100%) and the letter's font units on screen
 * ({ z: px per unit, x: its origin, y: its baseline }) for the frame's zoom field and ruler. Plan 70 1.2: `onGround()`, a
 * click on the ground round the frames (the way back out to the string) */
export default function GlyphWorld({ letters, focus, onPick, onGround, frameProps, inset = { l: 280, r: 432 }, zoomTo, fitKey, onView }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [t, setT] = useState(null)

  /* the camera that centres frame i between the rails, at zoom z */
  const centre = (i, z, box = size) => ({ z, x: inset.l + (box.w - inset.l - inset.r - FW * z) / 2 - i * (FW + GAP) * z, y: (box.h - FH * z) / 2 + HEAD / 2, focus: letters[i] })
  const fitZ = (box) => Math.min((box.w - inset.l - inset.r) / FW, (box.h - 200) / (FH + HEAD)) * 0.94

  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => { const r = el.getBoundingClientRect(); setSize({ w: r.width, h: r.height }) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const onWheel = (e) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const px = e.clientX - r.left, py = e.clientY - r.top
      setT((v) => {
        if (!v) return v
        if (e.ctrlKey || e.altKey) {
          const z1 = Math.min(8, Math.max(0.05, v.z * Math.exp(-e.deltaY * 0.01)))
          return { ...v, z: z1, x: px - (px - v.x) * (z1 / v.z), y: py - (py - v.y) * (z1 / v.z) }
        }
        return { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => { ro.disconnect(); el.removeEventListener('wheel', onWheel) }
  }, [])

  /* first fit, and a new letter brings its frame into view (keeps the zoom) */
  const i = Math.max(0, letters.indexOf(focus))
  if (size && (!t || t.focus !== focus)) setT(centre(i, t ? t.z : fitZ(size)))

  const zoomN = zoomTo?.n
  useLayoutEffect(() => {
    if (zoomN === undefined || !size) return
    setT((v) => (v ? { ...v, z: zoomTo.z, x: size.w / 2 - (size.w / 2 - v.x) * (zoomTo.z / v.z), y: size.h / 2 - (size.h / 2 - v.y) * (zoomTo.z / v.z) } : v))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomN])
  useLayoutEffect(() => { if (fitKey !== undefined && size) setT(centre(i, fitZ(size))) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey])
  useEffect(() => {
    if (!t || !onView) return
    const s = (0.81 * FH * t.z) / 1000
    onView({ z: t.z, font: { z: s, x: t.x + i * (FW + GAP) * t.z + (FW * t.z) / 2 - 290 * s, y: t.y + 0.1 * FH * t.z + 800 * s } })
  }, [t, i, onView])

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" data-glyph-world data-zoom={t?.z} data-tx={t?.x}
      onClick={(e) => e.target === e.currentTarget && onGround?.()}>
      {t && letters.map((ch, j) => {
        const x = t.x + j * (FW + GAP) * t.z, w = FW * t.z, h = FH * t.z
        if (x > size.w + 50 || x + w < -50) return null
        const p = frameProps(ch, j === i)
        return (
          <div key={ch} className="absolute" style={{ left: x, top: t.y - HEAD }} data-frame-box={ch}>
            <div className="mb-3 flex h-[18px] items-center justify-between" style={{ width: w }} data-frame-header={ch} />
            <Frame w={w} h={h} data-frame={ch} onDoubleClick={() => j !== i && onPick(ch)} {...p} />
          </div>
        )
      })}
    </div>
  )
}
