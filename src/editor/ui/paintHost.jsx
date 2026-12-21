import { useContext, useEffect, useRef, useState } from 'react'
import { layerDefaults, resolveColor, useComposeState } from '../compose/state'
import { useLayerEdit } from '../compose/useLayerEdit'
import ContentScope from '../compose/ContentScope.jsx'
import { ComposeContext } from '../compose/composeContext'
import { findLayerDeep } from '../compose/helpers'
import { FILL_SOURCES } from '../compose/layerModel'
import { paintAt, paintPatch } from '../compose/paintSlot'
import { paintBackground } from '../compose/paintFill'
import { colorAt, defaultHandles, GRADIENT_KINDS, gradientOf, stopsCss } from '../compose/gradient'
import { setGradientEdit } from '../compose/CanvasGradient.jsx'
import { freeformOf, meshOf } from '../compose/gradientRaster.js'
import { pack } from '../packs'
import { stillToDataUrl } from '../lib/stillUpload'
import { InlineParams } from '../shell/properties/Parameters.jsx'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import { clipKey, saveClip } from '../lib/clipStore'
import { proxied } from '../library/mediaLibrary.js'

/* The paint picker's wiring: KOL's `PopoverPaint` draws it (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.2), this hands
   it fxr's paint. WHERE THE PAINT GOES (plan 60 W1): `slot` names it on the layer (compose/paintSlot.js: the fill, the
   stroke, a fill or stroke row); `layers` writes every selected layer at once; `paint` with `onPaint(next)` holds a
   paint that is not a layer's (the page's). Solid is the caller's (`color`, `opacity`, `onChange`); every other kind
   writes the paint. A change of kind is one undo entry, a stop's drag is one, a colour drag coalesces. fxr's own
   drawing is in _local/retired/107-popover-paint/. */
export const paintKindOf = (f) => (!f?.type ? 'Solid' : f.type === 'gradient' ? 'Gradient' : f.type === 'pattern' ? 'Pattern'
  : f.type === 'video' || f.srcType === 'video' ? 'Video' : 'Image')
const IMAGE_MODES = [{ value: 'fill', label: 'Fill' }, { value: 'fit', label: 'Fit' }, { value: 'crop', label: 'Crop' }, { value: 'tile', label: 'Tile' }]
const VIDEO_MODES = IMAGE_MODES.slice(0, 2)
const SOURCE_LABELS = { pattern: 'Pattern', loop: 'Generator' }
const paramsFor = (source) => { const { x: _x, y: _y, w: _w, h: _h, ...p } = layerDefaults(source); return p }
const round = (v) => Math.round(v * 1000) / 1000

/* the file's colours as hex: every layer's fill, stroke, rows and gradient stops, resolved, first seen first */
function fileColors(layers, palette) {
  const out = []
  const add = (c) => { const h = resolveColor(c, palette); if (typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h) && !out.includes(h.toUpperCase())) out.push(h.toUpperCase()) }
  const paintOf = (p) => { if (p?.type === 'gradient') gradientOf(p).stops.forEach((s) => add(s.color)) }
  const walk = (ls) => (ls ?? []).forEach((l) => {
    add(l.color); add(l.stroke); paintOf(l.fill); paintOf(l.strokePaint)
    ;[...(l.fills ?? []), ...(l.strokes ?? [])].forEach((r) => { add(r.color); paintOf(r.paint) })
    walk(l.children)
  })
  walk(layers)
  return out
}
/* Libraries (plan 60 W1.2): the file's colour styles and the colours it uses; the plus saves the colour shown as a new
   style. Outside a file (Labs, the Randomiser) there is no library */
export function useColorLibrary(onPick) {
  const file = useContext(ComposeContext)
  if (!file) return undefined
  return {
    styles: (file.styles?.colors ?? []).map((st) => ({ id: st.id, name: st.name, hex: resolveColor(st.color, file.palette) ?? st.color, opacity: st.opacity })),
    colors: fileColors(file.layers, file.palette),
    onPick,
    onAdd: (c) => file.saveStyle('color', { color: c.hex.toLowerCase(), opacity: (c.opacity ?? 100) / 100 }),
  }
}

function FillParams({ id }) {
  const { layers } = useComposeState()
  const view = findLayerDeep(layers, id)
  const edit = useLayerEdit(view?.id ?? null, { history: 'coalesce' })
  return view ? <InlineParams layer={view} edit={edit} fill /> : null
}

export function usePaint({ layer, layers, slot = 'fill', paint, onPaint, palette, onChange, ...rest }) {
  const { updateLayer, beginTransaction, commitTransaction } = useComposeState()
  const [sel, setSel] = useState(0)
  const targets = layers?.length ? layers : layer ? [layer] : []
  const live = useRef(targets)
  live.current = targets
  const fill = onPaint ? paint ?? null : paintAt(layer, slot)
  const fillRef = useRef(fill)
  fillRef.current = fill
  const kind = paintKindOf(fill)
  const locked = !onPaint && targets.some((t) => t.locked)
  /* the canvas shows the gradient's dots while this is open on Gradient */
  useEffect(() => {
    if (!layer) return undefined
    setGradientEdit(rest.open && kind === 'Gradient' ? layer.id : null, slot)
    return () => setGradientEdit(null)
  }, [rest.open, kind, layer?.id, slot]) // eslint-disable-line react-hooks/exhaustive-deps

  /* write a paint (or a function of each target's own) to every target: `once` one undo entry, `live` inside the
     caller's transaction, `coalesce` one entry after a quiet 250 ms (a colour dragged) */
  const timer = useRef(null)
  useEffect(() => () => { if (timer.current != null) { clearTimeout(timer.current); commitTransaction() } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const write = (next, mode = 'once') => {
    if (locked) return
    if (mode === 'coalesce') {
      if (timer.current == null) beginTransaction(); else clearTimeout(timer.current)
      timer.current = setTimeout(() => { timer.current = null; commitTransaction() }, 250)
    }
    if (mode === 'once') beginTransaction()
    if (onPaint) onPaint(typeof next === 'function' ? next(fill) : next)
    else live.current.forEach((t) => updateLayer(t.id, paintPatch(t, slot, typeof next === 'function' ? next(paintAt(t, slot)) : next)))
    if (mode === 'once') commitTransaction()
  }
  const setKind = (k) => {
    setSel(0)
    if (k === 'Solid') {
      if (onPaint || slot !== 'fill') return write(null)
      beginTransaction()
      targets.forEach((t) => updateLayer(t.id, { fill: null, ...(t.color == null ? { color: 'palette:primary' } : {}) }))
      return commitTransaction()
    }
    if (k === 'Gradient') return write({ type: 'gradient', ...gradientOf({}) })
    if (k === 'Pattern') return write({ type: 'pattern', source: 'pattern', params: paramsFor('pattern') })
    write({ type: k === 'Video' ? 'video' : 'image', srcType: k === 'Video' ? 'video' : 'image', src: null, mode: 'fill', fit: 'cover' })
  }

  /* Gradient: the bar (a press adds a stop, a stop drags, off by more than 32 or Delete removes it, two stay) */
  const g = kind === 'Gradient' ? gradientOf(fill) : null
  const stops = g ? (Array.isArray(fill?.stops) && fill.stops.length >= 2 ? fill.stops : g.stops) : null
  const at = stops ? Math.min(sel, stops.length - 1) : 0
  const fillWith = (patch) => {
    const f = fillRef.current, cur = gradientOf(f), kept = Array.isArray(f?.stops) && f.stops.length >= 2 ? f.stops : cur.stops
    return { ...f, type: 'gradient', kind: cur.kind, stops: kept, handles: cur.handles, ...patch }
  }
  const writeStops = (next, mode = 'live') => write(fillWith({ stops: next }), mode)
  const run = useRef(false)
  const onCommit = () => { if (run.current) { run.current = false; commitTransaction() } }
  const gradient = g && {
    kind: g.kind, kinds: GRADIENT_KINDS, stops, selected: at, onSelect: setSel, background: stopsCss(stops),
    onKind: (k) => write(fillWith({ kind: k, handles: defaultHandles(k) })),
    onMove: (next) => { if (!run.current) { beginTransaction(); run.current = true } writeStops(next.map((s) => ({ ...s, pos: round(s.pos) }))) },
    onCommit,
    onAdd: (pos) => {
      const p = round(pos), c = colorAt(g.stops, p)
      writeStops([...stops, { pos: p, color: c.hex, ...(c.opacity < 1 ? { opacity: round(c.opacity) } : {}) }], 'once')
      setSel(stops.length)
    },
    onRemove: (j) => {
      const next = fillRef.current.stops.filter((_, k) => k !== j)
      if (run.current) { writeStops(next); onCommit() } else writeStops(next, 'once')
      setSel(0)
    },
    onColor: ({ value, opacity }) => writeStops(fillRef.current.stops.map((s, k) => (k === at ? { ...s, color: value, opacity: opacity / 100 } : s)), 'coalesce'),
    /* mesh and freeform (plan 115 5.1): their points on the fill, made from the stops until one moves */
    ...(g.kind === 'mesh' ? { mesh: meshOf(g), onMesh: (mesh) => write(fillWith({ mesh }), 'coalesce') } : {}),
    ...(g.kind === 'freeform' ? { freeform: freeformOf(g), onFreeform: (freeform) => write(fillWith({ freeform }), 'coalesce') } : {}),
  }

  /* Image and Video: an upload (an image a data URL that travels in the file; a clip an object URL, its Blob kept in
     clipStore under the paint's place), the Media picker, the mode; Crop is the canvas's crop on a layer's own fill */
  const video = kind === 'Video', crop = !onPaint && slot === 'fill' && layer ? layer.id : null
  const mode = fill?.mode ?? (fill?.fit === 'contain' ? 'fit' : fill?.imgW != null ? 'crop' : 'fill')
  const media = (kind === 'Image' || video) && {
    src: fill.src, preview: !video && fill.src ? paintBackground({ ...fill, mode: 'fit' }, palette) : undefined, mode, tile: fill.tile,
    modes: video ? VIDEO_MODES : crop ? IMAGE_MODES : IMAGE_MODES.filter((o) => o.value !== 'crop'),
    onFile: (file) => {
      if (video) { (onPaint ? [] : targets).forEach((t) => saveClip(clipKey(t.id, slot), file)); return write((p) => ({ ...p, src: URL.createObjectURL(file), srcType: 'video' })) }
      stillToDataUrl(file).then((src) => write((p) => ({ ...p, src, srcType: 'image' })))
    },
    onLibrary: async () => {
      const got = await pickMedia({ place: false, accept: [video ? 'video' : 'image'] })
      if (got?.url) write((p) => ({ ...p, type: got.kind === 'video' ? 'video' : 'image', src: proxied(got.url), srcType: got.kind === 'video' ? 'video' : 'image' }))
    },
    onMode: (m) => {
      write((p) => { const { imgX: _x, imgY: _y, imgW: _w, imgH: _h, ...r } = p; return { ...(m === 'crop' ? p : r), mode: m, fit: m === 'fit' ? 'contain' : 'cover' } })
      if (m === 'crop' && fill.src && crop) requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('kol:enter-crop', { detail: crop })))
    },
    onTile: (v) => write((p) => ({ ...p, tile: v }), 'coalesce'),
  }

  /* Pattern: fxr's pattern or a generator, then that layer's own parameters, read and written in the paint */
  const source = kind === 'Pattern' && FILL_SOURCES.includes(fill?.source) ? fill.source : null
  const pattern = kind === 'Pattern' && {
    source, sources: FILL_SOURCES.filter((s) => s !== 'loop' || pack('generators')).map((s) => ({ value: s, label: SOURCE_LABELS[s] })),
    onSource: (s) => write({ type: 'pattern', source: s, params: paramsFor(s) }),
    params: source && layer ? <ContentScope hostId={layer.id} fill={slot}><FillParams id={layer.id} /></ContentScope> : null,
  }

  /* a colour from Libraries: the selected stop's on Gradient, else the solid's */
  const library = useColorLibrary((hex, o = 100) => {
    if (stops) return write((f) => ({ ...f, stops: stops.map((s, j) => (j === at ? { ...s, color: hex, opacity: o / 100 } : s)) }))
    if (kind !== 'Solid') setKind('Solid')
    onChange?.({ value: hex, opacity: o })
  })
  return { ...rest, slot, kind, onKind: setKind, onChange, gradient, media, pattern, library }
}
