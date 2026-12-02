import { useContext, useEffect, useRef, useState } from 'react'
import {
  AlphaStrip, Button, Dropdown, HueStrip, Input, PopoverPanel, SBSquare, Slider, SwatchGrid, TabsRow, Tooltip, hexToHsva, hsvaToHex,
} from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { layerDefaults, resolveColor, useComposeState } from '../compose/state'
import { useLayerEdit } from '../compose/useLayerEdit'
import ContentScope from '../compose/ContentScope.jsx'
import { ComposeContext } from '../compose/composeContext'
import { findLayerDeep } from '../compose/helpers'
import { FILL_SOURCES } from '../compose/layerModel'
import { paintAt, paintPatch } from '../compose/paintSlot'
import { paintBackground } from '../compose/paintFill'
import { colorAt, defaultHandles, GRADIENT_KINDS, gradientOf, stopsCss } from '../compose/gradient'
import { setGradientEdit } from '../compose/GradientHandles.jsx'
import { pack } from '../packs'
import { stillToDataUrl } from '../lib/stillUpload'
import { InlineParams } from '../shell/properties/Parameters.jsx'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import { clipKey, saveClip } from '../lib/clipStore'
import { proxied } from '../library/mediaLibrary.js'
import { colorText, parseColor } from './colorText.js'

/**
 * PopoverPaint — the Fill's picker beside the rail (plan 59 W3): KOL's `ColorPickerPopover variant="kolbox"` carried
 * class for class (its header, its paint row, its Solid body), with the four other kinds of its paint row built, as
 * Figma's paint picker: Gradient (the kind, the stops on the bar, the selected stop's colour, the direction on the
 * canvas: GradientHandles), Pattern (any of fxr's patterns or generators, live, its own parameters), Image (Fill, Fit,
 * Crop, Tile; from the Media picker or an upload) and Video (a clip that plays with the transport).
 *
 * WHERE THE PAINT GOES (plan 60 W1): `slot` names it on the layer (compose/paintSlot.js: the fill, the stroke, a fill or
 * stroke row); `layers` writes every selected layer at once (a multi-selection's fill); `paint` with `onPaint(next)`
 * holds a paint that is not a layer's (the page's). `kinds` keeps the paint row to what that place can hold.
 *
 * Solid is the caller's (`color`, `opacity` 0 to 100, `onChange({ value, opacity })`, as the KOL picker's); every other
 * kind writes the paint (paintFill.js, gradient.js, layerModel.js hasSourceFill). A change of kind is one undo entry,
 * a stop's drag is one, a colour drag coalesces.
 */
/* the KOL picker's paint row, verbatim (Gradient borrows contrast, Pattern ptrn-dot) */
const PAINTS = [
  { value: 'Solid', icon: 'square' },
  { value: 'Gradient', icon: 'contrast' },
  { value: 'Pattern', icon: 'ptrn-dot' },
  { value: 'Image', icon: 'image' },
  { value: 'Video', icon: 'video' },
]
export const paintKindOf = (f) => (!f?.type ? 'Solid' : f.type === 'gradient' ? 'Gradient' : f.type === 'pattern' ? 'Pattern'
  : f.type === 'video' || f.srcType === 'video' ? 'Video' : 'Image')
const PAGE_TOKENS = ['--kol-surface-primary', '--kol-surface-secondary', '--kol-oq-08', '--kol-oq-16', '--kol-oq-24', '--kol-surface-on-primary', '--kol-oq-64', '--kol-accent-primary', '--ui-info', '--ui-success', '--ui-error', '--color-link']
const pageColor = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toUpperCase()
const toHsv = (hex) => hexToHsva(hex) ?? { hue: 0, sat: 0, val: 0 }
const IMAGE_MODES = [{ value: 'fill', label: 'Fill' }, { value: 'fit', label: 'Fit' }, { value: 'crop', label: 'Crop' }, { value: 'tile', label: 'Tile' }]
const VIDEO_MODES = IMAGE_MODES.slice(0, 2)
const SOURCE_LABELS = { pattern: 'Pattern', loop: 'Generator' }
const paramsFor = (source) => { const { x: _x, y: _y, w: _w, h: _h, ...p } = layerDefaults(source); return p }
const round = (v) => Math.round(v * 1000) / 1000

export default function PopoverPaint({ anchor, open, onClose, placement, layer, layers, slot = 'fill', paint, onPaint, kinds, palette, color, opacity = 100, onChange }) {
  const { updateLayer, beginTransaction, commitTransaction } = useComposeState()
  const [tab, setTab] = useState('Custom')
  const [sel, setSel] = useState(0)
  const targets = layers?.length ? layers : layer ? [layer] : []
  const live = useRef(targets)
  live.current = targets
  const fill = onPaint ? paint ?? null : paintAt(layer, slot)
  const kind = paintKindOf(fill)
  const locked = !onPaint && targets.some((t) => t.locked)
  /* the canvas shows the gradient's dots while this is open on Gradient */
  useEffect(() => {
    if (!layer) return undefined
    setGradientEdit(open && kind === 'Gradient' ? layer.id : null, slot)
    return () => setGradientEdit(null)
  }, [open, kind, layer?.id, slot]) // eslint-disable-line react-hooks/exhaustive-deps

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
    if (k === kind) return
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
  /* a colour from the Libraries tab: the selected stop's on Gradient, else the solid's */
  const stops = kind === 'Gradient' ? (Array.isArray(fill.stops) && fill.stops.length >= 2 ? fill.stops : gradientOf(fill).stops) : null
  const at = stops ? Math.min(sel, stops.length - 1) : 0
  const pick = (hex, o = 100) => {
    if (stops) return write((f) => ({ ...f, stops: stops.map((s, j) => (j === at ? { ...s, color: hex, opacity: o / 100 } : s)) }))
    if (kind !== 'Solid') setKind('Solid')
    onChange?.({ value: hex, opacity: o })
  }
  const current = stops ? { hex: stops[at]?.color, opacity: Math.round((stops[at]?.opacity ?? 1) * 100) } : kind === 'Solid' ? { hex: color, opacity } : null

  const row = (
    <div className="flex gap-1">
      {PAINTS.filter((p) => !kinds || kinds.includes(p.value)).map((p) => (
        <Button variant="kolbox" key={p.value} iconOnly={p.icon} aria-label={p.value} pressed={p.value === kind} onClick={() => setKind(p.value)} />
      ))}
    </div>
  )
  return (
    /* keyed on the kind (and a pattern's source): KOL's popover fits its height to the window when it opens, so a body
       that grows (Pattern, Generator) opens anew and scrolls inside the window instead of running past its foot */
    <PopoverPanel variant="kolbox"
      key={`${kind}:${fill?.source ?? ''}`}
      anchor={anchor}
      open={open}
      onClose={onClose}
      placement={placement}
      aria-label="Color"
      width={kind === 'Pattern' ? 'var(--spacing-pane)' : undefined}
      {...libraryHeader(tab, setTab, current, setTab)}
    >
      <div className="contents" data-paint-kind={kind} data-paint-slot={slot}>
        {tab === 'Libraries' && <LibraryBody value={current?.hex} onPick={pick} />}
        {tab !== 'Libraries' && kind === 'Solid' && <ColorBlock head={row} color={color} opacity={opacity} onChange={onChange} />}
        {tab !== 'Libraries' && kind === 'Gradient' && <GradientBody head={row} fill={fill} sel={sel} onSel={setSel} write={write} beginTransaction={beginTransaction} commitTransaction={commitTransaction} />}
        {tab !== 'Libraries' && (kind === 'Image' || kind === 'Video') && <div className="flex flex-col gap-3 px-4 pb-4">{row}<MediaBody fill={fill} video={kind === 'Video'} write={write} palette={palette} crop={!onPaint && slot === 'fill' && layer ? layer.id : null} clipIds={onPaint ? [] : targets.map((t) => clipKey(t.id, slot))} /></div>}
        {tab !== 'Libraries' && kind === 'Pattern' && <div className="flex flex-col gap-3 px-4 pb-4">{row}<PatternBody layer={layer} slot={slot} fill={fill} write={write} /></div>}
      </div>
    </PopoverPanel>
  )
}

/* PopoverSolid — the same picker with no paint row, for a colour that is only ever solid (an effect's or a generator's
   colour, a pattern's, a style's). Takes the KOL picker's props, so it drops in as a ColorInputRow `picker`. */
export function PopoverSolid({ anchor, open, onClose, placement, color, opacity = 100, onChange }) {
  const [tab, setTab] = useState('Custom')
  const [shown, setShown] = useState({ hex: color, opacity })
  useEffect(() => setShown({ hex: color, opacity }), [color, opacity])
  const change = (v) => { setShown({ hex: v.value, opacity: v.opacity }); onChange?.(v) }
  return (
    <PopoverPanel variant="kolbox" anchor={anchor} open={open} onClose={onClose} placement={placement} aria-label="Color"
      {...libraryHeader(tab, setTab, shown, setTab)}
    >
      {tab === 'Libraries'
        ? <LibraryBody value={shown.hex} onPick={(hex, o) => change({ value: hex, opacity: o })} />
        : <ColorBlock color={color} opacity={opacity} onChange={change} />}
    </PopoverPanel>
  )
}

/* THE HEADER'S TABS AND PLUS (plan 60 W1.2): Custom and Libraries, where the picker sits in a file (its colours and
   styles are the file's); the plus saves `current` (the colour shown) as a new colour style and opens Libraries on it.
   Outside a file (Labs, the Randomiser) there is no library, so neither is drawn. */
function libraryHeader(tab, setTab, current, onSaved) {
  return { leading: <LibraryTabs tab={tab} setTab={setTab} />, actions: <AddStyle current={current} onSaved={() => onSaved('Libraries')} /> }
}
function LibraryTabs({ tab, setTab }) {
  if (!useContext(ComposeContext)) return null
  return <TabsRow variant="kolbox" tabs={['Custom', 'Libraries']} value={tab} onChange={setTab} className="mr-auto" />
}
function AddStyle({ current, onSaved }) {
  const file = useContext(ComposeContext)
  if (!file) return null
  const can = !!current?.hex && /^#[0-9a-f]{6}$/i.test(current.hex)
  return (
    <Tooltip variant="kolbox" label="Add style">
      <Button variant="kolbox" iconOnly="plus" aria-label="Add style" disabled={!can}
        onClick={() => { file.saveStyle('color', { color: current.hex.toLowerCase(), opacity: (current.opacity ?? 100) / 100 }); onSaved() }} />
    </Tooltip>
  )
}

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
/* Libraries: the file's colour styles (a press takes the style's colour), then the colours the file uses */
function LibraryBody({ value, onPick }) {
  const file = useContext(ComposeContext)
  const styles = file?.styles?.colors ?? []
  const colors = fileColors(file?.layers, file?.palette)
  return (
    <div className="flex flex-col gap-3 px-4 pb-4" data-paint-library>
      {styles.length > 0 && (
        <div className="-mx-2 flex flex-col">
          {styles.map((st) => {
            const hex = resolveColor(st.color, file.palette) ?? st.color
            return (
              <button key={st.id} type="button" data-library-style={st.name} aria-pressed={String(hex).toUpperCase() === value?.toUpperCase()} onClick={() => onPick(String(hex).toUpperCase(), Math.round((st.opacity ?? 1) * 100))}
                className="flex h-(--kol-kolbox-ctl) min-w-0 items-center gap-2 rounded-control px-2 text-left text-help text-text outline-none hover:bg-field focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-accent">
                <span aria-hidden className="size-4 shrink-0 rounded-xs ring-1 ring-border" style={{ background: hex, opacity: st.opacity ?? 1 }} />
                <span className="min-w-0 flex-1 truncate">{st.name}</span>
              </button>
            )
          })}
        </div>
      )}
      {colors.length > 0 && <SwatchGrid colors={colors} value={value?.toUpperCase()} onChange={(c) => onPick(c, 100)} />}
    </div>
  )
}

/* the KOL picker's body under its header, carried class for class: `head` (the paint row, then a kind's own rows), the
   square, the eyedropper with hue and opacity, the format with the hex and the opacity; the rule; the page's colours */
function ColorBlock({ head, color, opacity: opacityIn = 100, onChange }) {
  const [hsv, setHsv] = useState(() => toHsv(color ?? pageColor('--kol-accent-primary')))
  const [opacity, setOpacity] = useState(opacityIn)
  useEffect(() => setOpacity(opacityIn), [opacityIn])
  const [format, setFormat] = useState('Hex')
  const hex = hsvaToHex({ ...hsv, alpha: 1 })
  useEffect(() => { if (color && color.toUpperCase() !== hsvaToHex({ ...hsv, alpha: 1 })) setHsv(toHsv(color)) }, [color]) // eslint-disable-line react-hooks/exhaustive-deps
  const colors = PAGE_TOKENS.map(pageColor)
  const set = (next = hsv, o = opacity) => { setHsv(next); setOpacity(o); onChange?.({ value: hsvaToHex({ ...next, alpha: 1 }), opacity: o }) }
  const eyedrop = async () => {
    if (!window.EyeDropper) return
    try { const { sRGBHex } = await new window.EyeDropper().open(); set(toHsv(sRGBHex)) } catch { /* cancelled */ }
  }
  return (
    <>
      <div className="flex flex-col gap-3 px-4 pb-4">
        {head}
        <SBSquare variant="kolbox" hue={hsv.hue} sat={hsv.sat} val={hsv.val} onChange={(sat, val) => set({ ...hsv, sat, val })} className="rounded-sm" />
        <div className="flex items-center gap-2">
          <Button variant="kolbox" iconOnly="eyedropper" aria-label="Eyedropper" onClick={eyedrop} />
          <div className="flex flex-1 flex-col gap-2">
            <HueStrip variant="kolbox" hue={hsv.hue} onChange={(h) => set({ ...hsv, hue: h })} />
            <AlphaStrip variant="kolbox" alpha={opacity / 100} color={hex} onChange={(a) => set(hsv, Math.round(a * 100))} />
          </div>
        </div>
        <div className="flex gap-1">
          <Dropdown variant="kolbox" value={format} onChange={setFormat} options={['Hex', 'RGB', 'HSL', 'HSB']} className="w-16 shrink-0" />
          <Input variant="kolbox"
            key={`${format}${hex}`}
            aria-label={format}
            defaultValue={colorText(format, hex, hsv)}
            onBlur={(e) => { const next = parseColor(format, e.target.value, toHsv); if (next) set(next) }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="flex-1"
          />
          <Input variant="kolbox"
            key={`o${opacity}`}
            aria-label="Opacity"
            defaultValue={`${opacity}%`}
            onBlur={(e) => { const o = parseInt(e.target.value, 10); if (o >= 0 && o <= 100) set(hsv, o) }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="w-16 shrink-0"
          />
        </div>
      </div>
      <div role="separator" className="kol-color-popover-rule--kolbox h-px shrink-0" />
      <div className="flex flex-col gap-3 px-4 py-3">
        <Dropdown variant="kolbox" value="On this page" options={['On this page']} className="w-full" />
        <SwatchGrid colors={colors} value={hex} onChange={(c) => set(toHsv(c))} />
      </div>
    </>
  )
}

/* Gradient: the kind; the bar (a press on it adds a stop there, a stop drags along it, off it by more than 32 or Delete
   removes it, two stay); the selected stop's colour */
function GradientBody({ head, fill, sel, onSel, write, beginTransaction, commitTransaction }) {
  const g = gradientOf(fill)
  /* the stops as stored (their order is the user's; the paint sorts them) */
  const stops = Array.isArray(fill?.stops) && fill.stops.length >= 2 ? fill.stops : g.stops
  const live = useRef(fill)
  live.current = fill
  const barRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const i = Math.min(sel, stops.length - 1)
  const fillWith = (patch) => {
    const f = live.current, cur = gradientOf(f), kept = Array.isArray(f?.stops) && f.stops.length >= 2 ? f.stops : cur.stops
    return { ...f, type: 'gradient', kind: cur.kind, stops: kept, handles: cur.handles, ...patch }
  }
  const writeStops = (next, mode = 'live') => write(fillWith({ stops: next }), mode)
  const posOf = (e) => { const r = barRef.current.getBoundingClientRect(); return round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))) }

  const onBar = (e) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return
    const pos = posOf(e), c = colorAt(g.stops, pos)
    writeStops([...stops, { pos, color: c.hex, ...(c.opacity < 1 ? { opacity: round(c.opacity) } : {}) }], 'once')
    onSel(stops.length)
  }
  const onStopDown = (j) => (e) => {
    if (e.button !== 0) return
    e.stopPropagation(); e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    onSel(j); beginTransaction()
    setDrag({ j, y: e.clientY, off: false, base: stops })
  }
  const onStopMove = (e) => {
    if (!drag) return
    const off = Math.abs(e.clientY - drag.y) > 32 && drag.base.length > 2
    setDrag({ ...drag, off })
    writeStops(drag.base.map((s, k) => (k === drag.j ? { ...s, pos: posOf(e) } : s)))
  }
  const onStopUp = () => {
    if (!drag) return
    if (drag.off) { writeStops(live.current.stops.filter((_, k) => k !== drag.j)); onSel(0) }
    commitTransaction(); setDrag(null)
  }
  const onStopKey = (j) => (e) => {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || stops.length <= 2) return
    e.preventDefault(); e.stopPropagation()
    writeStops(stops.filter((_, k) => k !== j), 'once'); onSel(0)
  }

  const rows = (
    <>
      {head}
      <Dropdown variant="kolbox" value={g.kind} options={GRADIENT_KINDS} data-gradient-kind={g.kind} className="w-full"
        onChange={(k) => write(fillWith({ kind: k, handles: defaultHandles(k) }))} />
      <div ref={barRef} data-gradient-bar="" onPointerDown={onBar} className="relative h-4 rounded-full touch-none" style={{ background: stopsCss(stops) }}>
        {stops.map((s, j) => (
          <span key={j} role="slider" tabIndex={0} aria-label={`Stop ${j + 1}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(s.pos * 100)}
            data-gradient-stop={j} data-selected={j === i ? '' : undefined}
            onPointerDown={onStopDown(j)} onPointerMove={onStopMove} onPointerUp={onStopUp} onKeyDown={onStopKey(j)} onFocus={() => onSel(j)}
            className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm outline-none"
            style={{
              left: `${s.pos * 100}%`, background: s.color, opacity: drag?.j === j && drag.off ? 0.3 : 1,
              boxShadow: `0 0 0 2px #fff, 0 0 0 3px ${j === i ? 'var(--kol-accent-primary)' : 'rgba(0,0,0,0.35)'}`,
            }} />
        ))}
      </div>
    </>
  )
  return (
    <>
      <ColorBlock head={rows} color={stops[i]?.color} opacity={Math.round((stops[i]?.opacity ?? 1) * 100)}
        onChange={({ value, opacity }) => writeStops(live.current.stops.map((s, k) => (k === i ? { ...s, color: value, opacity: opacity / 100 } : s)), 'coalesce')} />
    </>
  )
}

/* Image and Video: the picture or the clip, Choose (an upload) and Library (the Media picker), then the mode; Crop is the
   canvas's crop on a layer's own fill (`crop`, its id) */
function MediaBody({ fill: f, video, write, palette, crop, clipIds }) {
  const fileRef = useRef(null)
  const type = video ? 'video' : 'image'
  const mode = f.mode ?? (f.fit === 'contain' ? 'fit' : f.imgW != null ? 'crop' : 'fill')
  /* an upload: an image becomes a data URL (it travels in the file); a clip plays from an object URL, its Blob kept in
     clipStore under the layer's id (and the paint's place, clipKey) so a reopen mints a fresh one */
  const onFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (video) { clipIds.forEach((id) => saveClip(id, file)); return write((p) => ({ ...p, src: URL.createObjectURL(file), srcType: 'video' })) }
    /* downscaled to 2048 webp as a drop is (lib/stillUpload.js, plan 77 1.14): the raw photo filled the library's quota */
    stillToDataUrl(file).then((src) => write((p) => ({ ...p, src, srcType: 'image' })))
  }
  /* the Media picker hands the pick back; it is this paint's whatever place it is in */
  const fromLibrary = async () => {
    const got = await pickMedia({ place: false, accept: [type] })
    if (got?.url) write((p) => ({ ...p, type: got.kind === 'video' ? 'video' : 'image', src: proxied(got.url), srcType: got.kind === 'video' ? 'video' : 'image' }))
  }
  const setMode = (m) => {
    write((p) => { const { imgX: _x, imgY: _y, imgW: _w, imgH: _h, ...rest } = p; return { ...(m === 'crop' ? p : rest), mode: m, fit: m === 'fit' ? 'contain' : 'cover' } })
    /* Crop: the canvas's crop (CanvasArea enterCrop) on the fill, as Figma's */
    if (m === 'crop' && f.src && crop) requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('kol:enter-crop', { detail: crop })))
  }
  const modes = video ? VIDEO_MODES : crop ? IMAGE_MODES : IMAGE_MODES.filter((o) => o.value !== 'crop')
  return (
    <>
      <div data-paint-preview="" className="flex h-28 items-center justify-center overflow-hidden rounded-sm bg-oq-08 bg-contain bg-center bg-no-repeat"
        style={!video && f.src ? paintBackground({ ...f, mode: 'fit' }, palette) : undefined}>
        {video && f.src
          ? <video src={f.src} muted autoPlay loop playsInline className="max-h-full max-w-full" />
          : !f.src && <IconLoader name={type} size={20} className="text-meta" />}
      </div>
      <div className="flex gap-2">
        <Button variant="kolbox" className="flex-1" onClick={() => fileRef.current?.click()}>Choose {type}…</Button>
        <Button variant="kolbox" className="flex-1" onClick={fromLibrary}>Library…</Button>
      </div>
      <input ref={fileRef} type="file" accept={`${type}/*`} className="hidden" onChange={onFile} data-paint-file="" />
      <Dropdown variant="kolbox" value={mode} options={modes} onChange={setMode} data-paint-mode={mode} className="w-full" />
      {mode === 'tile' && (
        <Slider variant="kolbox" aria-label="Tile" value={f.tile ?? 25} min={2} max={100} step={1} formatValue={(v) => `${v}%`} onChange={(v) => write((p) => ({ ...p, tile: v }), 'coalesce')} />
      )}
    </>
  )
}

/* Pattern: the source (fxr's pattern, or a generator), then that layer's own parameters, read and written in the paint
   (ContentScope on the paint's place) */
function PatternBody({ layer, slot, fill, write }) {
  const source = FILL_SOURCES.includes(fill?.source) ? fill.source : null
  const sources = FILL_SOURCES.filter((s) => s !== 'loop' || pack('generators'))
  return (
    <>
      <Dropdown variant="kolbox" value={source ?? ''} options={sources.map((s) => ({ value: s, label: SOURCE_LABELS[s] }))} data-paint-source={source ?? ''} className="w-full"
        onChange={(s) => s !== source && write({ type: 'pattern', source: s, params: paramsFor(s) })} />
      {source && layer && (
        <div className="-mx-4 flex flex-col">
          <ContentScope hostId={layer.id} fill={slot}><FillParams id={layer.id} /></ContentScope>
        </div>
      )}
    </>
  )
}
function FillParams({ id }) {
  const { layers } = useComposeState()
  const view = findLayerDeep(layers, id)
  const edit = useLayerEdit(view?.id ?? null, { history: 'coalesce' })
  return view ? <InlineParams layer={view} edit={edit} fill /> : null
}
