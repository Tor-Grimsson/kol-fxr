import { useEffect, useRef, useSyncExternalStore } from 'react'
import { fileOfAddress } from '../files/openFile.js'

/* THE OPEN FILES (plan 77 10.1, his: "we need tabs in the app"), Figma's model: Home, then one tab per open file in the
   order they were opened, and the tabs closed, newest first. Kept for this window across a reload (sessionStorage is
   the window's own; in the Mac app the window's too).
     tabs    [{ id, path }]: the file's id and the address it opens at (`/editor`, `/labs`, `/write/<id>` …)
     active  'home' or a tab's id
     home    the address the Home tab stands on: Home, the Library, Media, or a screen reached with no file
     closed  [{ id, path, at }]: what ⇧⌘T brings back, `at` the place it held
     views   { <id>: { pan, selection, … } }: what a file's screen showed, put back when its tab comes back
     screen  the key the screen is mounted under: the lit tab when it changed by a move, kept when a screen names the file
             it made itself (adoptAddress), so the screen is not mounted again over its own file
   The address is the truth: KolboxView hands every address it routes to `syncAddress`, which adds or lights the tab it
   names, so a file opened from Home, the search modal, a link or a reload all land the same way. A tab is lit by its
   address; a press on a tab goes to that address. An address that names no file (Home, the Library, Media, a screen
   reached from the left strip with no file) is the Home tab's. */
export const HOME = 'home'
const KEY = 'fxr.tabs'
const CLOSED_MAX = 20
const EMPTY = { tabs: [], active: HOME, home: '/home', closed: [], views: {}, screen: HOME }

/* ---- the pure moves: (state, …) → state, read by tabs.check.mjs ---- */

/* the address shown now: `path` the hash without '#', `open` the `?open=` id or null */
export function syncTo(s, path, open) {
  const next = moveTo(s, path, open)
  return next === s || next.active === s.active ? next : { ...next, screen: next.active }
}
function moveTo(s, path, open) {
  if (path === '/settings') return s /* Settings opens over the screen it was opened on */
  const file = fileOfAddress(path, open)
  if (file) {
    const i = s.tabs.findIndex((t) => t.id === file.id)
    const tab = { id: file.id, path: file.path }
    const tabs = i < 0 ? [...s.tabs, tab] : s.tabs.map((t, j) => (j === i ? tab : t))
    return { ...s, tabs, active: file.id }
  }
  /* the open file's screen once it has taken `?open=` off the address: still that file's tab */
  const lit = s.tabs.find((t) => t.id === s.active)
  if (lit && lit.path === path) return s
  /* any other address, a screen with no file among them, is the Home tab's */
  return s.active === HOME && s.home === path ? s : { ...s, active: HOME, home: path || '/home' }
}

/* closing a tab: the one to its right is lit, or its left at the end, or Home */
export function closeTab(s, id) {
  const i = s.tabs.findIndex((t) => t.id === id)
  if (i < 0) return s
  const tabs = s.tabs.filter((t) => t.id !== id)
  const closed = [{ ...s.tabs[i], at: i }, ...s.closed.filter((t) => t.id !== id)].slice(0, CLOSED_MAX)
  /* a closed tab keeps its view (and its unsaved state, keepDoc) for ⇧⌘T, while it is among the closed */
  const keep = new Set([...tabs, ...closed].map((t) => t.id))
  const views = Object.fromEntries(Object.entries(s.views).filter(([k]) => keep.has(k)))
  const active = s.active !== id ? s.active : (tabs[i] ?? tabs[i - 1])?.id ?? HOME
  return { ...s, tabs, closed, views, active }
}

/* ⇧⌘T, or a row of Recently closed: the tab back in the place it held, lit */
export function reopenTab(s, id = s.closed[0]?.id) {
  const c = s.closed.find((t) => t.id === id)
  if (!c) return s
  const { at, ...tab } = c
  const rest = s.tabs.filter((t) => t.id !== id)
  const tabs = [...rest.slice(0, at), tab, ...rest.slice(at)]
  return { ...s, tabs, closed: s.closed.filter((t) => t.id !== id), active: id }
}

/* ⌃Tab and ⌃⇧Tab: the next or previous tab, Home among them, round the ends */
export function stepTab(s, dir) {
  const keys = [HOME, ...s.tabs.map((t) => t.id)]
  const i = keys.indexOf(s.active)
  return keys[(i + dir + keys.length) % keys.length]
}

/* the address a tab goes to: `{ hash, open }` */
export function addressOf(s, key) {
  if (key === HOME) return { hash: `#${s.home}`, open: null }
  const t = s.tabs.find((x) => x.id === key)
  if (!t) return null
  return { hash: `#${t.path}`, open: fileOfAddress(t.path, null) ? null : t.id }
}

/* ---- the store ---- */

/* a patch's tab goes, its file stays: Monitor is an app of its own (review 2026-12-29 P6) */
const gone = (t) => t.path?.startsWith('/monitor/')
const read = () => {
  try {
    const s = { ...EMPTY, ...JSON.parse(sessionStorage.getItem(KEY)) }
    return { ...s, tabs: s.tabs.filter((t) => !gone(t)), closed: s.closed.filter((t) => !gone(t)), active: s.tabs.some((t) => gone(t) && t.id === s.active) ? HOME : s.active }
  } catch { return { ...EMPTY } }
}
let state = typeof window === 'undefined' ? { ...EMPTY } : read()
const subs = new Set()
let saveTimer = 0
const save = () => {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { try { sessionStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage blocked */ } }, 100)
}
const set = (next) => {
  if (next === state) return
  state = next
  save()
  subs.forEach((f) => f())
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useTabs = () => useSyncExternalStore(subscribe, () => state)
export const tabsNow = () => state

export const syncAddress = (path, open) => set(syncTo(state, path, open))
/* a screen that wrote its own file's address in place (Type and the Tuner name a new file with replaceState): the tab
   is added or lit, the screen stays mounted */
export function adoptAddress() {
  const next = syncTo(state, window.location.hash.replace(/^#/, ''), new URLSearchParams(window.location.search).get('open'))
  set(next === state ? state : { ...next, screen: state.screen })
}

/* before the screen leaves: anything that must finish first (the Editor's pending save) answers `fxr:tab-leave` by
   pushing a promise into `detail.wait`; the move waits for them, at most LEAVE_MS */
const LEAVE_MS = 2000
async function leave() {
  const wait = []
  window.dispatchEvent(new CustomEvent('fxr:tab-leave', { detail: { wait } }))
  if (wait.length) await Promise.race([Promise.allSettled(wait), new Promise((r) => setTimeout(r, LEAVE_MS))])
}

/* go to a tab's address, as files/openFile.js goes to a file's (a new history entry, then the hashchange App routes on) */
function go(to) {
  if (!to) return
  const url = new URL(window.location.href)
  if (to.open) url.searchParams.set('open', to.open)
  else url.searchParams.delete('open')
  url.hash = to.hash
  if (url.href === window.location.href) return
  window.history.pushState(null, '', url.pathname + url.search + url.hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export async function activateTab(key) {
  if (key === state.active) return
  await leave()
  go(addressOf(state, key))
}
export async function closeTabId(id = state.active) {
  if (id === HOME) return
  const wasActive = id === state.active
  if (wasActive) await leave()
  const next = closeTab(state, id)
  set(next)
  if (wasActive) go(addressOf(next, next.active))
}
export async function reopenClosed(id) {
  if (!state.closed.length) return
  await leave()
  const next = reopenTab(state, id)
  set(next)
  go(addressOf(next, next.active))
}
export const stepTabs = (dir) => activateTab(stepTab(state, dir))

/* the strip's +: Home's Create menu, opened on Home (Home takes the ask on mount, or at once when it is up) */
let createAsked = false
export const takeCreate = () => { const a = createAsked; createAsked = false; return a }
export async function askCreate() {
  createAsked = true
  if (state.active !== HOME || state.home !== '/home') { await leave(); go({ hash: '#/home', open: null }) }
  window.dispatchEvent(new CustomEvent('fxr:create'))
}

/* the lit file's view, kept as it changes and read when its screen mounts again (null on the Home tab) */
export const viewOf = () => (state.active === HOME ? null : state.views[state.active] ?? null)
export function keepView(part) {
  if (state.active === HOME) return
  const id = state.active
  state = { ...state, views: { ...state.views, [id]: { ...state.views[id], ...part } } }
  save()
}

/* A SCREEN'S PENDING SAVE, written before its tab goes (Autosave's, Type's and the Tuner's): while `pending`, a move
   between tabs waits for `write()` */
export function useSaveOnLeave(pending, write) {
  const w = useRef(write)
  w.current = write
  useEffect(() => {
    if (!pending) return undefined
    const on = (e) => e.detail.wait.push(w.current())
    window.addEventListener('fxr:tab-leave', on)
    return () => window.removeEventListener('fxr:tab-leave', on)
  }, [pending])
}

export const keptView = (name) => viewOf()?.[name] ?? null

/* a scroll box's place in the lit file, kept as it scrolls and put back when the file's screen mounts again; the box's
   content may come a few frames after the mount, so the place is tried for up to half a second */
export function useKeptScroll(ref, name) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const want = keptView(name)
    let raf = 0, n = 0
    const put = () => {
      el.scrollTop = want.top; el.scrollLeft = want.left
      if ((Math.abs(el.scrollTop - want.top) > 1 || Math.abs(el.scrollLeft - want.left) > 1) && n++ < 30) raf = requestAnimationFrame(put)
    }
    if (want) put()
    const on = () => keepView({ [name]: { top: el.scrollTop, left: el.scrollLeft } })
    el.addEventListener('scroll', on, { passive: true })
    return () => { cancelAnimationFrame(raf); el.removeEventListener('scroll', on) }
  }, [ref, name])
}

/* A FILE'S UNSAVED STATE (plan 77 10.1, the coordinator's gap 1): what a compose screen (Editor, Labs, Morph, the
   Randomiser) held when it left its tab, put back in place of the stored file when the tab comes back, so a move
   between tabs loses nothing that was not saved. One storage key per file, so a large one that does not fit fails
   alone; kept while the window is (a closed tab's comes back with ⇧⌘T). */
const DOC = (id) => `${KEY}.doc.${id}`
const docs = new Map()
export function keepDoc(id, doc) {
  docs.set(id, doc)
  try { sessionStorage.setItem(DOC(id), JSON.stringify(doc)) } catch { /* too large or blocked: kept for this page only */ }
}
export function keptDoc(id) {
  if (docs.has(id)) return docs.get(id)
  try { return JSON.parse(sessionStorage.getItem(DOC(id))) } catch { return null }
}

/* on a reload the Editor's address has lost `?open=` (it is taken off once read): the lit tab's file goes back on it
   before the screen mounts, so the screen opens that file and not the draft */
export function restoreOnBoot(path) {
  const t = state.tabs.find((x) => x.id === state.active)
  if (!t || t.path !== path || fileOfAddress(path, null)) return
  const url = new URL(window.location.href)
  if (url.searchParams.get('open')) return
  url.searchParams.set('open', t.id)
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}
