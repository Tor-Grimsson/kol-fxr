import { useEffect, useRef, useState } from 'react'
import { AssetGrid, Button, LabeledControlSection } from '@kolkrabbi/kol-component'
import { loopById, presetById, presetLayerPatch, presetParams, transport, useLabsLayer } from './engine.js'
import { filterById } from '../../filters'
import { makeStage } from '../compose/filterChain.js'
import { schemaDefaults } from '../params/schema.js'
import { pictureValues, keyOf } from '../../generate/lineSwell/labs.js'
import { LISTED_STYLES, paramsFor, presetsOf, schemaFor } from '../../generate/index.js'
import { fillMarks } from '../../generate/geom.js'
import { generateMarks } from '../generate/generateCore'
import { generatePatch } from '../generate/labsGenerate'
import { readPicture } from '../generate/usePicture.js'
import { pictureField, placedPicture } from '../../generate/picture.js'
import { PictureButtons, PictureThumb } from './PictureRow.jsx'
import { asPhoto, keptPicture, onPicture, rememberPicture } from './picture.js'

/* FROM A PICTURE (plan 104 4.1): upload or pick once, then every tool that takes a picture as a tile drawn from it: the
   swells, the Generate styles, the effects. A tile puts its tool on the stage on that picture, moving: one value under
   Motion swings and the transport plays. The tools stay where they are in the catalog. */
const SWELLS = [['piano-shape', 'Piano'], ['piano-shape-half', 'Piano half'], ['image-relief', 'Relief'], ['image-inverted', 'Inverted'], ['master', 'Swell'], ['warp', 'Warp'], ['radial', 'Radial'], ['moire', 'Moire']]
const EFFECTS = ['dither', 'fx-halftone-dither', 'fx-ascii']
const STYLES = LISTED_STYLES.filter((s) => schemaFor(s.id).some((r) => r.key === 'fKind'))
/* how a tool opens on a picture where its first preset was set for a shape: lines enough to read a face by. Chosen by eye
   on a portrait (plan 104 3.1); everything else is the tool's own */
const OPEN = {
  'piano-shape': { count: 30 }, 'piano-shape-half': { count: 30, levels: 4 }, 'image-relief': { scale: 1, count: 44 }, 'image-inverted': { count: 44 },
  master: { preset: 'lines', keys: 0, solid: 0, density: 1.2 }, warp: { count: 40, bend: 3, wave: 0, swell: 0.8, weight: 0.3 }, radial: { count: 34, hole: 0.2, thin: 0.06, thick: 0.95 }, moire: { count: 60 },
  lineScreen: { count: 70, fill: 0.95, hair: 0.8, edge: 'taper', smooth: 0 }, dotScreen: { cols: 70, rows: 0, size: 1.15, stretch: 1, min: 0 },
  radialArray: { count: 180, cx: 0.5, cy: 0.5, r0A: 0.04, r0B: 0.04, r1A: 1.45, r1B: 1.45, wA: 0.9, wB: 0.9, rotA: 0, rotB: 0 }, symbolGrid: { cols: 80, rows: 70, empty: 0, stroke: 3, wave: 0, grain: 0, ragged: 0, widthBy: 1 }, stipple: { spacing: 7, dot: 0.45, gamma: 1.7 }, mosaic: { cols: 60 },
}
/* the value each style opens moving */
const MOVES = { radialArray: 'start' }
const moveOf = (style) => ({ motion: MOVES[style] ?? 'fGamma', motionKind: 'swing', motionAmount: 0.15 })
const FX = { dither: { style: 'spots' } }
const keyed = (vals) => Object.fromEntries(Object.entries(vals).map(([k, v]) => [keyOf(k), v]))

const TOOLS = [
  ...SWELLS.map(([form, label]) => ({ id: form, label, kind: 'swell' })),
  ...STYLES.map((s) => ({ id: s.id, label: s.label, kind: 'style' })),
  /* a tile opens one style of its effect, so it takes the style's name where it has one (filters/families.js) */
  ...EFFECTS.map(filterById).filter(Boolean).map((f) => ({ id: f.id, label: f.styleLabel ?? f.label, kind: 'effect', def: f })),
]

const W = 400, H = 400
async function drawTile(cv, tool, pic) {
  const g = cv.getContext('2d')
  g.setTransform(1, 0, 0, 1, 0, 0)
  if (tool.kind === 'swell') {
    const p = presetById(`lineswell-board-${tool.id}`)
    loopById(p.loop).draw(g, 0, W, H, { ...presetParams(p), ...keyed({ ...pictureValues(tool.id), ...OPEN[tool.id] }), picture: pic })
    return
  }
  if (tool.kind === 'style') {
    /* at the canvas's size, so a style set in px reads as it will on the stage */
    const k = 1080 / W, l = { type: 'generate', id: `tile-${tool.id}`, ...paramsFor(tool.id, presetsOf(tool.id)[0]?.id), w: 1080, h: H * k, picture: pic }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H)
    g.scale(1 / k, 1 / k)
    g.fillStyle = '#FFFFFF'
    fillMarks(g, generateMarks({ ...l, ...onPicture(l), ...OPEN[tool.id] }, null))
    return
  }
  const L = pictureField(pic.src)
  const src = Object.assign(document.createElement('canvas'), { width: W, height: H }), sg = src.getContext('2d', { willReadFrequently: true })
  const b = placedPicture(pic, W, H, L)
  sg.drawImage(pic.still, b.imgX, b.imgY, b.imgW, b.imgH)
  /* Dither grows its texture, half a second's work in one go: a tile grows it a few steps a frame instead */
  const p = { ...schemaDefaults(tool.def.params), ...FX[tool.id], id: `tile-${tool.id}`, warm: 0 }
  tool.def.apply(g, src, W, H, p, 0)
  if (tool.id !== 'dither') return
  for (let i = 1; i <= 120; i++) {
    tool.def.apply(g, src, W, H, p, i / 120)
    if (i % 4 === 0) await frameGap()
  }
}

/* the picture itself, for the effects' tiles */
const stills = new Map()
const stillOf = (pic) => {
  if (!stills.has(pic.src)) {
    stills.clear()
    stills.set(pic.src, new Promise((done) => {
      const el = pic.srcType === 'video' ? Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' }) : new Image()
      if (/^https?:/.test(pic.src)) el.crossOrigin = 'anonymous'
      if (pic.srcType === 'video') { el.onloadeddata = () => { el.onseeked = () => done(el); el.currentTime = 1 / 240 } } else el.onload = () => done(el)
      el.onerror = () => done(null)
      el.src = pic.src
    }))
  }
  return stills.get(pic.src)
}
/* the picture's field, read in if it is not yet */
const fieldReady = (pic) => new Promise((done) => { const look = () => (readPicture(pic, look).waits ? null : done()); look() })

/* tiles draw one at a time, a frame apart, so the rail stays under the finger */
let queue = Promise.resolve()
const frameGap = () => new Promise((r) => { requestAnimationFrame(() => setTimeout(r)) })
function Tile({ tool, pic }) {
  const ref = useRef(null)
  useEffect(() => {
    let live = true
    queue = queue.then(async () => {
      if (!live) return
      await fieldReady(pic)
      const still = tool.kind === 'effect' ? await stillOf(pic) : null
      await frameGap()
      if (!live || !ref.current || (tool.kind === 'effect' && !still)) return
      try { await drawTile(ref.current, tool, { ...pic, still }) } catch { /* a tool that cannot draw here stays blank */ }
    })
    return () => { live = false }
  }, [tool, pic])
  return <canvas ref={ref} width={W} height={H} aria-hidden className="block w-full bg-ui-field" />
}

export default function FromPicture({ onPicked }) {
  const { layer, setOnly } = useLabsLayer()
  const root = useRef(null)
  const [pic, setPic] = useState(() => keptPicture(layer))
  /* what Remove gives back: the tool as its own first preset draws it */
  const before = (base, on) => Object.fromEntries(Object.keys(on).map((k) => [k, base[k]]))
  const pick = (tool) => {
    rememberPicture(pic)
    if (tool.kind === 'swell') {
      const base = presetLayerPatch(presetById(`lineswell-board-${tool.id}`), 'lineswell')
      const on = keyed({ ...pictureValues(tool.id, true), ...OPEN[tool.id] })
      setOnly('loop', { ...base, ...on, picture: pic, _beforePicture: before(base, on) })
    } else if (tool.kind === 'style') {
      const patch = generatePatch(layer, tool.id, presetsOf(tool.id)[0]?.id)
      const on = { ...onPicture({ ...patch, genStyle: tool.id }, 'generate'), ...OPEN[tool.id], ...moveOf(tool.id) }
      setOnly('generate', { ...patch, ...on, picture: pic, _beforePicture: before(patch, on) })
    } else {
      const stage = makeStage(tool.id)
      setOnly('photo', { ...asPhoto(pic), filters: [{ ...stage, params: { ...stage.params, ...FX[tool.id] } }], fxGroup: null })
      window.dispatchEvent(new CustomEvent('kol:open-effects'))
    }
    transport.play()
    /* the tool's settings open from their top, not where the tiles were scrolled to */
    for (let el = root.current; el; el = el.parentElement) if (el.scrollTop) el.scrollTop = 0
    onPicked?.()
  }
  return (
    <div ref={root} data-from-picture>
      <LabeledControlSection variant="editor">
        <div className="flex flex-col gap-2">
          {pic && <PictureThumb pic={pic} />}
          <PictureButtons onPick={setPic}>{pic && <Button className="flex-1" onClick={() => { rememberPicture(null); setPic(null) }}>Remove</Button>}</PictureButtons>
        </div>
      </LabeledControlSection>
      {pic && (
        <LabeledControlSection variant="editor">
          <AssetGrid cols={2} nameWrap data-picture-tiles onPick={({ id }) => pick(TOOLS.find((t) => t.id === id))}
            tiles={TOOLS.map((t) => ({ id: t.id, 'data-tile': t.id, label: t.label, preview: <Tile tool={t} pic={pic} /> }))} />
        </LabeledControlSection>
      )}
    </div>
  )
}
