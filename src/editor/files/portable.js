import { inlineMedia, safeName } from '../shell/export/render.js'
import { versionsOf } from './versions.js'

/* ONE PORTABLE FILE (plan-2026-11-19-kolbox-whats-left C8, W30.3): the document as one `.kol.json` that opens anywhere
 * KOL runs. It is the engine's own settings envelope (useComposeFile onSaveSettings: `page`, `version`, `spec`), so the
 * engine's "Load from file" reads it too, with the media inside it as data (a photo's blob or library address does not
 * travel). What a saved file keeps (Save as's checks) is applied by `keep` below, for the library and for this file alike. */
const PAGE = 'kol-design-editor'
const VERSION = 1
export const EXT = '.kol.json'

/* VIDEO CLIPS (W11.4) travel as data like photos. A portable file takes any clip; the library is this browser's
   storage, a few MB for every file together, so a clip over LIBRARY_CLIP_BYTES keeps its address there (a library
   clip opens; a dropped clip's address lasts the session) instead of making every later save fail */
export const LIBRARY_CLIP_BYTES = 1.5e6

/* a spec with what it keeps: media as data (clips up to `clips` bytes), the theme (its palette) or none */
export async function keep(spec, { media = true, theme = true } = {}, clips = LIBRARY_CLIP_BYTES) {
  const out = { ...spec }
  if (media) out.layers = await inlineMedia(spec.layers ?? [], { clips })
  if (!theme) out.palette = null
  return out
}

/* spec → the file's Blob and name */
export async function portableFile(spec, name) {
  const env = { page: PAGE, version: VERSION, spec: await keep(spec, { media: true, theme: true }, Infinity) }
  return { blob: new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' }), name: `${safeName(name)}${EXT}` }
}

/* patches → the one file Monitor's Import reads: each stored file with its versions. `whole`: false when the account's
   versions could not be read, so only this browser's are in it */
export async function monitorFile(files) {
  const read = await Promise.all(files.map((spec) => versionsOf(spec.id)))
  const env = { page: 'kol-fxr-patches', version: 1, files: files.map((spec, i) => ({ spec, versions: read[i].rows.map(({ id, at, recordedAt, item }) => ({ id, at, recordedAt, item })) })) }
  return { blob: new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' }), name: `fxr-patches${EXT}`, whole: read.every((r) => r.whole) }
}

/* a picked File → its spec, or a thrown Error that says what is wrong (the engine's messages) */
export async function readPortable(file) {
  /* A DOCUMENT (plan 61 2.1): a `.md`, `.txt` or `.html` file is a writer file, its text kept as it is (a Markdown
     frontmatter block too); an `.html` page keeps what is in its <body>, the fragment the writer's Rich text edits and
     its export wraps */
  /* A GLYPHS FILE (plan 68 3.2): a type project, read by the type lab (loaded here) */
  if (/\.glyphs$/i.test(file.name)) return (await import('../../typelab/typeFiles.js')).specFromGlyphs(await file.text())
  /* AN SVG OR AN IMAGE (plan 72 2.2; plan 113 1.5 since the Tuner retired): an LYR file with one form layer, Tune
     reading it from that file (lyr/fromTune.js) */
  if (/^image\//.test(file.type) || /\.svg$/i.test(file.name)) {
    const [{ sourceOf, TUNER_START_SETTINGS }, { lyrOfTune }] = await Promise.all([import('../../tune/tunerFiles.js'), import('../../lyr/fromTune.js')])
    const name = file.name.replace(/\.\w+$/, '') || 'Untitled'
    const spec = await lyrOfTune({ mode: 'modify', settings: TUNER_START_SETTINGS, amount: 100, source: await sourceOf(file) }, name)
    if (!spec) throw new Error('No form could be read from that picture')
    return { ...spec, name }
  }
  const ext = /\.(md|txt|html)$/i.exec(file.name)?.[1]?.toLowerCase()
  if (ext) {
    const text = await file.text()
    const source = ext === 'html' ? (/<body[^>]*>([\s\S]*)<\/body>/i.exec(text)?.[1]?.trim() ?? text) : text
    const title = file.name.replace(/\.\w+$/, '') || 'Untitled'
    return { mode: 'write', intent: 'whole', aspect: '1:1', palette: null, layers: [], name: title, write: { ext, source, title } }
  }
  let env
  try { env = JSON.parse(await file.text()) } catch { throw new Error('Not a JSON file') }
  /* A DECK FILE (plan 89 3.2): the `.deck.json` a deck's Export writes becomes a new deck; it opens at `#/deck/<id>` */
  if (env?.kind && !env.page) {
    const deck = (await import('../../deck/exportRows.js')).deckFromFile(env, file.name)
    if (deck) return (await import('../../deck/deckFiles.js')).fileSpec(deck)
  }
  /* A MONITOR PATCH (plan 57 W2.2): the file monitor.kolkrabbi.io's Export writes (`downloadPatch`: rows and cables, no
     envelope) becomes a patch file here, kept with the others */
  if (env && !env.page && (Array.isArray(env.rows) || Array.isArray(env.connections))) {
    const name = env.name || file.name.replace(/\.json$/i, '')
    return { mode: 'monitor', intent: 'whole', aspect: '1:1', palette: null, layers: [], name, patch: { kind: 'patch', description: env.description ?? '', data: env } }
  }
  if (!env || env.page !== PAGE) throw new Error('Not a KOL file')
  if (env.version !== VERSION) throw new Error(`Unsupported file version (${env.version})`)
  if (!env.spec || typeof env.spec !== 'object' || !Array.isArray(env.spec.layers)) throw new Error('No document in file')
  return { ...env.spec, name: env.spec.name || file.name.replace(/\.kol\.json$|\.json$/i, '') }
}

/* the browser's file picker, for one portable file; resolves the File or null. `documents`: Home's Open file… takes a
   document too (plan 61 2.1); the editor's File › Open stays on KOL files */
export const pickPortable = (documents = false) => new Promise((resolve) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = `${EXT},.json,application/json${documents ? ',.md,.txt,.html,text/markdown,text/plain,text/html,.glyphs,.svg,image/*' : ''}`
  input.onchange = () => resolve(input.files?.[0] ?? null)
  input.addEventListener('cancel', () => resolve(null))
  input.click()
})

/* A GLYPHS PACKAGE (plan 68 3.2): a `.glyphspackage` is a folder, which the file picker cannot take: the folder picker,
   resolving its files (or null), then read as a type project */
export const pickFolder = () => new Promise((resolve) => {
  const input = document.createElement('input')
  input.type = 'file'
  input.webkitdirectory = true
  input.onchange = () => resolve(input.files?.length ? [...input.files] : null)
  input.addEventListener('cancel', () => resolve(null))
  input.click()
})
export const readGlyphsPackageFiles = async (files) => (await import('../../typelab/typeFiles.js')).specFromGlyphsPackage(files)
