/* PLACE, LIVE (plan 110 6.3): the FX file's source and stack as one layer of the Editor file last open, its effects the
   layer's Shader effects, still editable. FX writes what to add and opens that file; the Editor, once the file is in,
   takes it (editor/files/place.js, library/UrlIntents.jsx) and adds it through its own addLayer, so the layer lands as any other:
   on the current page, centred in its frame.
     a picture or a clip   a photo (an image or video fill) at the picture's own pixel size
     a 3D primitive/model  the Loops' 3D scene as a loop layer
     a shader              that GL loop as a loop layer
   The stack, in order: FX Adjust (the source's Brightness, Contrast, Saturation, when not all 1), then each effect: the
   Dither, ASCII and Dots of FX's own engine (filters/fxGpu.js), any other the catalog filter of that id. */
import { tabsNow } from '../editor/tabs/tabs.js'
import { openFile } from '../editor/files/openFile.js'
import { askPlace } from '../editor/files/place.js'
import { makeStage } from '../editor/compose/filterChain.js'
import { PALETTES } from './palettes.js'
import { SCENE, shaderDef, shaderParams } from './source.js'
import { schemaDefaults } from '../editor/params/schema.js'

const same = (a, b) => a?.length === b?.length && a.every((x, i) => String(x).toLowerCase() === String(b[i]).toLowerCase())

/* the Editor file last opened in this window: the newest Editor tab, or null */
export function lastEditorFile() {
  const t = tabsNow().tabs.filter((x) => x.path?.startsWith('/editor'))
  return t.at(-1)?.id ?? null
}

/* one FX effect as the Shader effect a layer carries */
export function stageOf(e) {
  const p = e.params ?? {}
  let id, params
  if (e.tab === 'dither') {
    id = 'fx-gpu-dither'
    params = { ...p, mode: e.preset }
    if (same(p.colors, PALETTES[p.palette])) delete params.colors
  } else if (e.tab === 'ascii') { id = 'fx-gpu-ascii'; params = { ...p, preset: e.preset } }
  else if (e.preset === 'dots') { id = 'fx-gpu-dots'; params = { ...p } }
  else { id = e.preset; params = { ...p } }
  const s = makeStage(id)
  return { ...s, enabled: e.on !== false, params: { ...s.params, ...params } }
}

/* the whole stack, the source's adjustments first */
export function stagesOf(fx) {
  const s = fx.source ?? {}
  const adj = [s.brightness ?? 1, s.contrast ?? 1, s.saturation ?? 1]
  const out = adj.some((v) => v !== 1)
    ? [{ ...makeStage('fx-gpu-adjust'), params: { brightness: adj[0], contrast: adj[1], saturation: adj[2] } }]
    : []
  for (const e of fx.effects ?? []) out.push({ ...stageOf(e), enabled: fx.on !== false && e.on !== false })
  return out
}

/* the layer to add: `[type, extras]` for the Editor's addLayer; `size` FX's frame, `pic` the picture's own size */
export function layerOf(name, fx, size, pic) {
  const s = fx.source, m = s.media
  const filters = stagesOf(fx)
  if (s.kind === 'shader') {
    const d = shaderDef(s.shader?.loop)
    return ['loop', { name, loopId: d.id, ...shaderParams(d, s.shader?.params), w: size.w, h: size.h, filters }]
  }
  if (m?.type === 'primitive' || m?.type === 'model') {
    const model = m.type === 'model'
    const ext = (m.name || m.src || '').toLowerCase().match(/\.(glb|gltf|obj|stl)\b/)?.[1] ?? 'glb'
    return ['loop', {
      name, loopId: SCENE.id, ...schemaDefaults(SCENE.params),
      primitive: model ? 'mesh' : s.primitive, meshSrc: model ? m.src : null, meshType: ext === 'gltf' ? 'glb' : ext,
      sceneColor: s.model.color, materialType: s.model.material, pose: s.model.pose ?? 'spin', bgOn: true, background: s.model.background,
      w: size.w, h: size.h, filters,
    }]
  }
  /* a picture or clip at its own pixel size, as a dropped one lands: no resampling, so the layer draws FX's frame */
  const w = pic?.w ?? size.w, h = pic?.h ?? size.h
  return ['photo', { name, src: m?.src, srcType: m?.type === 'video' ? 'video' : 'image', fit: 'cover', w, h, filters }]
}

/* Place: into the last open Editor file; false when there is none (the caller places in a new design) */
export function placeLive(name, fx, size, pic) {
  const id = lastEditorFile()
  if (!id) return false
  askPlace(id, layerOf(name, fx, size, pic))
  openFile(id, 'editor')
  return true
}
