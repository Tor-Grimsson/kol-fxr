/* A FORM CAN START WITH NO LAYER (plan 113 1.2). New from Generate and New from Tune, inside any Editor file, add one
   form layer to the open frame and open the tool on it; from Home or the main menu they first make an LYR file
   (../../../lyr/lyr.js) and the Editor does the rest when it opens (`formIntent`, read by <FormIntent /> in Editor.jsx).
   A form layer is a square shape carrying a Tune row from the start (compose/tune.js), so it is drawn tuned at once,
   reopens with its settings, and is never baked to a path. Tune asks for its file first, as the Tuner did. */
import { useEffect, useRef } from 'react'
import { findLayerDeep, tuneRowOf, useComposeState } from '../engine.js'
import { frameSvg } from '../../../tune/exportFrame.js'
import { readFile, resultOf } from '../../../tune/tune.js'
import { formLayer, imageFor, visitOf } from '../../../lyr/formLayer.js'
import { SYSTEM_START, TUNER_START } from '../../../tune/TunePanel.jsx'
import { lyrFrame } from '../../../lyr/lyr.js'
import { openTune } from './TuneMode.jsx'

const INTENT = 'kol.formIntent'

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

/* add a form layer to the open frame (or the page) and open the tool on it. Returns the layer's id */
export async function addForm(state, mode, source = null) {
  if (mode === 'modify' && !source) source = await pickTuneFile()
  if (mode === 'modify' && !source) return null
  const img = mode === 'modify' ? await imageFor(source) : null
  const f = state.activeFrame ?? lyrFrame(state.layers)
  const r = startResult(mode, source, img)
  const layer = formLayer(r, f)
  if (!layer) return null
  const id = state.addLayer('shape', layer)
  /* the tool opens on the layer as it now is */
  openTune({ ...layer, id }, layer.content[0])
  return id
}

if (import.meta.env.DEV) {
  window.__kolboxAddForm = (mode, source) => addForm(window.__kolboxCompose, mode, source)
  /* the retired screen's export of Generate's start, for the checks to hold the LYR export against */
  window.__kolboxStartExport = () => frameSvg(startResult('generate'))
  window.__kolboxTuneExport = async (t) => frameSvg(resultOf(visitOf(t), await imageFor(t.source)))
}

/* NEW FROM GENERATE, NEW FROM TUNE, OUTSIDE THE EDITOR: the LYR file is made by the caller; this marks what the Editor
   adds when it opens it */
export const setFormIntent = (fileId, mode, source = null) => { try { sessionStorage.setItem(INTENT, JSON.stringify({ fileId, mode, source })) } catch { /* full: the file opens without its form */ } }
const takeIntent = (fileId) => {
  try {
    const it = JSON.parse(sessionStorage.getItem(INTENT) || 'null')
    if (!it || it.fileId !== fileId) return null
    sessionStorage.removeItem(INTENT)
    return it
  } catch { return null }
}

/* the Editor's side: once the file named in the intent is open with its frame, add its form */
export function FormIntent() {
  const state = useComposeState()
  const done = useRef(null)
  const id = state.currentPresetId
  const ready = !!id && !!lyrFrame(state.layers)
  useEffect(() => {
    if (!ready || done.current === id) return
    const it = takeIntent(id)
    if (!it) return
    done.current = id
    addForm(state, it.mode, it.source)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, id])
  return null
}

/* a layer's Tune row, for the tests and the menus */
export const formRowOf = (layers, id) => tuneRowOf(findLayerDeep(layers, id))
