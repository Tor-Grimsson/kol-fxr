/* VERSION HISTORY (plan 56 W4, 2026-11-27; the user: "editor should auto save file states like figma? and rather have
 * version history"). Before autosave writes over a file, the stored copy it replaces is kept here as a version, at most
 * one every few minutes, the newest 30 per file. In this browser's IndexedDB: a file's versions do not follow the account
 * to another machine yet.
 * ponytail: browser-local versions; a `document_versions` table behind the Worker when history must follow the account. */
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

/* every version of a file, newest first: { key, fileId, at (when that state was saved), recordedAt, item } */
export async function listVersions(fileId) {
  const tx = (await db()).transaction(STORE, 'readonly')
  const rows = await done(tx.objectStore(STORE).index('file').getAll(fileId))
  return rows.sort((a, b) => (b.recordedAt ?? b.at) - (a.recordedAt ?? a.at))
}

/* keep `item` (the stored file about to be overwritten) unless the newest version is younger than VERSION_GAP; trims to MAX */
export async function recordVersion(item, now = Date.now()) {
  if (!item?.id) return false
  const rows = await listVersions(item.id)
  if (rows[0] && now - (rows[0].recordedAt ?? rows[0].at) < VERSION_GAP) return false
  const tx = (await db()).transaction(STORE, 'readwrite')
  const s = tx.objectStore(STORE)
  s.add({ fileId: item.id, at: item.updatedAt ?? item.savedAt ?? now, recordedAt: now, item })
  for (const old of rows.slice(MAX - 1)) s.delete(old.key)
  await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error) })
  return true
}
