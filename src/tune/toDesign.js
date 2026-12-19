/* USE IN A NEW DESIGN (plan 105 1.4): the form as an editable path in a new Editor file. The design is what Export draws: its
   frame (exportFrame.js: the ratio, the size, the colours) is the design's frame, and the form one path layer in it, at the
   place and size the exported SVG has it. The Tuner's form stays its own file. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { openFile, whenStored } from '../editor/files/openFile.js'
import { FRAME_MODEL } from '../editor/compose/frame.js'
import { LAYER_MODEL } from '../editor/compose/layerModel.js'
import { ringsFromD } from '../editor/compose/tune.js'
import { normalizePathRings } from '../editor/compose/path-math.js'
import { FRAME_START, frameSvg, placeIn } from './exportFrame.js'
import { freshId } from './tunerFiles.js'

/* the design's two layers for a form `{ d, fillRule, mode }` and the export's settings */
export function designLayers(form, o = FRAME_START) {
  const at = placeIn(form, o), id = freshId()
  const point = (p) => (p ? { x: at.x + p.x * at.k, y: at.y + p.y * at.k } : null)
  /* the System draws its mark in slices and a nonzero fill overlaps itself: united, the rings are the outline */
  const rings = ringsFromD(form.d, { unite: form.fillRule !== 'evenodd' }).map((r) => r.map((n) => ({ ...n, ...point(n), in: point(n.in), out: point(n.out) })))
  if (!rings.length) return null
  const n = normalizePathRings(rings[0], rings.slice(1), true)
  const base = { visible: true, opacity: 1, blend: 'normal' }
  return [
    { ...base, id: `frame-${id}`, type: 'frame', name: null, x: 0, y: 0, w: at.W, h: at.H, density: 1, color: at.clear ? null : o.surface, fillOpacity: 1 },
    { ...base, id: `path-${id}`, type: 'path', frameId: `frame-${id}`, nodes: n.nodes, ...(n.holes ? { holes: n.holes } : {}), closed: true, x: n.dx, y: n.dy, w: n.w, h: n.h, color: o.foreground, stroke: null, strokeWidth: 0 },
  ]
}

export async function openInDesign(form, name, o = FRAME_START) {
  const layers = designLayers(form, o)
  if (!layers) return
  const now = Date.now(), id = freshId(), lib = loadLibrary()
  const item = { v: 1, id, savedAt: now, updatedAt: now, name, mode: 'editor', intent: 'whole', aspect: '1:1', palette: null, layers, frameModel: FRAME_MODEL, layerModel: LAYER_MODEL, coverSvg: frameSvg(form, o) }
  saveLibrary({ ...lib, preset: [...(lib.preset ?? []), item] })
  getLibrarySession()?.backend.push({ op: 'put', kind: 'preset', item }).catch((e) => console.warn('library sync: push failed —', e?.message || e))
  await whenStored(id)
  openFile(id, 'editor')
}
