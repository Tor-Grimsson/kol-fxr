/* A FORM AS A LAYER (plan 113 1.2 to 1.5): the one place a Generate or Tune result becomes a shape layer carrying its
   Tune row, used by the Editor's Form and Tune (editor/shell/tune/forms.js) and by the old Tuner's
   files when they open as LYR (./fromTune.js). The layer sits where the Tuner's export frame put the form
   (tune/exportFrame.js placeIn): centred, its larger side 0.7 of the frame's short side, in the export's foreground. */
import { fitRings, enginePathOf, ringsFromD } from '../editor/compose/tune.js'
import { makeContent } from '../editor/compose/layerModel.js'
import { FRAME_START, boxOf } from '../tune/exportFrame.js'
import { SYSTEM_START, TUNER_START } from '../tune/TunePanel.jsx'
import { imageOf, libraryImage, resultOf, systemSettings } from '../tune/tune.js'

/* a kept tune `{ mode, settings, amount, source? }` as a visit of the tune store */
export const visitOf = (t) => ({
  tab: t.mode === 'modify' ? 'modify' : 'generate', amount: t.amount ?? 100,
  gen: { ...SYSTEM_START, ...(t.mode !== 'modify' ? systemSettings(t.settings) : null) },
  mod: { ...TUNER_START, ...(t.mode === 'modify' ? t.settings : null) },
  source: t.source ?? { kind: 'form' },
})
/* the picture a kept source is read from: none for Generate, the library's mark at once, a file once loaded */
export const imageFor = (source) => new Promise((resolve) => {
  if (source?.kind === 'library') return resolve(libraryImage(source))
  if (source?.kind === 'file') return imageOf(source, resolve)
  return resolve(null)
})

/* where the form's layer goes in frame `f` (`{ x, y, w, h }`): the result's own frame at the export's scale */
export function placed(r, f) {
  const b = boxOf(r.d), fr = r.frame ?? b
  const W = f?.w ?? 600, H = f?.h ?? 600, ox = f?.x ?? 0, oy = f?.y ?? 0
  /* the scale and centre rounded as the old export frame rounds them (tune/exportFrame.js placeIn), so the layer's
     export is that frame's to the pixel (plan 114 2.1) */
  const r4 = (v) => Math.round(v * 1e4) / 1e4
  const k = r4(FRAME_START.fit * Math.min(W, H) / Math.max(b.w, b.h, 1e-6))
  const cx = -r4(-(b.x + b.w / 2)), cy = -r4(-(b.y + b.h / 2))
  return { x: ox + W / 2 + k * (fr.x - cx), y: oy + H / 2 + k * (fr.y - cy), w: k * fr.w, h: k * fr.h }
}

/* the Tune row for result `r` on `layer` (the Editor's rowParams) */
export function rowOf(r, layer) {
  const rings = ringsFromD(r.d, { unite: r.mode === 'generate' })
  if (!rings.length) return null
  const frame = r.frame ?? boxOf(r.d), box = { x: 0, y: 0, w: layer.w, h: layer.h }
  return makeContent('tune', {
    amount: r.amount, mode: r.mode, settings: r.settings,
    ...(r.mode === 'modify' ? { source: r.source } : {}),
    rings: fitRings(rings, frame, box, layer),
    /* plan 114 2.1: the engine's own path and fill rule; at amount 100 the layer paints this, so its export is the old
       screen's to the pixel (compose/tune.js tuneBody) */
    enginePath: enginePathOf(r, rings, frame, box, layer),
  })
}

/* the layer itself (no id: addLayer or the caller gives one), or null when the form cannot be drawn */
export function formLayer(r, f, name = r.mode === 'modify' ? 'Tuned form' : 'Form') {
  if (!r?.d) return null
  const shape = { type: 'shape', kind: 'rect', name, ...placed(r, f), color: FRAME_START.foreground, stroke: null, strokeWidth: 0, rotation: 0, visible: true, opacity: 1, blend: 'normal', ...(f?.id ? { frameId: f.id } : {}) }
  const row = rowOf(r, shape)
  return row ? { ...shape, content: [row] } : null
}

/* a kept tune's layer in frame `f` */
export const tuneLayer = async (t, f, name) => formLayer(resultOf(visitOf(t), await imageFor(t.source)), f, name)
