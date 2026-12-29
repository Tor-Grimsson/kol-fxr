/* THE WRITER'S ROUTES ON FXR'S HASH (plan 61 1.1). Folio routed the writer with react-router on its own paths (`/new`,
   `/edit/<collection>/<id>`); fxr's screens route by the hash. The writer keeps its own words (useLocation, useNavigate,
   useParams, Link) and this file turns them into fxr's addresses:
     /new            ⇄  #/write           (a new document; with its ?d= id, #/write/new?d=…)
     /edit/write/<id> ⇄  #/write/<id>      (a document of fxr's library)
     /library on mobile  →  #/home/library   (Files on its Library tab, as the Library's own address opens it there)
     anything else (the library, a reader page)  →  #/home
   Every visit is a new location key, as the router's, so each trip to #/write is a new document. */
import { useSyncExternalStore } from 'react'
import { phoneNow } from '../editor/nav/spaces.js'

const toHash = (to) => {
  const [path, search] = String(to).split('?')
  const q = search ? `?${search}` : ''
  if (path === '/new') return search ? `/write/new${q}` : '/write'
  if (path === '/library' && phoneNow()) return '/home/library'
  const m = /^\/edit\/write\/(.+)$/.exec(path)
  return m ? `/write/${m[1]}${q}` : '/home'
}
export const hrefOf = (to) => `#${toHash(to)}`

const fromHash = (hash) => {
  const [path, search] = hash.replace(/^#/, '').split('?')
  const q = search ? `?${search}` : ''
  if (path === '/write' || path === '/write/new') return { pathname: '/new', search: q }
  return { pathname: `/edit/write/${path.replace(/^\/write\//, '')}`, search: q }
}

let key = 'default'
let snap = null
const listeners = new Set()
const onHash = () => { key = Math.random().toString(36).slice(2, 10); snap = null; listeners.forEach((l) => l()) }
if (typeof window !== 'undefined') { window.addEventListener('hashchange', onHash); window.addEventListener('popstate', onHash) }
const read = () => (snap ??= { ...fromHash(window.location.hash), hash: window.location.hash, key })
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export const useLocation = () => useSyncExternalStore(subscribe, read)

export function useParams() {
  const m = /^\/edit\/([^/]+)\/(.+)$/.exec(useLocation().pathname)
  return m ? { collection: m[1], '*': m[2] } : {}
}

export function navigate(to, { replace = false } = {}) {
  const hash = hrefOf(to)
  if (hash === '#/home') { window.location.hash = hash; return }
  window.history[replace ? 'replaceState' : 'pushState'](window.history.state, '', `${window.location.pathname}${window.location.search}${hash}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
export const useNavigate = () => navigate

export const Link = ({ to, ...rest }) => <a href={hrefOf(to)} {...rest} />
