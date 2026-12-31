import { useSyncExternalStore } from 'react'
import { getLibrarySession, subscribeLibrarySession, updateAccount } from '../library/libraryApi.js'
import { syncStep } from './placesSync.js'

/* WHERE A FILE LIVES (plan-2026-11-19-kolbox-whats-left C8, W30.3 and 30.4): the account's folders, the ONE folder each file
 * is in, and what each file keeps with it (its media, its theme). A file is the engine's stored preset (the library,
 * `kol.editor.library.v3`); its validator keeps only the fields it knows, so the place is held here, by file id, and
 * a file with no entry is in Drafts.
 * THE ACCOUNT holds them in `prefs.places` (plan 77 1.5, `write` below); the calls answer from this browser at once:
 * FOLDERS HOLD FOLDERS (plan 125 3.4, his ruling 2026-12-31, as Figma's): a folder may name its `parent`; none, it sits
 * at the top (every folder made before this). childFolders, pathOf, moveFolder; Delete and Restore take what is inside.
 * listFolders, createFolder, placeOf, moveFile,
 * keepOf/setKeep, trashFile/restoreFile, toggleStar, renameFolder/setFolderColor/removeFolder (and forget, on delete). Each answers at once from this browser's storage; a backend makes them async
 * behind the same names and pushes `kolbox:places` when the account's rows change. */
const KEY = 'kolbox.places.v1'
export const DRAFTS = { id: 'drafts', name: 'Drafts', builtIn: true }
/* what a new file keeps, by default: its media (photos as data in the file) and its theme (the palette) */
export const KEEP_DEFAULT = { media: true, theme: true }

const EMPTY = { folders: [], placeOf: {}, keepOf: {}, trashed: {}, starred: [] }
let cache = null
function read() {
  if (cache) return cache
  try { cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || 'null') } } catch { cache = { ...EMPTY } }
  return cache
}
function store(next) {
  cache = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch (e) { console.warn('places: could not save to this browser:', e?.message || e) }
  window.dispatchEvent(new CustomEvent('kolbox:places'))
}
/* ON THE ACCOUNT (plan 77 1.5): every change is stamped `at` and, signed in, the whole set goes to the account's
   `prefs.places` (the Worker merges prefs key by key); a session (sign-in, a restored one, the account refreshed) brings
   the account's copy when it is newer (placesSync.js), so a second browser finds the folders, Trash and stars, and a file
   trashed on one device is trashed on the other */
let pushTimer = 0
const push = () => {
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => {
    if (getLibrarySession()) updateAccount({ prefs: { places: read() } }).catch((e) => console.warn('places: could not reach the account:', e?.message || e))
  }, 400)
}
function write(next) {
  store({ ...next, at: Date.now() })
  push()
}
const settle = () => {
  const remote = getLibrarySession()?.user?.prefs?.places
  const step = syncStep(read(), remote)
  if (step === 'adopt') store({ ...EMPTY, ...remote })
  else if (step === 'push') push()
}
if (typeof window !== 'undefined') { subscribeLibrarySession(settle); settle() }
const subscribe = (on) => {
  const storage = (e) => { if (e.key === KEY) { cache = null; on() } }
  window.addEventListener('kolbox:places', on)
  window.addEventListener('storage', storage)
  return () => { window.removeEventListener('kolbox:places', on); window.removeEventListener('storage', storage) }
}

/* Drafts first, then the account's folders in the order they were made */
export const listFolders = () => [DRAFTS, ...read().folders.filter((f) => !f.trashed)]
export const folderOf = (id) => listFolders().find((f) => f.id === id) ?? DRAFTS
/* a folder's parent, when that folder is still there; else none, and it sits at the top */
const parentIn = (folders, f) => (f?.parent && folders.some((x) => x.id === f.parent && !x.trashed) ? f.parent : null)
/* the folders inside one (`null`: the top), in the order they were made */
export const childFolders = (parentId = null) => { const live = read().folders.filter((f) => !f.trashed); return live.filter((f) => parentIn(live, f) === (parentId || null)) }
/* every folder under one, at any depth */
const under = (folders, id) => { const kids = folders.filter((f) => f.parent === id); return kids.flatMap((k) => [k, ...under(folders, k.id)]) }
/* the folders from the top down to this one, itself last */
export function pathOf(id) {
  const live = read().folders.filter((f) => !f.trashed)
  const out = []
  for (let f = live.find((x) => x.id === id); f && !out.includes(f); f = live.find((x) => x.id === parentIn(live, f))) out.unshift(f)
  return out
}
/* a new folder, inside `parent` when one is named; a name already in that place answers with the folder that has it */
export function createFolder(name, parent = null) {
  const n = String(name ?? '').trim()
  if (!n) return null
  const s = read()
  const into = parent && parent !== DRAFTS.id && s.folders.some((f) => f.id === parent && !f.trashed) ? parent : null
  const hit = childFolders(into).find((f) => f.name.toLowerCase() === n.toLowerCase())
  if (hit) return hit.id
  const id = `f-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  write({ ...s, folders: [...s.folders, { id, name: n, created: Date.now(), ...(into ? { parent: into } : {}) }] })
  return id
}
/* a folder into another (`null`: to the top). Refused, and false, into itself or into one of its own */
export function moveFolder(id, parentId = null) {
  const s = read()
  const into = parentId && parentId !== DRAFTS.id ? parentId : null
  if (!s.folders.some((f) => f.id === id) || into === id || under(s.folders, id).some((f) => f.id === into)) return false
  if (into && !s.folders.some((f) => f.id === into && !f.trashed)) return false
  write({ ...s, folders: s.folders.map((f) => { if (f.id !== id) return f; const { parent: _p, ...rest } = f; return into ? { ...rest, parent: into } : rest }) })
  return true
}
/* the folder a file lives in; Drafts when it has none (every file saved before this) */
export const placeOf = (fileId) => (read().placeOf[fileId] && listFolders().some((f) => f.id === read().placeOf[fileId]) ? read().placeOf[fileId] : DRAFTS.id)
export function moveFile(fileId, folderId) {
  if (!fileId) return
  const s = read()
  write({ ...s, placeOf: { ...s.placeOf, [fileId]: folderId || DRAFTS.id } })
}
export const keepOf = (fileId) => ({ ...KEEP_DEFAULT, ...(read().keepOf[fileId] ?? {}) })
export function setKeep(fileId, keep) {
  if (!fileId) return
  const s = read()
  write({ ...s, keepOf: { ...s.keepOf, [fileId]: { ...KEEP_DEFAULT, ...keep } } })
}
/* a removed file leaves no place, no trash entry and no star behind */
export function forget(fileId) {
  const s = read()
  const { [fileId]: _p, ...placeOf } = s.placeOf
  const { [fileId]: _k, ...keepOf } = s.keepOf
  const { [fileId]: _t, ...trashed } = s.trashed
  write({ ...s, placeOf, keepOf, trashed, starred: s.starred.filter((x) => x !== fileId) })
}

/* Trash, as Figma's file browser has it: Delete moves a file there (it keeps its folder), Restore brings it back to that
   folder; the time it was trashed, for Trash's "Date trashed" order */
export const trashedAt = (fileId) => read().trashed[fileId] ?? null
/* TRASH EMPTIES ITSELF (plan 115 2.2): a file 30 days in the Trash is gone; the ids past it, for the host to delete */
export const TRASH_DAYS = 30
export const expiredTrash = (now = Date.now()) => Object.entries(read().trashed).filter(([, at]) => now - at > TRASH_DAYS * 86400000).map(([id]) => id)
export function trashFile(fileId) {
  const s = read()
  write({ ...s, trashed: { ...s.trashed, [fileId]: Date.now() }, starred: s.starred.filter((x) => x !== fileId) })
}
export function restoreFile(fileId) {
  const s = read()
  const { [fileId]: _t, ...trashed } = s.trashed
  write({ ...s, trashed })
}

/* Starred: file and folder ids, in the order they were starred */
export const starredIds = () => read().starred
export const isStarred = (id) => read().starred.includes(id)
export function toggleStar(id) {
  const s = read()
  write({ ...s, starred: s.starred.includes(id) ? s.starred.filter((x) => x !== id) : [...s.starred, id] })
}

/* a folder's own rows: Rename, and Delete, which moves the folder and its files to Trash (plan 94 1.4, his ruling
   2026-12-04: a deleted folder goes to Trash, as Figma's). Restore brings the folder back with the files that went
   with it; a file restored on its own while its folder is in Trash comes back to Drafts */
export function renameFolder(id, name) {
  const n = String(name ?? '').trim()
  const s = read()
  if (n) write({ ...s, folders: s.folders.map((f) => (f.id === id ? { ...f, name: n } : f)) })
}
/* a folder's colour (plan 77 2.3): a hex its glyph is drawn in, on Home's title row and in the rail; none, the ink */
export function setFolderColor(id, color) {
  const s = read()
  write({ ...s, folders: s.folders.map((f) => (f.id === id ? { ...f, color } : f)) })
}
/* Delete takes the folders inside it and every file in any of them, all on one stamp */
export function removeFolder(id) {
  const s = read()
  const now = Date.now()
  const gone = new Set([id, ...under(s.folders.filter((f) => !f.trashed), id).map((f) => f.id)])
  const trashed = { ...s.trashed }
  Object.keys(s.placeOf).filter((f) => gone.has(s.placeOf[f])).forEach((f) => { trashed[f] ??= now })
  write({ ...s, folders: s.folders.map((f) => (gone.has(f.id) && !f.trashed ? { ...f, trashed: now } : f)), trashed, starred: s.starred.filter((x) => !gone.has(x)) })
}
/* the folders that went to Trash with a folder: those under it on its own stamp */
const wentWith = (folders, id, at) => under(folders, id).filter((f) => f.trashed === at)
/* the folders in Trash, each with the time it was trashed; one that went with its parent is listed under that parent, not alone */
export const trashedFolders = () => { const all = read().folders; return all.filter((f) => f.trashed && !all.some((p) => p.id === f.parent && p.trashed === f.trashed)) }
export function restoreFolder(id) {
  const s = read()
  const at = s.folders.find((f) => f.id === id)?.trashed
  if (!at) return
  const back = new Set([id, ...wentWith(s.folders, id, at).map((f) => f.id)])
  /* the files that went to Trash with them (same stamp) come back with them */
  const trashed = Object.fromEntries(Object.entries(s.trashed).filter(([f, t]) => !(back.has(s.placeOf[f]) && t === at)))
  write({ ...s, folders: s.folders.map((f) => { if (!back.has(f.id)) return f; const { trashed: _t, ...rest } = f; return rest }), trashed })
}
/* gone for good: the folder and what went with it leave the account; their files stay in Trash and would come back to Drafts */
export function purgeFolder(id) {
  const s = read()
  const at = s.folders.find((f) => f.id === id)?.trashed
  const gone = new Set([id, ...(at ? wentWith(s.folders, id, at).map((f) => f.id) : [])])
  write({ ...s, folders: s.folders.filter((f) => !gone.has(f.id)) })
}

/* React: re-render when the places change (here or in another tab) */
export function usePlaces() {
  return useSyncExternalStore(subscribe, read, read)
}
