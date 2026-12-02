/* EXPORT AT A RATIO (plan 76 W4.4): the reorganized canvas's export frame, as a Content choice of the one Export window.
 * Every Line Swell on the selection (a layer's effect rows, a Labs loop of a form; with nothing selected, every layer's)
 * is a mark; the mark is drawn as the form draws it, held still (Motion off), and framed by the canvas's own
 * `exportMark` (generate/lineSwell/engine/export.js): one of 9 ratios, short side 1080, `fit` of the short side, in
 * `foreground` on `surface`, or clear. SVG writes that string; PNG draws it at its own size.
 * The source a mark reads: an effect row's is the one the canvas drew it with (its layer's outline, letter or photo, as
 * the canvas resolved them into generateCore's ringCache and imageSamplers), through the same `rowDrawing`, so the
 * mark is the canvas's drawing; a Labs loop's letter is the editor's outline font; a library mark the library's. */
import { svgToPngBlob } from '@kolkrabbi/kol-component'
import { drawForm, formOf, sourceOf, lineSwellLabel, rowDrawing } from '../../../generate/lineSwell/index.js'
import { vehicleOf } from '../../../generate/lineSwell/row.js'
import { artBox } from '../../../generate/index.js'
import { ringCache, imageSamplers } from '../../generate/generateCore.js'
import { contentView } from '../../compose/layerModel.js'
import { boardValues } from '../../../generate/lineSwell/labs.js'
import { loadLibraryMark } from '../../../generate/lineSwell/library.js'
import { exportMark, RATIOS } from '../../../generate/lineSwell/engine/export.js'
import { letterRings } from '../../generate/rings.js'
import { loopById } from '../../../loops/registry.js'
import { safeName } from './render.js'

export const MARK_RATIOS = Object.keys(RATIOS).map((r) => ({ value: r, label: r }))

const walk = (ls, out = []) => { for (const l of ls ?? []) { out.push(l); walk(l.children, out) } return out }
/* the marks on the selection → [{ value, label, form, values }] */
export function marksOf(state) {
  const ids = new Set((state.selectedIds ?? []).filter((id) => id !== 'canvas'))
  const all = walk(state.layers)
  const pool = ids.size ? all.filter((l) => ids.has(l.id)) : all
  const out = []
  for (const l of pool) {
    for (const row of l.content ?? []) {
      if (row.type !== 'lineSwell' || !formOf(row.params?.form)) continue
      out.push({ value: `mark:${l.id}:${row.key}`, label: `Mark: ${lineSwellLabel(row.params)}`, form: row.params.form, values: row.params.values ?? {}, host: l, row })
    }
    if (l.type === 'loop' && l.loopGroup === 'lineswell') {
      const def = loopById(l.loopId)
      if (def?.lineSwell?.kind !== 'form') continue
      const form = def.id.replace(/^lineswell-/, '')
      out.push({ value: `mark:${l.id}:loop`, label: `Mark: ${def.label}`, form, values: boardValues(def.lineSwell.spec, l) })
    }
  }
  return out
}

/* the mark drawn still, its paths as one */
export async function drawnMark({ form, values, host, row }) {
  const v = { ...values, motion: 'off', source: values.source === 'wave' ? 'shape' : values.source }
  await loadLibraryMark(v.library).catch(() => null)
  if (host && row) {
    /* the row as the canvas draws it: its vehicle, its box, the source the canvas resolved for that layer */
    const veh = { ...contentView(host, row), ...vehicleOf(host, row) }, w = veh.w ?? 0, h = veh.h ?? 0
    const o = rowDrawing({ ...veh, lsValues: v }, artBox(veh, w, h), { rings: ringCache.get(host.id) ?? null, image: imageSamplers.get(host.id) ?? null })
    return { d: [o.d, o.d2, o.dh, o.d3].filter(Boolean).join(''), rot: o.rot, ink: o.ink, ground: o.ground }
  }
  const src = sourceOf(form, v)
  const rings = src.kind === 'letter' ? await letterRings(src.char, 'inter', src.weight).catch(() => null) : null
  const o = drawForm(form, v, rings ? { rings } : {})
  return { d: [o.d, o.d2, o.dh, o.d3].filter(Boolean).join(''), rot: o.rot, ink: o.ink, ground: o.ground }
}

/* the framed mark: { ok, svg, W, H } */
export const framedMark = (mark, o) => exportMark(mark, o)

export async function markFile(mark, o, { format, name }) {
  const f = framedMark(mark, o)
  if (!f.ok) return null
  const base = safeName(name)
  if (format === 'svg') return { name: `${base}.svg`, blob: new Blob([f.svg], { type: 'image/svg+xml' }) }
  return { name: `${base}.png`, blob: await svgToPngBlob(f.svg, 1) }
}
