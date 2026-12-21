/* A TYPE PROJECT IS A FILE (plan 68 3.1, 2026-11-28). The lab kept every project in one browser key of its own
   (kol-typelab-v2, retired to _tmp/2026-11-28-plan68/retired/); in fxr a project is a file in the one library, as
   Write's documents are (writer/fxrClient.js) and Monitor's patches (monitor/hooks/useLibraryStore.js), so it lists on
   Home, sits in folders, keeps versions and syncs with the account. A project is the library file
     { v: 1, id, savedAt, updatedAt, name, mode: 'type', intent, aspect: '16:9', layers: [], palette: null, coverSvg,
       typelab: <the project's JSON, project.js> }
   in the `preset` slot. The file's id and name are the project's (Home renames and duplicates the file). The cover is
   the project's text drawn with its own letters. The lab's five samples are the Library's Type tab: never stored here,
   so never synced. */
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { defaults } from './params.js'
import { layoutText } from './layout.js'
import './unite.js'
import { drawnOverrides, newProject, projectFromFont, SAMPLES } from './project.js'
import { readGlyphsPackage, readGlyphsText } from './glyphsFile.js'

const SLOT = 'preset'
export const MODE = 'type'

const files = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === MODE && f.typelab)
const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }

/* the project a file holds: its id and name are the file's */
export const projectOf = (f) => ({ ...f.typelab, id: f.id, name: f.name || f.typelab.name || 'Untitled' })
export const findFile = (id) => files().find((f) => f.id === id)
export const countFiles = () => files().length

/* THE COVER: the project's text set in its own letters, on the writer's white page with its ink (docCover.js), in a
   16:9 frame (the card's cover), the words centred with room round them */
const PAGE = '#ffffff'
const INK = '#262922'
export function coverOf(p) {
  const params = { ...defaults(), ...p.params }
  const text = p.text || p.settings?.defaultString || 'hello'
  const layout = layoutText(text, params, p.locks || {}, drawnOverrides(p), p.own || {}, p.kern || {})
  const w = Math.max(1, ...layout.lines.map((l) => l.width))
  const h = params.ascender - params.descender + (layout.lines.length - 1) * layout.lh
  const W = Math.round(Math.max(w * 2, h * 2.2 * 16 / 9))
  const H = Math.round(W * 9 / 16)
  const ox = (W - w) / 2
  const top = (H - h) / 2 + params.ascender
  const paths = layout.lines.flatMap((l) => l.items.filter((it) => it.kind === 'glyph').map((it) =>
    `<path transform="translate(${Math.round(ox + it.x)} ${Math.round(top - it.y)}) scale(1 -1)" d="${it.glyph.d}"/>`))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${PAGE}"/><g fill="${INK}">${paths.join('')}</g></svg>`
}

/* a project as a new file's spec (Home's Create, Open file, the Library's Duplicate) */
export const fileSpec = (p) => ({ mode: MODE, intent: 'whole', aspect: '16:9', layers: [], palette: null, name: p.name, coverSvg: coverOf(p), typelab: p })

/* one project written into the library (new or in place), then pushed to the account; the copy it replaces is kept as
   a version first (one every few minutes, files/versions.js) */
export async function saveProject(p) {
  const was = findFile(p.id)
  if (was) await recordVersion(was).catch(() => { /* no IndexedDB (private window): saved without a version */ })
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const now = Date.now()
  const file = { v: 1, id: p.id, savedAt: was?.savedAt ?? now, updatedAt: now, ...fileSpec(p) }
  saveLibrary({ ...lib, [SLOT]: list.some((f) => f.id === p.id) ? list.map((f) => (f.id === p.id ? file : f)) : [...list, file] })
  push({ op: 'put', kind: SLOT, item: file })
  return file
}

/* GLYPHS FILES IN (plan 68 3.2): a `.glyphs` file's text, or a `.glyphspackage` folder's files, read by the lab's own
   glyphsFile.js and made a project by its projectFromFont (every glyph with a character, in 1000 units); the lab's words
   when it cannot */
const fromFont = (read) => {
  let font
  try { font = read() } catch (e) { throw new Error(`That file could not be read: ${e.message}`) }
  if (!font.glyphs.some((g) => g.char && g.contours.length)) throw new Error('That file could not be read: no glyph in it has both a character and an outline')
  return fileSpec(projectFromFont(font))
}
export const specFromGlyphs = (text) => fromFont(() => readGlyphsText(text))
export async function specFromGlyphsPackage(files) {
  const info = files.find((f) => f.name === 'fontinfo.plist')
  const glyphs = await Promise.all(files.filter((f) => f.name.endsWith('.glyph')).map((f) => f.text()))
  const text = info ? await info.text() : null
  return fromFont(() => { if (!text) throw new Error('no fontinfo.plist in the folder'); return readGlyphsPackage(text, glyphs) })
}

/* THE SAMPLES (the Library's Type tab): fixed ids and dates, never in the library */
const SHIP_DATE = Date.parse('2026-11-26T12:00:00Z')
const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const SAMPLE_PROJECTS = SAMPLES.map(([name, text, p]) => newProject(name, {
  id: `ship:type:${slugOf(name)}`, text, params: { ...defaults(), ...p }, settings: { defaultString: text }, created: SHIP_DATE, updated: SHIP_DATE,
}))
export const findSample = (id) => SAMPLE_PROJECTS.find((p) => p.id === id)

/* SKETCHES (plan 109 5.5): a Generate sheet kept without a font, a library file of the Type kind beside the projects
     { v: 1, id, savedAt, updatedAt, name, mode: 'type', kind: 'sketch', ..., coverSvg, sketch: { st, keeps } }
   `st` the window's settings (its letters, seed and spread among them), `keeps` its kept sheets. A sketch has no
   `typelab`, so the lab never opens it as a project: the screen opens a new file with the Generate window on it. */
const sketchFiles = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === MODE && f.kind === 'sketch' && f.sketch)
export const listSketches = () => sketchFiles().map((f) => ({ id: f.id, name: f.name, sketch: f.sketch, coverSvg: f.coverSvg }))
export const findSketch = (id) => sketchFiles().find((f) => f.id === id)
export async function saveSketch({ name, sketch, coverSvg }) {
  const lib = loadLibrary()
  const now = Date.now()
  const id = `s-${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`
  const file = { v: 1, id, savedAt: now, updatedAt: now, name, mode: MODE, kind: 'sketch', intent: 'whole', aspect: '16:9', layers: [], palette: null, coverSvg, sketch }
  saveLibrary({ ...lib, [SLOT]: [...(lib[SLOT] ?? []), file] })
  push({ op: 'put', kind: SLOT, item: file })
  return file
}
