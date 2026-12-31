/* A FORM CAN START WITH NO LAYER (plan 113 1.2; kol-ds-ui plan-2026-12-31-after-his-review 2.1, 2.2). Form and Tune, in the
   Tools menu and the layer's menu, open the tool over the open file on a form that is not in it yet: Done makes the
   layer in the open frame or on the page, one undo step, and Cancel leaves the file as it was (./TuneMode.jsx).
   The layer is a square shape carrying a Tune row (compose/tune.js), so it reopens with its settings and is never baked
   to a path. Tune asks for its file first, as the Tuner did. */
import { useEffect, useRef } from 'react'
import { findLayerDeep, tuneRowOf, urlIntent, useComposeState } from '../engine.js'
import { frameSvg } from '../../../tune/exportFrame.js'
import { imageOf, libraryImage, readFile, resultOf } from '../../../tune/tune.js'
import { formLayer, imageFor, visitOf } from '../../../lyr/formLayer.js'
import { SYSTEM_START, TUNER_START } from '../../../tune/TunePanel.jsx'
import { lyrFrame } from '../../../lyr/lyr.js'
import { dropForm, keepForm, keptForms } from '../../../lyr/keptForms.js'
import { openForm, openTune } from './TuneMode.jsx'
import { tune } from './store.js'

/* the result a fresh form starts with: Generate's start, or Modify on the file given */
const startResult = (mode, source, img) => resultOf(visitOf(mode === 'modify' ? { mode, settings: TUNER_START, amount: 100, source } : { mode: 'generate', settings: SYSTEM_START, amount: 100 }), img)

/* pick a picture or an SVG for Tune: `{ kind: 'file', name, src, svg }`, or null */
export const pickTuneFile = () => new Promise((resolve) => {
  const input = document.createElement('input')
  input.type = 'file'; input.accept = 'image/*,.svg'
  input.onchange = () => { const f = input.files?.[0]; if (!f || !readFile(f, resolve)) resolve(null) }
  input.oncancel = () => resolve(null)
  input.click()
})

/* open the tool on a new form, for the open frame (or the page). The layer Done makes is the one the start's form gives:
   its place and size, without the row */
export async function startForm(state, mode, source = null) {
  if (mode === 'modify' && !source) source = await pickTuneFile()
  if (mode === 'modify' && !source) return
  const img = mode === 'modify' ? await imageFor(source) : null
  const made = formLayer(startResult(mode, source, img), state.activeFrame ?? lyrFrame(state.layers))
  if (!made) return
  const { content: _row, ...layer } = made
  openForm(layer, mode, source)
}

if (import.meta.env.DEV) {
  window.__kolboxStartForm = (mode, source) => startForm(window.__kolboxCompose, mode, source)
  /* the retired screen's export of Generate's start, for the checks to hold the LYR export against */
  window.__kolboxStartExport = () => frameSvg(startResult('generate'))
  window.__kolboxTuneExport = async (t) => frameSvg(resultOf(visitOf(t), await imageFor(t.source)))
}

/* THE OPEN TOOL COMES BACK (plan fills, effects, tuner 6.1). Every change in the tool is kept (../../../lyr/keptForms.js,
   written with the Editor's draft) until Done or Cancel; when the Editor opens the same document again the tool opens on
   the same layer, or on the form with no layer yet, with those settings. `here` is the open document, null while no Editor is up. */
let here = null
/* a layer's place in the tree: an opened file's layers get new ids, their order stays */
const pathOf = (layers, id, at = []) => {
  for (let i = 0; i < (layers?.length ?? 0); i++) {
    if (layers[i].id === id) return [...at, i]
    const p = pathOf(layers[i].children, id, [...at, i])
    if (p) return p
  }
  return null
}
const atPath = (layers, path) => (path?.length ? path.reduce((l, i) => (l?.children ?? l)?.[i], layers) ?? null : null)
const keep = () => {
  const s = tune.get()
  if (!here || !s?.owner) return
  const { layerId, layer = null, rowKey, source, also } = s.owner, was = keptForms().find((k) => k.file === here.file && k.layerId === layerId)
  /* the layer that tells the document again: the form's own, or for one with no layer yet its frame, else the page's first */
  const anchor = layer ? layer.frameId ?? here.layers[0]?.id ?? null : layerId
  const found = pathOf(here.layers, anchor)
  keepForm({
    file: here.file, page: found || !was || (layer && !layer.frameId) ? here.page : was.page, layerId, layer, anchor, empty: here.empty, path: found ?? was?.path ?? null, hasRow: !!rowKey,
    also: (also ?? []).map((a) => ({ layerId: a.layerId, path: pathOf(here.layers, a.layerId) })),
    tab: s.tab, gen: s.gen, mod: s.mod, amount: s.amount, source: s.source === source || s.source?.kind === 'layer' ? null : s.source, reference: s.reference, family: s.family ?? null,
  })
}
tune.subscribe(() => { if (here) { if (tune.get()) keep(); else dropForm(here.file) } })

/* the kept settings on `layer`, the tool open; `k.layer`: a form with no layer yet, `layer` the one Done will make */
function reopen(k, layer, also) {
  if (k.layer) openForm(layer, k.tab, k.source)
  else openTune(layer, k.hasRow ? tuneRowOf(layer) : null, also)
  const source = k.source
  tune.start({
    ...tune.get(), tab: k.tab, gen: k.gen, mod: k.mod, amount: k.amount, reference: k.reference ?? null, family: k.family ?? null, dirty: true,
    ...(source ? { source, img: source.kind === 'library' ? libraryImage(source) : null } : {}),
  })
  if (source?.kind === 'file') imageOf(source, (img) => { const t = tune.get(); if (t?.source === source) tune.start({ ...t, img }) })
}
/* the layer an entry is found by (an entry kept before `anchor` has its layer alone) */
const markOf = (k) => k.anchor ?? k.layerId
function useKeptForm(state) {
  const { layers, pageId, pages, setPage } = state, id = state.currentPresetId ?? null
  /* `?new=`: this visit starts an empty document, so a form left on the draft before it is not its own */
  const fresh = useRef(!!urlIntent().fresh)
  useEffect(() => {
    const was = here, empty = !layers.length && !pages?.some((p) => p.layers?.length)
    here = { file: id, page: pageId, layers, empty }
    /* saved under a name while the tool is open: its settings are that file's */
    if (tune.get()) { if (was && was.file !== id) dropForm(was.file); keep(); return }
    /* a file is in the draft's one slot now, so a form left on the unnamed document before it has none */
    if (id || fresh.current) dropForm(null)
    if (fresh.current && !id) return
    /* this document's own, or a file's shown again as the draft (its layers keep their ids there) */
    const k = keptForms().findLast((x) => x.file === id || (!id && findLayerDeep(layers, markOf(x))))
    if (!k) return
    /* no layers: the document is not in yet, unless the form was opened on an empty one */
    if (empty && !(k.layer && k.empty && (id || !urlIntent().open))) return
    if (k.page !== pageId && !findLayerDeep(layers, markOf(k)) && pages?.some((p) => p.id === k.page)) { setPage(k.page); return }
    const find = (x) => findLayerDeep(layers, markOf(x)) ?? (id && k.file === id ? atPath(layers, x.path) : null)
    const at = find(k)
    dropForm(k.file)
    if (k.layer) { reopen(k, { ...k.layer, frameId: at?.type === 'frame' ? at.id : undefined }, []); return }
    if (at && (!k.hasRow || tuneRowOf(at))) reopen(k, at, k.also.map(find).filter(Boolean))
  }, [layers, id, pageId]) // eslint-disable-line react-hooks/exhaustive-deps
  /* the Editor goes: the tool closes with it and stays kept, so it never stands over another file */
  useEffect(() => () => { here = null; tune.end() }, [])
}

/* the Editor's side: the tool left open comes back */
export function KeptFormHost() {
  useKeptForm(useComposeState())
  return null
}

/* a layer's Tune row, for the tests and the menus */
export const formRowOf = (layers, id) => tuneRowOf(findLayerDeep(layers, id))
