/* VERSION HISTORY (plan 56 W4, 2026-11-27; the user: "editor should auto save file states like figma? and rather have
 * version history"). Before autosave writes over a file, the stored copy it replaces is kept here as a version, at most
 * one every few minutes, the newest 30 per file, in this browser's IndexedDB.
 * ON THE ACCOUNT (plan 61 4.2, 2026-11-28): signed in, each version also goes up as one row (the Worker's `versions`
 * table, the same 30 a file), and Version history lists this browser's and the account's together, one per id. A version
 * made signed out or offline goes up on the next sign-in (`uploadPendingVersions`, from libraryApi.js); its id is made
 * here once, so a retry never doubles it. Signed out, nothing leaves the browser. */
import { getLibraryApi, getLibrarySession } from '../library/libraryApi'
import { mergeVersions } from '../library/mergeRemote'

const DB = 'kol.fxr.versions'
const STORE = 'versions'
const MAX = 30
export const VERSION_GAP = 5 * 60e3

let dbp = null
const db = () => (dbp ??= new Promise((resolve, reject) => {
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => {
    const s = r.result.createObjectStore(STORE, { keyPath: 'key', autoIncrement: true })
    s.createIndex('file', 'fileId')
  }
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => reject(r.error)
}))

const done = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error) })

const newest = (a, b) => (b.recordedAt ?? b.at) - (a.recordedAt ?? a.at)
const localVersions = async (fileId) => {
  const tx = (await db()).transaction(STORE, 'readonly')
  return (await done(tx.objectStore(STORE).index('file').getAll(fileId))).sort(newest)
}
const backend = () => getLibrarySession()?.backend ?? null
/* a Home example or a shipped file never leaves the browser (mergeRemote.js), and neither do its versions */
const staysLocal = (row) => !!(row.item?.sample || row.item?.shipped)

/* every version of a file, newest first: { key, id, fileId, at (when that state was saved), recordedAt, item }. Signed in,
 * the account's are merged in by id (an account-only row has no `key`: its `key` is its id); an unreachable account
 * lists this browser's alone. `whole`: false when the account this library syncs to did not answer. */
export async function versionsOf(fileId) {
  const rows = await localVersions(fileId)
  const b = backend()
  if (!b) return { rows, whole: !getLibraryApi() }
  let remote = []
  try { remote = await b.listVersions(fileId) } catch { return { rows, whole: false } }
  return { rows: mergeVersions(rows, remote, MAX), whole: true }
}
export const listVersions = async (fileId) => (await versionsOf(fileId)).rows

/* send one local row up and mark it sent; a refused row (too close to another, or its file deleted) is sent too */
async function upload(row) {
  const b = backend()
  if (!b || staysLocal(row)) return
  await b.putVersion(row)
  const tx = (await db()).transaction(STORE, 'readwrite')
  tx.objectStore(STORE).put({ ...row, uploaded: true })
}

/* on sign-in: every local version not yet sent goes up, oldest first (a row from before 4.2 gets its id first) */
export async function uploadPendingVersions() {
  if (!backend()) return
  const tx = (await db()).transaction(STORE, 'readwrite')
  const s = tx.objectStore(STORE)
  const rows = (await done(s.getAll())).filter((r) => !r.uploaded && !staysLocal(r))
  for (const r of rows) if (!r.id) { r.id = crypto.randomUUID(); s.put(r) }
  await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error) })
  for (const r of rows.sort((a, b) => -newest(a, b))) await upload(r)
}

/* a deleted file's versions go with it (the account's go with the Worker's DELETE) */
export async function deleteVersions(fileId) {
  const rows = await localVersions(fileId)
  const tx = (await db()).transaction(STORE, 'readwrite')
  for (const r of rows) tx.objectStore(STORE).delete(r.key)
  await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error) })
}

/* keep `item` (the stored file about to be overwritten) unless the newest version is younger than VERSION_GAP; trims to MAX */
export async function recordVersion(item, now = Date.now()) {
  if (!item?.id) return false
  const rows = await localVersions(item.id)
  if (rows[0] && now - (rows[0].recordedAt ?? rows[0].at) < VERSION_GAP) return false
  const tx = (await db()).transaction(STORE, 'readwrite')
  const s = tx.objectStore(STORE)
  const row = { id: crypto.randomUUID(), fileId: item.id, at: item.updatedAt ?? item.savedAt ?? now, recordedAt: now, item }
  const key = s.add(row)
  for (const old of rows.slice(MAX - 1)) s.delete(old.key)
  await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error) })
  /* write-behind: a failed send stays unsent and goes up on the next sign-in */
  upload({ ...row, key: key.result }).catch((e) => console.warn('version sync: upload failed —', e?.message || e))
  return true
}
