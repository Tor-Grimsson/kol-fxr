/* A TUNED FORM IS A FILE (plan 72 2.2, 2026-11-29), as a type project is (typelab/typeFiles.js) and a document is
   (writer/fxrClient.js): a file in the one library, so it lists on Home, sits in folders, keeps versions and syncs with
   the account. A form is the library file
     { v: 1, id, savedAt, updatedAt, name, mode: 'tune', intent: 'whole', aspect: '3:2', layers: [], palette: null, coverSvg,
       tune: { mode, settings, amount, source? } }
   in the `preset` slot: what a Tune row keeps (the Editor's effect), less the geometry, plus Modify's source (the file
   the form is read from, its picture as a data address and an SVG's own text). The cover is the form on its board. */
import { inksOf } from './inks.js'
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { resultOf, systemSettings } from './tune.js'
import { SYSTEM_START, TUNER_START } from './TunePanel.jsx'

const SLOT = 'preset'
export const MODE = 'tune'

const files = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === MODE && f.tune)
const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }

export const findFile = (id) => files().find((f) => f.id === id)
export const listFiles = () => files()
export const countFiles = () => files().length
export const freshId = () => `u-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* a new form: Generate on the board's starts, or Modify on a file */
export const newForm = (name, { id = freshId(), source = null } = {}) => ({ id, name, tune: { mode: source ? 'modify' : 'generate', settings: source ? TUNER_START : SYSTEM_START, amount: 100, ...(source ? { source } : {}) } })

/* a visit of the tune store as the file keeps it */
export const tuneOf = (s) => ({ mode: s.tab, settings: s.tab === 'generate' ? s.gen : s.mod, amount: s.amount, ...(s.source?.kind === 'file' || s.source?.kind === 'library' ? { source: s.source } : {}) })

/* THE FORM AS SVG: the board's 1200 by 800 frame (kol-component's Board, centred on 0), its ground and the form in its
   ink; the export and the cover */
export function formSvg(s) {
  const r = resultOf(s)
  const inks = inksOf(r.settings) ?? inksOf({ palette: 'ink on paper' })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-600 -400 1200 800"><rect x="-600" y="-400" width="1200" height="800" fill="${inks.ground}"/><path d="${r.d}" fill="${inks.ink}" fill-rule="${r.fillRule}"/></svg>`
}

/* a kept form as a visit of the store, its picture not read yet */
const visitOf = (t) => ({ tab: t.mode, amount: t.amount, gen: { ...SYSTEM_START, ...(t.mode === 'generate' ? systemSettings(t.settings) : null) }, mod: { ...TUNER_START, ...(t.mode === 'modify' ? t.settings : null) }, source: t.source, img: null })
/* a form as a new file's spec (Home's Create, Open file, the menu's New form and Duplicate). `cover`: the form's SVG as
   the screen draws it; with none, a Generate form draws its own, and a Modify form read from a file waits for its first
   save (its picture is read in the browser, after) */
export const fileSpec = (form, cover = form.tune.source ? null : formSvg(visitOf(form.tune))) => ({ mode: MODE, intent: 'whole', aspect: '3:2', layers: [], palette: null, name: form.name, ...(cover ? { coverSvg: cover } : {}), tune: form.tune })

/* one form written into the library (new or in place), then pushed to the account; the copy it replaces is kept as a
   version first (one every few minutes, files/versions.js) */
export async function saveForm(form, cover) {
  const was = findFile(form.id)
  if (was) await recordVersion(was).catch(() => { /* no IndexedDB (private window): saved without a version */ })
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const now = Date.now()
  const file = { v: 1, id: form.id, savedAt: was?.savedAt ?? now, updatedAt: now, ...fileSpec(form, cover) }
  saveLibrary({ ...lib, [SLOT]: list.some((f) => f.id === form.id) ? list.map((f) => (f.id === form.id ? file : f)) : [...list, file] })
  push({ op: 'put', kind: SLOT, item: file })
  return file
}

/* OPEN FILE: an SVG or an image becomes a form in Modify, read from that file */
export const isFormFile = (file) => /^image\//.test(file?.type ?? '') || /\.svg$/i.test(file?.name ?? '')
export function sourceOf(file) {
  const read = (as) => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(new Error('That file could not be read')); r[as](file) })
  /* an SVG's picture is its own text as a data address (a picked .svg can come with no type, and a typeless data
     address does not load as an image) */
  if (/svg/.test(file.type) || /\.svg$/i.test(file.name)) return read('readAsText').then((svg) => ({ kind: 'file', name: file.name, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, svg }))
  return read('readAsDataURL').then((src) => ({ kind: 'file', name: file.name, src, svg: null }))
}
/* Modify's start, for a picture opened as an LYR file (editor/files/portable.js) */
export const TUNER_START_SETTINGS = TUNER_START
export const specFromFile = async (file) => {
  const source = await sourceOf(file)
  return fileSpec(newForm(file.name.replace(/\.\w+$/, '') || 'Untitled', { source }))
}

/* OPEN IN TUNER (plan 72 3.1): a form handed from another screen (the Editor's Tune row), opened by the Tuner on its id;
   not a file until the Tuner saves it */
let handed = null
export const handForm = (form) => { handed = form }
export const takeForm = (id) => (handed?.id === id ? handed : null)

/* THE TUNER'S EXAMPLES (plan 72 3.1, the Library's Tuner tab): the 24 rolls the engine rolls (systemSeeds, the rolls of
   The mark), each a form in Generate on its roll, named as the package names it ("random 1"). Fixed ids, never
   in the library, so never synced. A seed opens in the Tuner (#/tune/ship:tune:<n>); its first change, or Duplicate,
   makes it the user's file */
const SEED = 'ship:tune:'
export const SEEDS = Array.from({ length: 24 }, (_, i) => ({ id: `${SEED}${i + 1}`, name: `random ${i + 1}`, tune: { mode: 'generate', settings: { ...SYSTEM_START, random: i + 1 }, amount: 100 } }))
export const findSeed = (id) => SEEDS.find((f) => f.id === id)
