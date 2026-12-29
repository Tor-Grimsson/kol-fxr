/* WHERE A FILE OPENS (plan 77 1.2): the one door from a file to the screen that made it, for Home, the search modal and
   anything else that opens a stored file. A document, a type project, a tuned form and a deck carry their id in the
   address; every other kind carries `?open=<id>` to its screen, which loads it on mount (library/UrlIntents.jsx).
   `hash`: the screen, when it is not the kind's own (a new motion file opens in Labs, plan 61 W3). */
const BY_ID = { write: '#/write/', type: '#/type/', tune: '#/tune/', fx: '#/fx/', deck: '#/deck/' }
/* a randomiser or morph file opens in Labs (plan 115 2.3: one kind; UrlIntents loads the morph in any chrome) */
const BY_OPEN = { labs: '#/labs', randomiser: '#/labs', morph: '#/labs' }

/* a patch opens in Monitor, an app of its own (review 2026-12-29 P6): opening one here says so (files/PatchHost.jsx), and
   its old addresses land on Home's Recents, Monitor's files only */
export const MONITOR_URL = 'https://monitor.kolkrabbi.io/'
export const PATCH_EVENT = 'fxr:patch'
export const PATCHES = '/home?place=patches'

/* the address a file opens at, from the current one: `{ hash, open }` (open: the `?open=` id, or null) */
export function fileAddress(id, mode, hash) {
  if (mode === 'monitor') return { hash: `#${PATCHES}`, open: null }
  if (BY_ID[mode]) return { hash: `${BY_ID[mode]}${encodeURIComponent(id)}`, open: null }
  return { hash: hash ?? BY_OPEN[mode] ?? '#/editor', open: id }
}

/* the file an address names, read back (the tabs, plan 77 10.1): `?open=<id>` on any screen, or the id in a
   write, type or tune address; `byId` when the address itself carries it. Null when the address names no file. */
export function fileOfAddress(path, open) {
  for (const h of Object.values(BY_ID)) {
    const base = h.slice(1)
    if (path.startsWith(base) && path.length > base.length) return { id: decodeURIComponent(path.slice(base.length).split('/')[0]), path, byId: true }
  }
  return open ? { id: open, path, byId: false } : null
}

export function openFile(id, mode, hash) {
  if (mode === 'monitor') { window.dispatchEvent(new CustomEvent(PATCH_EVENT, { detail: id })); return }
  const url = new URL(window.location.href)
  const to = fileAddress(id, mode, hash)
  if (to.open) url.searchParams.set('open', to.open)
  url.hash = to.hash
  /* a new entry carrying the intent, so the opener's own entry stays clean for back (App routes on hashchange) */
  window.history.pushState(null, '', url.pathname + url.search + url.hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/* the library writes its storage after React commits the new file, and the editor reads storage on mount: a file is
   opened once it is there (up to a second), or the editor finds no file */
export const whenStored = (id) => new Promise((resolve) => {
  const t0 = Date.now()
  const look = () => {
    let hit = false
    try { hit = (JSON.parse(localStorage.getItem('kol.editor.library.v3') || '{}').preset ?? []).some((x) => x.id === id) } catch { /* unreadable: give up waiting */ }
    if (hit || Date.now() - t0 > 1000) resolve(); else requestAnimationFrame(look)
  }
  look()
})
