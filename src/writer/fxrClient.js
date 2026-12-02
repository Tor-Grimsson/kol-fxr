/* THE WRITER'S CLIENT IN FXR (plan 61 1.2): Folio's data seam (client.js has the contract) over fxr's own library, so a
   document is a file like any other (Home, folders, the account's sync, versions). A document is the library file
     { v: 1, id: 'w-…', savedAt, updatedAt, name: title, mode: 'write', intent, aspect, layers: [], palette: null,
       write: { ext, source, title, page } }
   (`page`: the page's own settings beside its source, plan 66 3.1 and 7.1: { margins: { l, r, t, b }, paper, ink })
   in the `preset` slot, as Monitor's patches are (monitor/hooks/useLibraryStore.js). The writer's own autosave (a second
   after typing) is the save; each save keeps the stored copy it replaces as a version (files/versions.js). Its shelves
   are fxr's folders. Media is fxr's (kol-media-client), read-only by ruling: `upload` hands the export over as a
   download. `check` is left out (optional in the contract): Code checks with its language's parser (CodeEditor.jsx). */
import { getMediaClient, isImageType } from '../editor/library/mediaLibrary.js'
import { loadLibrary, saveLibrary } from '../editor/library/LibraryProvider.jsx'
import { getLibrarySession } from '../editor/library/libraryApi.js'
import { recordVersion } from '../editor/files/versions.js'
import { listFolders, moveFile, placeOf, trashedAt } from '../editor/files/places.js'

const SLOT = 'preset'
const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i
const slugOf = (s) => String(s || 'untitled').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\.\w+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'
/* the writer's "file": `write/<id>/<name>.<ext>` (the writer shows its last part as the file name) */
const fileOf = (f) => `write/${f.id}/${slugOf(f.write.title)}.${f.write.ext}`
const idOf = (file) => file.split('/')[1]
const formatOf = (ext) => (ext === 'md' ? 'md' : ext === 'txt' ? 'txt' : ext === 'html' ? 'rich' : 'code')

const docs = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === 'write' && f.write)
const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }
/* one document written into fxr's library (new or in place), then pushed to the account */
function put(id, write) {
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const was = list.find((f) => f.id === id)
  const now = Date.now()
  const file = { v: 1, id, savedAt: was?.savedAt ?? now, updatedAt: now, name: write.title, mode: 'write', intent: 'whole', aspect: '1:1', layers: [], palette: null, write }
  saveLibrary({ ...lib, [SLOT]: was ? list.map((f) => (f.id === id ? file : f)) : [...list, file] })
  push({ op: 'put', kind: SLOT, item: file })
  return file
}
const stored = (file) => {
  const f = docs().find((d) => d.id === idOf(file))
  if (!f) throw new Error('not a document in this library')
  return f
}
/* before a write over a stored document, its copy is kept as a version (one every few minutes, files/versions.js) */
const keepVersion = (f) => recordVersion(f).catch(() => { /* no IndexedDB (private window): saved without a version */ })

/* the shelves the writer lists are fxr's folders (Drafts first); the documents, fxr's files of kind write. Live
   bindings: re-read when the folders or the library change */
const readShelves = () => listFolders().map((f) => ({ id: f.id, label: f.name }))
/* a document in Trash is hidden from the writer's tree, as Home keeps it out of its folders */
const readDocs = () => docs().map((f) => ({ key: `write/${f.id}`, collection: 'write', id: f.id, title: f.write.title || f.name || 'Untitled', shelf: placeOf(f.id), file: fileOf(f), hidden: !!trashedAt(f.id) }))
export let SHELVES = readShelves()
export let DOCS = readDocs()
if (typeof window !== 'undefined') {
  window.addEventListener('kolbox:places', () => { SHELVES = readShelves(); DOCS = readDocs() })
  window.addEventListener('kol:library', () => { DOCS = readDocs() })
}

/* a document by its address (#/write/<id>), in the shape the writer opens */
export function findDoc(collection, id) {
  if (collection !== 'write') return undefined
  const f = docs().find((d) => d.id === id)
  if (!f) return undefined
  return { key: `write/${id}`, collection, id, file: fileOf(f), source: f.write.source, title: f.write.title, ext: f.write.ext, format: formatOf(f.write.ext), shelf: placeOf(id), page: f.write.page }
}

/* an image's address: a listed one carries its own, a key is on the media bucket */
export const urlOf = (f) => f.url || fxrClient.assetUrl(f.key)

/* the picker's buckets: fxr's three public stores, named as Folio names them; none is private here */
const BUCKETS = [
  { id: 'r2', label: 'Media', note: 'kol-media, r2.kolkrabbi.io', host: 'r2.kolkrabbi.io', upload: 1 },
  { id: 'b2', label: 'Website', note: 'B2 kolkrabbi, b2.kolkrabbi.io', host: 'b2.kolkrabbi.io' },
  { id: 'b2vault', label: 'Vault', note: 'B2 kol-vault-media, b2v.kolkrabbi.io', host: 'b2v.kolkrabbi.io' },
]
const INDEXES = { bucket: { folders: [] }, buckets: BUCKETS }

export const fxrClient = {
  /* the images in a bucket, from fxr's media client */
  async list(bucket) {
    const rows = await getMediaClient().listMedia('', { bucket })
    return rows.filter((r) => isImageType(r.contentType) || IMAGE.test(r.key)).map((r) => ({ key: r.key, name: r.key.split('/').pop(), url: getMediaClient().mediaUrl(r, bucket), bucket }))
  },
  read: (name) => INDEXES[name],
  async create({ ext = 'md', title, shelf, source, page }) {
    const id = `w-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    const f = put(id, { ext, source: typeof source === 'string' ? source : '', title: title || 'Untitled', ...(page ? { page } : {}) })
    if (shelf && listFolders().some((d) => d.id === shelf)) moveFile(id, shelf)
    return { ok: true, collection: 'write', id, file: fileOf(f) }
  },
  /* `title`: the one the document has now (its heading, or the name given it), so a title is not fixed at the first
     save (MW3); the file's address follows it */
  async save({ file, source, page, title }) {
    const f = stored(file)
    await keepVersion(f)
    const next = put(f.id, { ...f.write, source, ...(page ? { page } : {}), ...(title ? { title } : {}) })
    return { ok: true, file: fileOf(next) }
  },
  /* Markdown, plain text, rich text and code are one file: the format changes in place, in one write */
  async convert({ file, ext, source, page }) {
    const f = stored(file)
    await keepVersion(f)
    const next = put(f.id, { ...f.write, ext, source, ...(page ? { page } : {}) })
    return { ok: true, collection: 'write', id: f.id, file: fileOf(next) }
  },
  /* the writer's shelf is the file's folder */
  meta(fields) {
    if (!fields) return {}
    const id = fields.key?.split('/')[1]
    if (id && fields.shelf && listFolders().some((d) => d.id === fields.shelf)) moveFile(id, fields.shelf)
    return Promise.resolve({ ok: true })
  },
  /* read-only Media: the snapshot is the export, downloaded */
  async upload({ name, source, type }) {
    const url = URL.createObjectURL(new Blob([source], { type }))
    Object.assign(document.createElement('a'), { href: url, download: name }).click()
    return { url }
  },
  assetUrl: (key) => getMediaClient().mediaUrl(key, 'r2'),
}
