import { useSyncExternalStore } from 'react'
import { loadLibrary, saveLibrary } from '../../editor/library/LibraryProvider'
import { getLibrarySession } from '../../editor/library/libraryApi'

/**
 * The library store — IN FXR, MONITOR'S SAVES ARE FXR FILES (plan 57 W2.1, 2026-11-28). In kol-monitor this was its
 * own localStorage list (`monitor-library`) with its own sync; that original is in
 * `_tmp/2026-11-28-monitor-copy-left-out/hooks/`. Here every save is a file in fxr's one library (the `preset` slot,
 * `mode: 'monitor'`), so it lists on Home, sits in folders, and syncs with the account like a design. The rack still
 * talks to this module in Monitor's own words; only where the list lives changed. A Monitor item
 *   { id: 'usr-…', kind: 'patch' | 'stage', name, description, savedAt, data, images?, cover? }
 * is stored as the fxr file
 *   { v: 1, id, savedAt, updatedAt, name, mode: 'monitor', intent, aspect, layers: [], thumb: cover,
 *     patch: { kind, description, data } }
 * `data` is `snapshotPatch`'s shape, the same object Monitor's Export writes. Ids stay `usr-<base36>` (the rack tells a
 * saved patch from a preset by that prefix).
 */
const SLOT = 'preset'

/* the starters every user gets as their own files in kol-monitor; not seeded in fxr (they are in the Library) */
export const STARTERS = ['init', 'morph', 'trail-spin', 'raster', 'slit-echo']

const toItem = (f) => ({
  id: f.id, kind: f.patch?.kind ?? 'patch', name: f.name || 'Untitled', description: f.patch?.description ?? '',
  savedAt: f.updatedAt ?? f.savedAt, data: f.patch?.data ?? {},
  images: f.thumb ? [{ id: 'output', src: f.thumb, label: 'Output' }] : [], ...(f.thumb && { cover: f.thumb }),
})
const toFile = (item, was) => ({
  v: 1, id: item.id, savedAt: was?.savedAt ?? item.savedAt ?? Date.now(), updatedAt: Date.now(), name: item.name || 'Untitled',
  mode: 'monitor', intent: 'whole', aspect: '1:1', layers: [], palette: null,
  ...(item.cover ?? item.images?.[0]?.src ? { thumb: item.cover ?? item.images[0].src } : {}),
  patch: { kind: item.kind ?? 'patch', description: item.description ?? '', data: item.data },
})

const read = () => (loadLibrary()[SLOT] ?? []).filter((f) => f.mode === 'monitor').map(toItem)
let items = read()
const listeners = new Set()
const emit = () => { items = read(); listeners.forEach((l) => l()) }
/* the list is re-read from fxr's library (Home may have renamed or removed a patch since) */
export const refreshLibrary = emit
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
const getSnapshot = () => items

const push = (op) => { const s = getLibrarySession(); if (s) s.backend.push(op).catch((e) => console.warn('library sync: push failed —', e?.message || e)) }
/* one item written into fxr's library (new or in place), then pushed to the account */
function put(item) {
  const lib = loadLibrary()
  const list = lib[SLOT] ?? []
  const was = list.find((f) => f.id === item.id)
  const file = toFile(item, was)
  saveLibrary({ ...lib, [SLOT]: was ? list.map((f) => (f.id === item.id ? file : f)) : [...list, file] })
  push({ op: 'put', kind: SLOT, item: file })
  emit()
}

/* a saved patch: Monitor's own `usr-` id, or any fxr file of kind monitor (a Library patch duplicated on fxr's side) */
export const isSavedId = (id) => typeof id === 'string' && (id.startsWith('usr-') || items.some((i) => i.id === id))

/* the patch open on the rack, from the address (#/monitor/<id>) */
const openId = () => { const id = decodeURIComponent(window.location.hash.split('/')[2] ?? ''); return isSavedId(id) ? id : null }

/* `thumb` (the output frame Save captured) is the cover. A save of the patch that is open writes it in place (the rack's
   Save always added a new one in kol-monitor); a new one takes the address, so the next Save is in place too. */
export function addToLibrary(patch, { thumb, kind = 'patch', images } = {}) {
  const imgs = images ?? (thumb ? [{ id: 'output', src: thumb, label: 'Output' }] : [])
  const open = kind === 'patch' ? items.find((i) => i.id === openId()) : null
  const item = { id: open?.id ?? `usr-${Date.now().toString(36)}`, kind, name: patch.name || 'Untitled', description: patch.description || '', savedAt: Date.now(), images: imgs, ...(imgs[0] && { cover: imgs[0].src }), data: patch }
  put(item)
  if (kind === 'patch' && !open && window.location.hash.startsWith('#/monitor')) window.history.replaceState(window.history.state, '', `#/monitor/${item.id}`)
  return item
}

export function renameInLibrary(id, name) {
  const it = items.find((i) => i.id === id)
  if (it) put({ ...it, name, data: { ...it.data, name } })
}

export function removeFromLibrary(id) {
  const lib = loadLibrary()
  saveLibrary({ ...lib, [SLOT]: (lib[SLOT] ?? []).filter((f) => f.id !== id) })
  push({ op: 'remove', kind: SLOT, id })
  emit()
}

/* kol-monitor seeds the starters as the user's own files; fxr does not (a no-op kept for the callers) */
export function seedLibrary() { return [] }

/* a save's pictures and its picks — `images`, `cover` */
export function editSaved(id, patch) {
  const it = items.find((i) => i.id === id)
  if (it) put({ ...it, ...patch })
}

export const findSaved = (id) => items.find((i) => i.id === id)

export const getSaved = () => items
/* kol-monitor's sign-in merge wrote the merged list here; fxr's own sync merges the library, so nothing to do */
export const replaceSaved = () => {}

/** The user's saved patches, oldest first. */
export const useLibrary = () => useSyncExternalStore(subscribe, getSnapshot)
