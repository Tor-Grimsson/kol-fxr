/* PLACE IN A NEW DESIGN (plan 110 4.2): the frame as it stands, a picture in a new Editor file, as the Tuner's Use in a new
   design (tune/toDesign.js). The file is written in the older form (one photo layer, no model marks), so the Editor reads
   it as it reads any older file: a frame round it, the photo as an image fill. The FX file stays its own file and keeps
   the settings; the design carries them on the layer (`fx`), for a later live placement. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { openFile, whenStored } from '../editor/files/openFile.js'
import { CANVAS_W } from '../editor/compose/state.jsx'
import { freshId, keptFx } from './fxFiles.js'

const asDataUrl = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob) })
/* a picture small enough for the library: PNG while under 1.5 MB, else a JPEG */
async function pictureOf(blob) {
  if (blob.size <= 1.5e6) return asDataUrl(blob)
  const bmp = await createImageBitmap(blob)
  const c = Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height })
  c.getContext('2d').drawImage(bmp, 0, 0)
  return c.toDataURL('image/jpeg', 0.86)
}

export async function placeInDesign(name, fx, blob) {
  if (!blob) return
  const src = await pictureOf(blob)
  const img = await new Promise((resolve) => { const i = new Image(); i.onload = () => resolve(i); i.src = src })
  const w = CANVAS_W, h = Math.round(CANVAS_W * img.naturalHeight / img.naturalWidth)
  const now = Date.now(), id = freshId(), lib = loadLibrary()
  const layer = { id: `photo-${id}`, type: 'photo', name, visible: true, opacity: 1, blend: 'normal', x: 0, y: 0, w, h, src, srcType: 'image', fit: 'cover', fx: keptFx(fx) }
  const item = { v: 1, id, savedAt: now, updatedAt: now, name, mode: 'editor', intent: 'whole', aspect: 'custom', canvasW: w, canvasH: h, palette: null, layers: [layer], thumb: src.length < 200000 ? src : undefined }
  saveLibrary({ ...lib, preset: [...(lib.preset ?? []), item] })
  getLibrarySession()?.backend.push({ op: 'put', kind: 'preset', item }).catch((e) => console.warn('library sync: push failed —', e?.message || e))
  await whenStored(id)
  openFile(id, 'editor')
}
