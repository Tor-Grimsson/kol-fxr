import { useEffect, useMemo, useState } from 'react'
import { svgToPngBlob, WindowExportFrame } from '@kolkrabbi/kol-component'
import RailTweaks from '../editor/ui/RailTweaks.jsx'
import { useComposeState } from '../editor/shell/engine.js'
import { regionSvg, regionsOf, regionFile } from '../editor/shell/export/render.js'
import { SIZES, lyrFrame } from './lyr.js'

/* EXPORT IN AN LYR FILE (plan 114 1.1, his: "for this single file version I might want a export dialog like that"): the
   Tuner's export window, KOL's `WindowExportFrame`, set up for the file. Frame: the document size, a preset or your own
   W and H, a change resizing the file from the centre. Color: the surface is the frame's fill, and transparent. Format
   and name are the window's own. What it writes is the Editor's own SVG of the frame (export/render.js regionSvg), a PNG
   that SVG at one pixel a unit, so it is what the Editor's Export writes for that frame. Both ways in open it: File ›
   Export… and the Rail's Export (shell/Windows.jsx). */
const CUSTOM = 'Your own'
const SPEC = {
  size: { editor: 'enum', options: [...SIZES.map((s) => s.name), CUSTOM], default: SIZES[0].name, section: 'Frame' },
  w: { editor: 'int', min: 1, max: 10000, default: 1080, section: 'Frame' },
  h: { editor: 'int', min: 1, max: 10000, default: 1080, section: 'Frame' },
  surface: { editor: 'color', default: '#fafafa', section: 'Color' },
  transparent: { editor: 'boolean', default: false, section: 'Color' },
}
const LABELS = { size: 'Size', w: 'Width', h: 'Height', surface: 'Surface', transparent: 'Transparent' }
const sizeName = (w, h) => SIZES.find((s) => s.w === w && s.h === h)?.name ?? CUSTOM

/* the frame as a region (render.js frameRegion's shape): its members at its origin */
const regionOf = (layers, f) => ({
  name: f.name || 'Frame', w: Math.max(1, Math.round(f.w)), h: Math.max(1, Math.round(f.h)), fill: f.color ?? null, fillOpacity: f.fillOpacity ?? 1,
  viewW: f.w, edge: f, framed: true,
  layers: layers.filter((l) => l.frameId === f.id).map((l) => (typeof l.x === 'number' ? { ...l, x: l.x - f.x, y: l.y - f.y } : l)),
})

/* dev: the Editor's own Export of the frame, the PNG at 1x, for the check that this window writes the same */
if (import.meta.env.DEV) {
  window.__kolboxEditorFramePng = async () => {
    const st = window.__kolboxCompose
    const [r] = regionsOf(st, 'frame')
    return r ? (await regionFile(r, { format: 'png', scale: 1, palette: st.palette, aspect: st.aspect })).blob : null
  }
}

export default function LyrExport({ onClose }) {
  const state = useComposeState()
  const { layers, palette, aspect, setDocumentSize, updateLayer, currentPresetName } = state
  const f = lyrFrame(layers)
  const [svgs, setSvgs] = useState(null)
  /* the two SVGs (filled and clear), drawn again whenever the file changes */
  useEffect(() => {
    if (!f) return undefined
    let live = true
    const region = regionOf(layers, f)
    Promise.all([regionSvg(region, { palette, aspect, fill: true }), regionSvg(region, { palette, aspect, fill: false })])
      .then(([filled, clear]) => { if (live) setSvgs({ filled, clear, w: region.w, h: region.h }) })
    return () => { live = false }
  }, [layers, palette, aspect]) // eslint-disable-line react-hooks/exhaustive-deps
  /* the window's frame, read from the file: KOL draws its preview and its size from these */
  const frame = useMemo(() => {
    const W = f?.w ?? 1080, H = f?.h ?? 1080
    return {
      RATIOS: new Proxy({}, { get: () => [W, H] }),
      FRAME_SPEC: SPEC,
      FRAME_START: { ratio: 'document', transparent: false, format: 'png' },
      frameSvg: (form, o) => (svgs ? (o.transparent === true || o.transparent === 'true' ? svgs.clear : svgs.filled) : ''),
      framePng: (svg) => svgToPngBlob(svg, 1),
    }
  }, [svgs, f?.w, f?.h]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!f) return null
  const resize = (w, h) => { if (w > 0 && h > 0 && (w !== f.w || h !== f.h)) setDocumentSize(w, h, { x: 0.5, y: 0.5 }) }
  const tweaks = (p) => (
    <RailTweaks spec={SPEC} labels={LABELS}
      values={{ size: sizeName(f.w, f.h), w: f.w, h: f.h, surface: f.color ?? '#ffffff', transparent: p.values.transparent ?? false }}
      onChange={(k, v) => {
        if (k === 'size') { const s = SIZES.find((x) => x.name === v); if (s) resize(s.w, s.h) }
        else if (k === 'w') resize(Math.round(+v), f.h)
        else if (k === 'h') resize(f.w, Math.round(+v))
        else if (k === 'surface') updateLayer(f.id, { color: v })
        else p.onChange(k, v)
      }} />
  )
  /* `form` only says the drawing is ready; it changes with it, so the window draws again */
  return <WindowExportFrame form={svgs ? { d: svgs.filled } : null} name={currentPresetName || 'Untitled'} frame={frame} tweaks={tweaks} onClose={onClose} />
}
