import { useEffect, useRef, useState } from 'react'
import { CANVAS_H, CANVAS_W, contentOf, CURVES, familyOf, findLayerDeep, proxied, familyStyles, getTool, openTool, paramsForFamily, rememberStyle, setTool, setUi, splitSection, stepId, ToolPreview, useGeneratorTool, useToolUi, visibleGroups } from '../engine.js'
import { valueOf } from '../../generate/windows.js'
import { stillToDataUrl } from '../../lib/stillUpload'
import { pickMedia } from '../windows/WindowMediaPicker.jsx'
import { WindowGenerator } from '@kolkrabbi/kol-component'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'
import KeepStrip from '../../ui/KeepStrip.jsx'

/* The generator window is KOL's `WindowGenerator` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.8); fxr hands in the
   engine's tool, its state and previews (generate/tool.jsx, generate/store.js) and the sections and controls of
   generate/windows.js for the open tool (Generate, Repeat, the Paratype letter). fxr's own drawing of it and float's
   unread ModalSettings are in `_local/retired/110-generator-window/`. */

/* a photo layer over the whole frame, its id for the field's Photo layer (decided for review: the field samples the photo
   as placed, so it covers the frame; it is an ordinary layer the user can move or hide) */
function placePhoto(t, src) {
  return t.state.addLayer('photo', { src, srcType: 'image', x: 0, y: 0, w: CANVAS_W, h: CANVAS_H, fit: 'cover', name: 'Field image' })
}
const imageDrop = (t) => ({
  onDragOver: (e) => { if ([...(e.dataTransfer?.types ?? [])].includes('Files')) e.preventDefault() },
  onDrop: (e) => {
    const f = [...(e.dataTransfer?.files ?? [])].find((x) => x.type.startsWith('image/'))
    if (!f || t.id !== 'generate') return
    e.preventDefault()
    /* downscaled to 2048 webp as a drop on the canvas is (plan 77 1.14) */
    stillToDataUrl(f).then((src) => { const id = placePhoto(t, src); t.setParams((p) => ({ ...p, fKind: 'image', fImgLayer: id, genPreset: null })) })
  },
})

/* a control the engine has no param for (W21: Line Screen's Angle and Flare, Repeat's Align to path) says why */
const NO_PARAM = {
  'line-angle': 'Line Screen draws its lines level; no angle yet',
  flare: 'Line Screen draws each line one width along its run; no flare yet',
  'align-to-path': 'Copies keep their own turn; no align to path yet',
}
const noParam = (x) => NO_PARAM[x.id] ?? 'The engine has no setting for this yet'

/* WORK IN THE PICTURE (W23.4): the field's centre (Radial Array without its field: the array's centre) and its lights */
function useCanvasMap(t) {
  const field = t.sections.find((s) => s.key === 'field')
  const groups = field ? visibleGroups(field, t.params) : []
  const lightsCtl = groups.flatMap((g) => g.controls).find((x) => x.type === 'lights')
  const centreCtl = groups.flatMap((g) => g.controls).find((x) => x.id === 'centre')
  const radial = t.id === 'generate' && t.params.genStyle === 'radialArray' && !field
  return { lightsCtl, centreCtl, radial }
}

/* KEPT SETTINGS AND LOCKS (plan 109 10.5, from the type lab's Generate): the kept stay per tool while the app is open */
const KEPT = new Map()
const LOCKS = new Map()

export default function GeneratorWindow({ id, onClose }) {
  const t0 = useGeneratorTool(id)
  const { win, params, sections } = t0
  const [keeps, setKeeps] = useState(() => KEPT.get(id) ?? [])
  const [locks, setLocks] = useState(() => LOCKS.get(id) ?? {})
  const keep = () => { const next = [...keeps, { id: `${Date.now()}${keeps.length}`, params: { ...params } }]; KEPT.set(id, next); setKeeps(next) }
  const back = (k) => t0.setParams(() => ({ ...k.params }))
  /* a locked slider keeps its value through Randomise */
  const randomise = () => { const held = Object.fromEntries(Object.keys(locks).filter((k) => locks[k]).map((k) => [k, params[k]])); t0.randomise(); t0.setParams((p) => ({ ...p, ...held })) }
  const t = { ...t0, locked: (x) => !!locks[x.bind], lock: (x) => setLocks((l) => { const n = { ...l, [x.bind]: !l[x.bind] }; LOCKS.set(id, n); return n }) }
  const [section, setSection] = useState(sections[0].key)
  const current = sections.find((s) => s.key === section) ?? sections[0]
  const styleCtl = win.header.find((x) => x.id === 'style')
  const description = win.header.find((x) => x.id === 'description')
  const expandCtl = win.header.find((x) => x.id === 'expand')
  const step = stepId(current, params)
  const { simple, advanced } = splitSection(current, params, step)
  const { lightsCtl, centreCtl, radial } = useCanvasMap(t)
  /* W23.0: the Generate window is its family's: the style list holds only the family's styles, and the family's name
     stands beside the style's in the title */
  const family = id === 'generate' ? familyOf(params) : null
  useEffect(() => { if (id === 'generate') rememberStyle(params) }, [id, params.genStyle]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Live preview: while on, an edit also lands on the layer the tool drew; off, the preview holds and only Apply writes.
     Cancel puts back what the window opened on, on the tool and on that layer (decided for review: float's dialog only closes). */
  const opened = useRef(getTool(id))
  const touched = useRef(false)
  /* W8: opened on several layers' rows (editContentAll), every row takes the settings changed here and keeps its others, one
     undo step; a row already holding them is not written. A control the rows do not share reads Mixed. Repeat's source
     follows: a row repeating its own layer keeps repeating its own. */
  const also = (t.contentKey && opened.current?.also) || []
  const rowOf = (a) => contentOf(findLayerDeep(t.state.layers, a.layerId)).find((c) => c.key === a.contentKey)
  const tm = also.length ? { ...t, mixed: (x) => (also.some((a) => { const r = rowOf(a); return r && JSON.stringify(valueOf(x, r.params)) !== JSON.stringify(t.valueOf(x)) }) ? 'Mixed' : undefined) } : t
  const applyAll = () => {
    if (!also.length) return t.apply()
    const st = t.state
    st.beginTransaction()
    for (const a of [{ layerId: t.target?.id, contentKey: t.contentKey }, ...also]) {
      const row = rowOf(a)
      if (!row) continue
      /* the row shown takes the window's settings; another row what was changed here, over its own as the window found it */
      const was = opened.current.params ?? {}
      const own = a.params ? { ...a.params, ...Object.fromEntries([...new Set([...Object.keys(was), ...Object.keys(params)])].filter((k) => JSON.stringify(params[k]) !== JSON.stringify(was[k])).map((k) => [k, params[k]])) } : params
      const next = id === 'repeat' && own.sourceId === t.target?.id ? { ...own, sourceId: a.layerId } : own
      if (JSON.stringify(next) !== JSON.stringify(row.params)) st.updateContent(a.layerId, a.contentKey, next)
    }
    st.commitTransaction()
    return t.target?.id ?? null
  }
  const expandAll = () => {
    if (!also.length) return t.expand()
    applyAll()
    const ids = [t.target?.id, ...also.map((a) => a.layerId)].filter(Boolean)
    setTimeout(() => ids.forEach((lid) => (id === 'repeat' ? t.state.flattenRepeat(lid) : t.state.flattenGenerate(lid))), 0)
  }
  const seen = useRef(params)
  useEffect(() => {
    if (seen.current === params) return
    seen.current = params
    if (t.live && t.target) { applyAll(); touched.current = true }
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps
  const cancel = () => {
    const was = opened.current
    /* on a layer's effect row (W22) the row takes its params back, else the layer the tool drew */
    if (touched.current && was?.layerId && was.params) {
      t.state.beginTransaction()
      if (was.contentKey) t.state.updateContent(was.layerId, was.contentKey, was.params)
      else t.state.updateLayer(was.layerId, was.params)
      also.forEach((a) => t.state.updateContent(a.layerId, a.contentKey, a.params))
      t.state.commitTransaction()
    }
    if (was) setTool(id, { params: was.params, layerId: was.layerId, contentKey: was.contentKey ?? null, live: was.live })
    onClose()
  }

  const name = win.title(params)
  const fieldMap = win.fieldMap?.(params)
  return (
    <WindowGenerator
      tool={tm}
      title={name}
      kind={family?.label ?? win.kind}
      dock={[family?.label, win.kind, name].filter(Boolean)}
      {...imageDrop(t)}
      steps={sections}
      step={current.key}
      onStep={setSection}
      params={params}
      groups={simple}
      advanced={advanced}
      advancedKey={`${id}:${step}`}
      curves={CURVES}
      onExpand={expandCtl ? () => { expandAll(); onClose() } : undefined}
      canApply={t.canApply}
      applyHint={t.id === 'repeat' ? 'Select a layer to repeat' : 'Nothing to apply yet'}
      style={styleCtl && { value: t.valueOf(styleCtl), options: familyStyles(params), onChange: (v) => { t.set(styleCtl)(v); setSection('style') } }}
      preset={t.presets && { value: params.genPreset ?? 'custom', options: t.presets, onChange: t.setPreset }}
      live={t.live}
      onLive={t.setLive}
      onReset={t.reset}
      onRandomise={randomise}
      below={<KeepStrip keeps={keeps} onKeep={keep} onBack={back} thumb={(k) => <ToolPreview t={{ ...t0, params: k.params, live: true }} className="size-full" />} />}
      onCancel={cancel}
      onApply={() => { applyAll(); onClose() }}
      preview={<ToolPreview t={t} className="size-full" />}
      ratio={t.state.canvasRatio || 1}
      centre={centreCtl ? t.valueOf(centreCtl) : radial ? [t.params.cx ?? 0.5, t.params.cy ?? 0.5] : null}
      onCentre={(u, v) => { if (centreCtl) t.set(centreCtl)([u, v]); else if (radial) t.setParams((p) => ({ ...p, cx: u, cy: v, genPreset: null })) }}
      lights={lightsCtl ? t.valueOf(lightsCtl) : undefined}
      onLights={(list) => t.set(lightsCtl)(list)}
      caption={current.state?.(params) ?? ''}
      fieldMap={fieldMap}
      onFieldMap={centreCtl ? (u) => t.set(centreCtl)([u, t.valueOf(centreCtl)[1]]) : undefined}
      description={description && t.valueOf(description)}
      picker={PopoverSolid}
      mediaControl="photo-layer"
      /* W23.5: an image from Media (the library this app's media client lists) becomes a photo layer over the frame and
         the field; a file dropped on the window does the same (imageDrop) */
      onFromMedia={async (x) => { const pick = await pickMedia({ place: false, accept: ['image'] }); if (pick?.url && x.bind) t.set(x)(placePhoto(t, proxied(pick.url))) }}
      noParam={noParam}
    />
  )
}

/* The host, mounted with the editor's windows: the window opens on the engine's own open state (generate/store.js), set
   by `kol:open-generator-window` ({ window, form }: float's Tools rows), by a double click on a generate or repeat layer
   (CanvasArea's editLayer) and by the Parameters tab's "Generate settings…". The real editor has two forms, the Rail
   and this window; kolbox has only the window, so either form opens it, the latest asked for winning (the Mask's
   "Letter…" opens the Paratype letter over Generate). Closing clears both. */
export function GeneratorWindowHost() {
  const { dialog, rail } = useToolUi()
  const [id, setId] = useState(null)
  const prev = useRef({ dialog, rail })
  useEffect(() => {
    /* W23.0b: `family` (screens, arrays, lineSwell) opens the Generate window on that family, on the style it last showed */
    const on = (e) => {
      const fam = e.detail?.family
      if (fam && familyOf(getTool('generate')?.params ?? {}).id !== fam) setTool('generate', { params: paramsForFamily(fam), layerId: null, contentKey: null })
      openTool(e.detail?.window ?? 'generate', e.detail?.form ?? 'rail')
    }
    window.addEventListener('kol:open-generator-window', on)
    return () => window.removeEventListener('kol:open-generator-window', on)
  }, [])
  useEffect(() => {
    const was = prev.current
    prev.current = { dialog, rail }
    if (dialog && dialog !== was.dialog) setId(dialog)
    else if (rail && rail !== was.rail) setId(rail)
    else if (!dialog && !rail) setId(null)
  }, [dialog, rail])
  return id ? <GeneratorWindow key={id} id={id} onClose={() => { setTool(id, { also: null }); setUi({ dialog: null, rail: null }); setId(null) }} /> : null
}

/* W8: open Generate or Repeat on the same effect's rows of several layers (`hits`: [{ l, r }], r the row): the window
   shows the first row and its Apply, Live preview, Cancel and Expand act on every row */
export function editContentAll(tool, hits) {
  const [a, ...rest] = hits
  if (!a) return
  setTool(tool, { params: a.r.params, layerId: a.l.id, contentKey: a.r.key, also: rest.map((h) => ({ layerId: h.l.id, contentKey: h.r.key, params: h.r.params })) })
  openTool(tool, 'rail')
}
