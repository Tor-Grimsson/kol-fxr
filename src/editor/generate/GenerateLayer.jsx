/* GenerateLayer — the canvas render of a `generate` layer (plan 52 § 1.1): one SVG, the ground rect and
 * one path, recomputed only when a param that draws changes (moving the layer reuses the marks). A style in motion, or one
 * on a clip (plan 104 3.3, 3.4), draws the same marks to a canvas on every step of the transport; the export is the path
 * either way (compose/build.js). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { fillMarks, marksD, marksPath } from '../../generate/geom.js'
import { generateMoves } from '../../generate/motion.js'
import { usePreviewDpr } from '../lib/previewScale'
import { useTransportCtx } from '../params/transport'
import { drawTick, isRendering } from '../params/clock.js'
import { transport } from '../params/transport.js'
import { pictureSampler } from '../../generate/picture.js'
import { useFrameReady } from '../compose/frameReady.js'
import { readPicture } from './usePicture.js'
import { resolveColor } from '../compose/state'
import { generateKey, generateMarks, ringCache, imageSamplers } from './generateCore'
import { useGenerateRings } from './rings'
import { useGenerateFont } from './useGenerateFont'
import { useGenerateImage } from './useGenerateImage'

const readsOwn = (l) => (l.fKind === 'image' || l.gKind === 'image') && !l.fImgLayer && !!l.picture?.src

export default function GenerateLayer(props) {
  const { layer } = props
  const moving = layer._live || generateMoves(layer) || (readsOwn(layer) && layer.picture.srcType === 'video')
  return moving ? <Moving {...props} /> : <Still {...props} />
}

/* WHEN A STYLE IS TOO SLOW TO PLAY (plan 104 3.3): one that takes longer than 25 ms a frame reads its field in longer
   steps while it plays, and whole again when it holds still and in the export. The marks stay the same ones */
const SLOW = 25
const COARSE = {
  lineScreen: (l) => ({ ...l, sample: Math.max(8, l.sample ?? 4) }),
  radialArray: (l) => ({ ...l, raySample: Math.max(14, l.raySample ?? 4) }),
}

function Moving({ layer, palette, layerStyle }) {
  const ref = useRef(null)
  const last = useRef(null)
  const cost = useRef(0)
  const [, again] = useState(0)
  const rings = useGenerateRings(layer)
  const fontVer = useGenerateFont(layer)
  const photo = useGenerateImage(layer)
  const tctx = useTransportCtx(true)
  const at = drawTick()
  const ready = useFrameReady(true)
  const dpr = usePreviewDpr()
  const w = Math.max(1, layer.w ?? 1), h = Math.max(1, layer.h ?? 1)
  const ink = resolveColor(layer.color, palette) ?? '#FFFFFF'
  const bg = layer.bg == null ? null : resolveColor(layer.bg, palette)
  useEffect(() => {
    const cv = ref.current
    const pic = readsOwn(layer) ? readPicture(layer.picture, () => again((n) => n + 1)) : { id: 0, waits: false }
    if (pic.waits) return
    const playing = transport.isPlaying() && !isRendering()
    const sig = [layer, tctx.t, dpr, pic.id, rings, fontVer, photo, ink, bg, playing]
    if (last.current && sig.every((v, i) => v === last.current[i])) { ready(at, dpr); return }
    last.current = sig
    const from = performance.now()
    ringCache.set(layer.id, rings)
    if (photo || !readsOwn(layer)) imageSamplers.set(layer.id, photo)
    const coarse = playing && cost.current > SLOW && COARSE[layer.genStyle]
    const m = generateMarks(coarse ? coarse(layer) : layer, rings)
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr)
    if (cv.width !== bw) cv.width = bw
    if (cv.height !== bh) cv.height = bh
    const g = cv.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    if (bg) { g.fillStyle = cssColor(cv, bg); g.fillRect(0, 0, w, h) }
    g.fillStyle = cssColor(cv, ink)
    if (playing && opaque(g.fillStyle)) fillMarks(g, m)
    else { marksPath(g, m); g.fill() }
    if (!coarse) cost.current = cost.current ? cost.current * 0.8 + (performance.now() - from) * 0.2 : performance.now() - from
    ready(at, dpr)
  })
  return <canvas ref={ref} data-layer-id={layer.id} style={{ position: 'absolute', left: layer.x, top: layer.y, width: w, height: h, cursor: 'move', ...layerStyle }} />
}
/* a canvas reads an opaque colour back as #rrggbb */
const opaque = (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)
/* a theme colour as the canvas takes it */
const cssColor = (el, c) => { const v = /^var\((--[^),\s]+)/.exec(c ?? ''); return v ? getComputedStyle(el).getPropertyValue(v[1]).trim() || '#FFFFFF' : c }

function Still({ layer, palette, layerStyle }) {
  const rings = useGenerateRings(layer)
  const fontVer = useGenerateFont(layer)
  const photo = useGenerateImage(layer)
  /* the piece's own picture (plan 104 1.1): drawn again when it lands */
  const [, again] = useState(0)
  const own = readsOwn(layer)
  useEffect(() => { if (own) readPicture(layer.picture, () => again((n) => n + 1)) }, [own, layer.picture])
  const image = photo ?? (own ? pictureSampler(layer.picture, layer, 0) : null)
  const key = generateKey(layer)
  /* eslint-disable-next-line react-hooks/exhaustive-deps -- `key` (+ the mask's rings) is the whole dependency */
  const d = useMemo(() => { ringCache.set(layer.id, rings); imageSamplers.set(layer.id, image); return marksD(generateMarks(layer, rings, image)) }, [key, rings, fontVer, image])
  const ink = resolveColor(layer.color, palette) ?? '#FFFFFF'
  const bg = layer.bg == null ? null : resolveColor(layer.bg, palette)
  const w = Math.max(1, layer.w ?? 1), h = Math.max(1, layer.h ?? 1)
  return (
    <svg
      data-layer-id={layer.id}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: 'absolute', left: layer.x, top: layer.y, overflow: 'hidden', cursor: 'move', ...layerStyle }}
    >
      {bg && <rect width={w} height={h} fill={bg} />}
      {d && <path d={d} fill={ink} />}
    </svg>
  )
}
