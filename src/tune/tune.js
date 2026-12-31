import { useSyncExternalStore } from 'react'
import { system, tuner } from './engine/index.js'
import { isRuled, ruled } from './engine/rules.js'
import { SYSTEM_START, TUNER_START } from './TunePanel.jsx'

/* THE TUNE MODE'S STATE, OWNED BY NO SCREEN (plan 72 1.1, 2026-11-29). The mode takes a vector form in and hands a
   result out; nothing here knows where the form came from. A form is an outline as SVG text and its box,
   `{ svg, w, h }`, or nothing (a fresh mark). A result is `{ mode, settings, amount, d, fillRule, frame, source }`: `d` the
   tuned form as one SVG path (drawn with `fillRule`), `frame` the board box it sits in (Generate's square, centred on 0; null in Modify, where the
   form's own bounds are its frame), `source` Modify's (what the form is read from). Each screen that mounts the mode
   makes its own store (the Editor's in shell/tune/store.js), so two never share a visit.
   `peek` (H) is how the stage is looked at, not what is made, so it never marks the visit changed. */

export const TABS = [{ value: 'generate', label: 'Generate' }, { value: 'modify', label: 'Modify' }]

/* a form as the file the tuner reads (an SVG's text on `__svg`, read as vectors) */
export const formImage = (form) => (form?.svg ? { __svg: form.svg, naturalWidth: form.w, naturalHeight: form.h } : null)

/* a library mark as the tuner reads it (./LibraryPicker.jsx: drawn at 1024) */
export const libraryImage = (source) => ({ __svg: source.svg, naturalWidth: source.w ?? 1024, naturalHeight: source.h ?? 1024 })

/* a dropped or picked file as the tuner reads it: the image, and an SVG's own text beside it. False when it is not a
   picture (the caller says so), true when it is being read */
export function readFile(file, done) {
  if (!file) return true
  if (!/^image\//.test(file.type)) return false
  const r = new FileReader()
  r.onload = () => {
    if (!/svg/.test(file.type)) return done({ kind: 'file', name: file.name, src: r.result, svg: null })
    const t = new FileReader()
    t.onload = () => done({ kind: 'file', name: file.name, src: r.result, svg: t.result })
    t.readAsText(file)
  }
  r.readAsDataURL(file)
  return true
}
/* a kept file source back into an image */
export function imageOf(source, done) {
  const img = new Image()
  img.onload = () => { if (source.svg) img.__svg = source.svg; done(img) }
  img.src = source.src
}

/* EFFECT'S SCALE (plan 73 3.1). The Tuner's `effect` was 0 to 100 in @kolkrabbi/kol-tuner and is 0 to 1 in fxr's engine
   (src/tune/engine/tuner.js, the reorganized canvas's). Settings saved from now on carry `effectScale: 1`; settings with no
   stamp were saved on the old scale and are converted here, the one place a file's, a Tune row's or a letter's
   settings come into a visit (`open`, and a saved form loaded from the rail's menu). The panel shows it as 0 to 100%
   (./TunePanel.jsx shownBoard and keptBoard). The same door keeps a saved form's SVG reader: settings with no
   `svgByPart` were saved before the port's reader and keep the package's (`svgByPart: false`) for good; a new form is
   stamped `svgByPart: true` (TUNER_START). */
export const EFFECT_SCALE = 1
export function engineSettings(settings) {
  if (!settings) return settings
  let out = settings
  if (settings.effectScale !== EFFECT_SCALE) {
    out = { ...settings, effectScale: EFFECT_SCALE }
    const e = settings.effect
    if (!(e === undefined || e === null || e === '' || isNaN(+e))) out.effect = Math.min(100, Math.max(0, +e)) / 100
  }
  if (out.svgByPart === undefined) out = { ...out, svgByPart: false }
  /* the audit's names (plan 73 4.1): `unit` and `drift` saved before are `ladderUnit` and `curveDrift` */
  if ('unit' in out || 'drift' in out) {
    const { unit, drift, ...rest } = out
    out = { ...rest, ...(unit !== undefined && rest.ladderUnit === undefined ? { ladderUnit: unit } : {}), ...(drift !== undefined && rest.curveDrift === undefined ? { curveDrift: drift } : {}) }
  }
  return out
}

/* A ROLL SAVED BEFORE (plan fills, effects, tuner 6.4, 6.6): a roll now sets the bar and the foot and can go past zero
   (engine/system.js). Generate's settings on a roll, or going to one, with no `rollAll` were saved before and keep the
   roll they were drawn on (`rollAll: false`) until another is picked (./TunePanel.jsx systemWrite) */
export const systemSettings = (settings) => (settings && settings.rollAll === undefined && (+settings.random > 0 || +settings.moveTo > 0) ? { ...settings, rollAll: false } : settings)

/* WHAT THE BOARD DRAWS (plan 73 3.1, 3.2): the engine's view of a visit, kept for the last few visits so the board and
   the Readout read one run. `peek` (the form alone) draws the Tuner's tuned view, as its board always did */
const views = []
export function boardView(s, peek = false) {
  const modify = s.tab === 'modify', settings = modify ? s.mod : s.gen
  const hit = views.find((m) => m.modify === modify && m.settings === settings && m.img === s.img && m.peek === peek)
  if (hit) return hit.v
  const v = modify ? tuner(peek ? { ...settings, view: 'tuned' } : settings, s.img) : isRuled(settings) ? ruled(settings) : system(settings)
  views.unshift({ modify, settings, img: s.img, peek, v })
  views.length = Math.min(views.length, 4)
  return v
}
/* a label that is a sentence, not a number (plan 73 3.2): a run of more than 3 letters. Numbers, a degree sign, a
   ratio and a unit stay on the board as Dimensions; a sentence goes to the Readout, word for word */
export const isSentence = (t) => /[A-Za-z]{4,}/.test(String(t ?? ''))
/* the board's sentences, each once, in the order the engine set them */
export function readoutOf(s) {
  const v = boardView(s)
  const all = s.tab === 'modify' ? (v.labels ?? []).map((l) => l.t) : (v.marks?.dims ?? []).map((m) => m.n)
  return [...new Set(all.filter(isSentence))]
}

/* the result of a visit; `img` another form's image to read instead (Modify on a form given in) */
export function resultOf(s, img = s.img) {
  const modify = s.tab === 'modify'
  const v = modify ? tuner(s.mod, img) : isRuled(s.gen) ? ruled(s.gen) : system(s.gen)
  return {
    mode: s.tab, settings: modify ? s.mod : s.gen, amount: s.amount, d: v.d || '', fillRule: v.fillRule || (modify ? 'evenodd' : 'nonzero'),
    frame: modify ? null : { x: -v.box / 2, y: -v.box / 2, w: v.box, h: v.box },
    ...(modify ? { source: s.source } : {}),
  }
}

export function createTuneStore() {
  let state = null
  const subs = new Set()
  const emit = () => subs.forEach((f) => f())
  const get = () => state
  const start = (s) => { state = s; emit() }
  /* UNDO (plan 73 4.1): the settings (Generate's and Modify's) and the reference before a change, one step per change; changes within
     a moment of each other (a slider or a handle being dragged) are one step, and `step` starts a new one (Reset) */
  let past = [], ahead = [], lastAt = 0
  const kept = () => ({ gen: state.gen, mod: state.mod, reference: state.reference })
  /* `join`: part of the step already open (a drag's moves after its first, plan 113 2.1) */
  const set = (patch, { step = false, join = false } = {}) => {
    if (!state) return
    const next = { ...state, ...(typeof patch === 'function' ? patch(state) : patch), dirty: true }
    if (next.gen !== state.gen || next.mod !== state.mod || next.reference !== state.reference) {
      const now = Date.now()
      if (!join && (step || now - lastAt > 600)) past = [...past.slice(-99), kept()]
      ahead = []
      lastAt = step ? 0 : now
    }
    state = next; emit()
  }
/* a step from one pile to the other (redo: plan 105 1.2); a new change empties what was ahead */
  const step = (from, to) => { const was = from.pop(); if (!state || !was) return; to.push(kept()); lastAt = 0; state = { ...state, ...was, dirty: true }; emit() }
  const undo = () => step(past, ahead)
  const redo = () => step(ahead, past)
  /* open a visit: `mode` and `settings` where it was left (or the boards' starts), `form` the outline given in,
     `source` Modify's (a kept file is read back into its image; anything else is the form given in). `owner` is the
     caller's own, carried untouched (the Editor keeps its layer there) */
  const open = ({ mode, settings, amount = 100, form = null, source = { kind: 'form' }, owner = null } = {}) => {
    const visit = {
      owner, dirty: false, peek: false, reference: null, amount,
      tab: mode === 'modify' ? 'modify' : 'generate',
      gen: { ...SYSTEM_START, ...(mode === 'generate' ? systemSettings(settings) : null) },
      mod: { ...TUNER_START, ...(mode === 'modify' ? engineSettings(settings) : null) },
      /* a library mark (plan 73 4.2) carries its own SVG: read at once */
      source, img: source?.kind === 'library' ? libraryImage(source) : formImage(form),
    }
    past = []; ahead = []; lastAt = 0
    start(visit)
    if (source?.kind === 'file') imageOf(source, (img) => { if (state?.owner === owner && state.source === source) start({ ...state, img }) })
  }
  return {
    get, set, start, open, undo, redo,
    subscribe: (f) => { subs.add(f); return () => { subs.delete(f) } },
    /* Reset: every setting of the tab on screen back to its start, one step; Generate's reference image goes with them */
    reset: () => state && set((t) => (t.tab === 'modify' ? { mod: { ...TUNER_START, svgByPart: t.mod.svgByPart } } : { gen: { ...SYSTEM_START }, reference: null }), { step: true }),
    end: () => start(null),
    togglePeek: () => { if (state) start({ ...state, peek: !state.peek }) },
    use: () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, get),
  }
}
