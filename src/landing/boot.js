/* THE DOOR (plan 86 1.0, 1.0b): what a load of fxr draws before the app. Signed out on the website, the landing
   (Landing.jsx) and no app; signed in, the app. A build with no account server named (VITE_FXR_API unset: a local dev
   server) has no one to be signed out, and the Mac app is the app itself, so both open the app as before. /docs and the
   Output window are pages of their own and never wait at the door. */

/* the old addresses, carried here from App.jsx so the landing reads them too: the old chrome paths land on kolbox's hash
   address (/labs → /#/labs), so bookmarks keep their screen; the old account pages (/signin, /join?invite=…, /account)
   land on Home with `?signin`, which opens the sign-in window (SettingsHost, or the landing's own) */
const OLD_PATHS = ['/editor', '/labs', '/morph', '/randomiser', '/settings', '/dev', '/library', '/media', '/monitor', '/write', '/type', '/tune', '/fx', '/morfx']
const ACCOUNT_PATHS = ['/signin', '/join', '/account']
/* and an address under one (/library/media, /monitor/<patch>; plan 77 1.18): it loaded at that path with the hash picking the screen */
const oldPath = (p) => OLD_PATHS.some((o) => p === o || p.startsWith(`${o}/`))
export function tidyOldAddress() {
  if (oldPath(location.pathname.replace(/\/+$/, '')) && !location.hash) history.replaceState(null, '', `/${location.search}#${location.pathname.replace(/\/+$/, '')}`)
  if (ACCOUNT_PATHS.includes(location.pathname)) {
    const q = new URLSearchParams(location.search)
    /* /join with no invite asks for one, as the old page did: `?signin=join` opens Request an invite */
    if (location.pathname !== '/account') q.set('signin', location.pathname === '/join' && !q.has('invite') ? 'join' : '')
    history.replaceState(null, '', `/${q.toString() ? `?${q}` : ''}#/home`)
  }
}

const API = (import.meta.env.VITE_FXR_API ?? '').trim().replace(/\/+$/, '')
/* signed in: the stored session libraryApi.js keeps (`kol.fxr.library-session`), read by its own rule (restoreSession):
   a token for this server, not run out, with its user. Read here so the landing does not load the library to know */
export function signedIn() {
  try {
    const s = JSON.parse(localStorage.getItem('kol.fxr.library-session') || 'null')
    return !!(s?.token && s.base === API && s.expiresAt > Date.now() && s.user)
  } catch { return false }
}

/* signed out on the website: the docs stand there with no app behind them */
export const signedOut = () => !import.meta.env.DEV && !!API && !window.__TAURI_INTERNALS__ && !signedIn()

const ownPage = () => /^\/(docs|output)(\/|$)/.test(location.pathname) || new URLSearchParams(location.search).get('view') === 'output'
/* THE LANDING STANDS AT /home everywhere, for the menus' Landing (review 2026-12-29 P31), and signed out on the website at
   the plain address too. ON THE DEV SERVER the plain address opens the app, signed in or not (his 2026-12-03: "on dev you
   can skip home, or put it on /home since I wont really need it") */
const AT = '/home'
export const landingPath = () => (signedOut() ? '/' : AT)
export const opensOnLanding = () => location.pathname.replace(/\/+$/, '') === AT || (signedOut() && !ownPage())
export const openLanding = () => window.location.assign(AT)

/* THE DEMO'S SANDBOX (plan 86 1.0b, his 2026-12-03: "a sandboxed version"): the whole app on storage that lives in this
   page only. Before the app's code is loaded, the browser's localStorage and sessionStorage are swapped for two kept in
   memory, and its two IndexedDB databases (versions, clips) for demo copies emptied each time the demo starts; so the
   library starts empty, Home seeds its 14 examples (home/samples.js), nothing reaches the browser's own library, no
   session is read, so nothing syncs, and a reload drops it all. The Output window, a second page, still reads the
   snapshot from the browser's storage, so that one key passes through. */
const PASS = new Set(['kol:output-snapshot'])
function memoryStorage(real, seed) {
  const m = new Map(Object.entries(seed))
  return {
    get length() { return m.size },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (PASS.has(k) ? real.getItem(k) : m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => (PASS.has(k) ? real.setItem(k, v) : void m.set(String(k), String(v))),
    removeItem: (k) => (PASS.has(k) ? real.removeItem(k) : void m.delete(String(k))),
    clear: () => m.clear(),
  }
}
let demo = false
export const inDemo = () => demo
export function startDemo() {
  if (demo) return
  demo = true
  const real = window.localStorage
  /* the theme the page was drawn in, so the demo opens on Home's examples (plan 79 0.1) */
  const seed = real.getItem('kol-theme') ? { 'kol-theme': real.getItem('kol-theme') } : {}
  Object.defineProperty(window, 'localStorage', { configurable: true, value: memoryStorage(real, seed) })
  Object.defineProperty(window, 'sessionStorage', { configurable: true, value: memoryStorage(window.sessionStorage, {}) })
  const open = indexedDB.open.bind(indexedDB)
  for (const name of ['kol.fxr.versions', 'kol-editor-clips']) indexedDB.deleteDatabase(`fxr-demo.${name}`)
  indexedDB.open = (name, version) => open(`fxr-demo.${name}`, version)
  /* the app's own Sign in (Home's account row, the menus) leaves the demo for the landing's, as the bar's does: signing
     in inside the sandbox would carry its files to the account */
  window.addEventListener('kolbox:sign-in', (e) => { e.stopImmediatePropagation(); leaveToSignIn() }, true)
}
/* the bar's Sign in: back to the landing with its Sign in window open; the demo's work stays behind */
export const leaveToSignIn = () => window.location.assign('/?signin')
