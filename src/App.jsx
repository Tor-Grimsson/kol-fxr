import { lazy, Suspense, useMemo } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { createMediaClient } from '@kolkrabbi/kol-media-client'
import { DesignEditor, OutputView, setLibraryApi, useAccount, signOutLibrary } from './index.jsx'
import { Home, Library, Media } from './kolbox-pages.js'
import { getAppSettings } from './editor/lib/appSettings.js'
import { getLibrarySession, updateAccount } from './editor/library/libraryApi.js'

/* THE EDITOR IS THIS REPO'S SOURCE (plan 56, 2026-11-27): kol-ds-ui's design-editor 0.49.1 source, copied into `src/`
   (`index.jsx` and below), under its kolbox style. The pre-kolbox editor waits in `_tmp/2026-11-27-local-editor/` (plan 56
   W3). kolbox draws its own frame and its own routes on the hash (#/home, #/library, #/editor, #/labs, #/morph,
   #/randomiser, #/settings); this router only splits it from the output window. Signing in is kolbox's window
   (editor/app/WindowSignIn.jsx), not a page. */

/* THE LIBRARY SYNC TARGET (plan 07) — the D1 Worker in `api/`; unset, the library stays in this browser */
setLibraryApi(import.meta.env.VITE_FXR_API)

/* the CDN through the same-origin `/media/` proxy (vercel.json + vite.config.js): a cross-origin picture taints every
   filter and export path. In the Mac app (plan 75 2.1) there is no host to rewrite `/media/`, so the CDN is read
   directly: it sends `access-control-allow-origin: *` and the layers load absolute URLs with crossOrigin, so the
   canvas stays clean */
const MEDIA_BASE = window.__TAURI_INTERNALS__ ? 'https://r2.kolkrabbi.io/' : '/media/'
const mediaClient = createMediaClient({ buckets: true, proxyPath: MEDIA_BASE })

/* the old chrome paths land on kolbox's hash address (/labs → /#/labs), so bookmarks keep their screen; the old account
   pages (/signin, /join?invite=…, /account) land on Home with `?signin`, which opens the sign-in window (SettingsHost) */
const OLD_PATHS = ['/editor', '/labs', '/morph', '/randomiser', '/settings', '/dev', '/library', '/media', '/monitor', '/write', '/type', '/tune']
const ACCOUNT_PATHS = ['/signin', '/join', '/account']
/* and an address under one (/library/media, /monitor/<patch>; plan 77 1.18): it loaded at that path with the hash picking the screen */
const oldPath = (p) => OLD_PATHS.some((o) => p === o || p.startsWith(`${o}/`))
if (oldPath(location.pathname.replace(/\/+$/, '')) && !location.hash) history.replaceState(null, '', `/${location.search}#${location.pathname.replace(/\/+$/, '')}`)
if (ACCOUNT_PATHS.includes(location.pathname)) {
  const q = new URLSearchParams(location.search)
  /* /join with no invite asks for one, as the old page did: `?signin=join` opens Request an invite */
  if (location.pathname !== '/account') q.set('signin', location.pathname === '/join' && !q.has('invite') ? 'join' : '')
  history.replaceState(null, '', `/${q.toString() ? `?${q}` : ''}#/home`)
}

/* the host's pages, drawn in kolbox's frame on their hash: Home and Library (kolbox-pages), and the Dev page, the user's,
   dev server only (it was the Hub's `dev` tabs) */
const DevPage = lazy(() => import('./pages/DevPage.jsx'))
/* Monitor (plan 57): kol-monitor's rack, lazy so it is not in the first load */
const Monitor = lazy(() => import('./editor/pages/Monitor.jsx'))
/* the writer (plan 61): Folio's, lazy so its CodeMirror and Markdown are not in the first load */
const Write = lazy(() => import('./editor/pages/Write.jsx'))
/* the type lab (plan 68 2.1): lazy, so its engine is not in the first load */
const Type = lazy(() => import('./editor/pages/Type.jsx'))
/* the Tuner (plan 72 2.1): lazy, so the tuner is not in the first load */
const Tuner = lazy(() => import('./editor/pages/Tuner.jsx'))
/* the docs (plan 84 3.1): fxr.kolkrabbi.io/docs, a page of its own outside kolbox's frame, lazy with its reader */
const DocsPage = lazy(() => import('./docs/DocsPage.jsx'))
const PAGES = { '/home': Home, '/library': Library, '/media': Media, '/monitor': Monitor, '/write': Write, '/type': Type, '/tune': Tuner, ...(import.meta.env.DEV ? { '/dev': DevPage } : {}) }

/* SETTINGS ON THE ACCOUNT (plan 77 1.5): the account's `prefs.settings` is the editor's settings store
   (lib/appSettings.js setSettingsStore): signed in, the account's copy lands and wins, every change goes up; an account
   with none takes this browser's. ponytail: the account's copy wins at sign-in over a change made signed out */
const accountSettings = () => {
  let timer = 0
  const save = (s) => {
    clearTimeout(timer)
    timer = setTimeout(() => updateAccount({ prefs: { settings: s } }).catch((e) => console.warn('settings: could not reach the account:', e?.message || e)), 400)
  }
  return {
    load: async () => {
      const saved = getLibrarySession()?.user?.prefs?.settings ?? null
      if (!saved) save(getAppSettings())
      return saved
    },
    save,
  }
}

/* the account, as kolbox reads it: the session and Sign out (Sign in is kolbox's own window) */
function Editor() {
  const user = useAccount()
  /* one store per account, so a second sign-in loads that account's settings */
  const settingsStore = useMemo(() => (user ? accountSettings() : null), [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  /* one object per session: kolbox announces every new `account` to its screens */
  const account = useMemo(() => ({
    session: user ? { name: user.name, email: user.email, picture: user.avatar ?? null } : null,
    signOut: signOutLibrary,
  }), [user])
  return <DesignEditor variant="kolbox" mediaProxyBase={MEDIA_BASE} mediaClient={mediaClient} pages={PAGES} account={account} settingsStore={settingsStore} />
}

/* Legacy `?view=output` links (a second tab as a recording surface) still resolve */
function LegacyOutput({ children }) {
  const { search } = useLocation()
  return new URLSearchParams(search).get('view') === 'output' ? <Navigate to="/output" replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <LegacyOutput>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/output" element={<OutputView />} />
            <Route path="/docs/*" element={<DocsPage />} />
            <Route path="*" element={<Editor />} />
          </Routes>
        </Suspense>
      </LegacyOutput>
    </BrowserRouter>
  )
}
