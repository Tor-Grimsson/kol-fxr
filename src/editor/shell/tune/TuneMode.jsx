import { contentOf, findLayerDeep, rowLabelForLayer, fitRings, enginePathOf, makeContent, outlineBox, outlineSvg, ringsFromD, tuneRowOf, useComposeState } from '../engine.js'
import { formImage, resultOf } from '../../../tune/tune.js'
import { useState } from 'react'
import { toast } from '@kolkrabbi/kol-component'
import { TuneLeft as ModeLeft, TuneRail as ModeRail, TuneStage as ModeStage } from '../../../tune/TuneMode.jsx'
import MoveStage from '../../../tune/MoveStage.jsx'
import { moveClip, secondsOf } from '../../../tune/move.js'
import WindowClip from '../export/WindowClip.jsx'
import { tune } from './store.js'

/* THE EDITOR'S FEED OF THE TUNE MODE (plan 72 1.1, 2026-11-29). The mode is src/tune/: it takes a form and hands a
   result out. Here the Editor gives it one shape: the layer's outline in, and on Done the result written to the
   layer's Tune row (design-editor compose/tune.js: the tuned form as geometry, the amount, the settings), one undo step;
   Cancel or Escape leaves with nothing written. Nothing is written while inside. A new form has no layer while it is
   open: Done makes it (openForm). */

/* the layer's own outline, as the form the mode takes */
const formOf = (layer) => { const svg = outlineSvg(layer); return svg ? { svg, w: layer.w, h: layer.h } : null }

/* enter the mode on `layer`, on its Tune row's values when it has one. W8: `more`, the other selected layers it can tune:
   the stage shows `layer`, and Done gives each of them its own Tune row with the same settings, fitted to its own box
   (Modify on the layer's outline reads each layer's own) */
export function openTune(layer, row, more = []) {
  const p = row?.params ?? {}
  const source = p.source?.kind === 'file' || p.source?.kind === 'library' ? p.source : { kind: 'layer' }
  tune.open({
    /* a shape with no Tune row opens as Tune on its own outline (plan 113 1.3: Tune is the + menu's Tune; Generate is Form) */
    mode: p.mode ?? 'modify', settings: p.settings, amount: p.amount ?? 100, form: formOf(layer),
    source,
    /* `source` again, as the layer has it: while it is the one read, the kept settings leave it to the layer (./forms.js) */
    owner: { layerId: layer.id, rowKey: row?.key ?? null, source, also: more.map((l) => ({ layerId: l.id, rowKey: tuneRowOf(l)?.key ?? null })) },
  })
}

/* enter the mode on a form that has no layer yet (kol-ds-ui plan-2026-12-31-after-his-review 2.2). `layer`: the layer Done
   will make, with no id and no Tune row, in the frame its `frameId` names or on the page. `source`: the picture or SVG
   Tune reads, null for none */
export function openForm(layer, mode, source = null) {
  tune.open({
    mode, form: formOf(layer), source: source ?? { kind: 'layer' },
    owner: { layerId: null, layer, rowKey: null, source: null, also: [] },
  })
}

/* OPEN AS LYR FILE (plan 72 3.1's Open in Tuner, plan 113 1.5 since the Tuner retired): a Tune row's settings as a form
   in a new LYR file, the layer's outline its source (an SVG of the outline; a row read from a file or the library keeps
   that). The new file is its own from here, and the layer is never written */
export async function openInTuner(layer, row) {
  const p = row?.params ?? {}
  const svg = outlineSvg(layer)
  const name = rowLabelForLayer(layer) || 'Shape'
  const source = p.source?.kind === 'file' || p.source?.kind === 'library' ? p.source
    : svg ? { kind: 'file', name: `${name}.svg`, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, svg } : null
  const [{ lyrOfTune }, { freshId }, { loadLibrary, saveLibrary }, { openFile, whenStored }] = await Promise.all([
    import('../../../lyr/fromTune.js'), import('../../../tune/tunerFiles.js'), import('../../library/LibraryProvider.jsx'), import('../../files/openFile.js'),
  ])
  const spec = await lyrOfTune({ mode: p.mode === 'modify' ? 'modify' : 'generate', settings: p.settings, amount: p.amount ?? 100, ...(source ? { source } : {}) }, name)
  if (!spec) return
  const now = Date.now(), id = freshId(), lib = loadLibrary()
  saveLibrary({ ...lib, preset: [...(lib.preset ?? []), { v: 1, id, savedAt: now, updatedAt: now, name, ...spec }] })
  await whenStored(id)
  openFile(id, 'lyr')
}

/* a result, as the row keeps it, fitted to the layer's box */
function rowParams(r, layer) {
  const rings = ringsFromD(r.d, { unite: r.mode === 'generate' })
  if (!rings.length) return null
  return {
    amount: r.amount, mode: r.mode, settings: r.settings,
    ...(r.mode === 'modify' ? { source: r.source } : {}),
    rings: fitRings(rings, r.frame, outlineBox(layer), layer),
    /* plan 114 2.1: the engine's own path, painted at 100 (compose/tune.js enginePathOf) */
    enginePath: enginePathOf(r, rings, r.frame, outlineBox(layer), layer),
  }
}

/* Done writes the result as the layer's Tune row, one undo step; a form that cannot be drawn keeps the mode open, and
   so does a layer that is gone, which it says (plan fills, effects, tuner 6.1). A form with no layer yet becomes one
   here, one undo step: in its frame, or when that frame is not on the open page where addLayer puts it */
function useLeave() {
  const { layers, addLayer, updateLayer, beginTransaction, commitTransaction } = useComposeState()
  const write = (params, layer, rowKey) => {
    const content = contentOf(layer)
    const has = rowKey && content.some((c) => c.key === rowKey)
    updateLayer(layer.id, { content: has ? content.map((c) => (c.key === rowKey ? { ...c, params } : c)) : [...content, makeContent('tune', params)] })
  }
  const done = (result) => {
    const s = tune.get()
    const fresh = s?.owner.layer
    if (fresh) {
      const params = rowParams(result, fresh)
      if (!params) return
      addLayer('shape', { ...fresh, frameId: findLayerDeep(layers, fresh.frameId)?.id, content: [makeContent('tune', params)] })
      tune.end()
      return
    }
    const layer = s && findLayerDeep(layers, s.owner.layerId)
    if (s && !layer) { toast({ message: 'The layer this form was on is gone, so there is nowhere to write it. The tool stays open.' }); return }
    const params = layer && rowParams(result, layer)
    if (!params) return
    beginTransaction()
    write(params, layer, s.owner.rowKey)
    for (const a of s.owner.also ?? []) {
      const l = findLayerDeep(layers, a.layerId)
      const r = s.tab === 'modify' && s.source.kind === 'layer' ? resultOf(s, formImage(formOf(l))) : result
      const pl = l && rowParams(r, l)
      if (pl) write(pl, l, a.rowKey)
    }
    commitTransaction()
    tune.end()
  }
  return { done, cancel: tune.end }
}

/* the canvas inside the mode: the shape alone, on its board */
export function TuneStage() {
  const { cancel } = useLeave()
  /* plan 113 1.4: Generate's motion plays here, as it did on the Tuner screen */
  return <><ModeStage store={tune} onCancel={cancel} /><MoveStage store={tune} /></>
}

/* the left rail inside the mode: the rolls, or Tune's source and the library (plan 113 1.4) */
export function TuneLeft() {
  return <ModeLeft store={tune} />
}

/* the right rail inside the mode: Cancel and Done, Generate (System) and Modify (Tuner), his panels */
export function TuneRail() {
  const { done, cancel } = useLeave()
  const [clip, setClip] = useState(null)
  const toClip = () => { const g = tune.get()?.gen; if (g) setClip({ frame: moveClip(g), seconds: secondsOf(g), loop: g.moveLoop !== false }) }
  return (
    <>
      <ModeRail store={tune} onDone={done} onCancel={cancel} rolls={false} onClip={toClip} />
      {clip && <WindowClip name="Form" seconds={clip.seconds} loop={clip.loop} size="1:1" frame={clip.frame} onClose={() => setClip(null)} />}
    </>
  )
}
