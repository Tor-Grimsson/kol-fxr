import { lazy, Suspense, useEffect, useMemo } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { createMediaClient } from '@kolkrabbi/kol-media-client'
import { useStyle } from '@kolkrabbi/kol-shell/src/style.js'
import { useSession } from '@kolkrabbi/kol-shell'
import { toast } from '@kolkrabbi/kol-component'
import { DesignEditor, OutputView, setLibraryApi, useAccount } from './index.jsx'
import { Home, Library, Media } from './kolbox-pages.js'
import { getAppSettings } from './editor/lib/appSettings.js'
import { getLibrarySession, subscribeLibrarySession, updateAccount } from './editor/library/libraryApi.js'
import { connection } from './editor/library/connection.js'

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

/* the old chrome and account paths are tidied before this loads (landing/boot.js tidyOldAddress, main.jsx), so the
   landing reads them too (plan 86 1.0) */

/* the construction marks' proof page, on the dev server only, at #/dev/construction (review 2026-12-29 P40: the Dev page's
   other views are in _local/retired/142-dev-views/) */
const DevConstruction = lazy(() => import('./pages/DevConstruction.jsx'))
/* the pieces from kol-lofi-ani in one list, on the dev server only, at #/dev/new */
const DevNew = lazy(() => import('./pages/DevNew.jsx'))
/* the parts whose look would change, fxr's beside KOL's, on the dev server only, at #/dev/swaps (plan 123 2.3) */
const DevSwaps = lazy(() => import('./pages/DevSwaps.jsx'))
/* the writer (plan 61): Folio's, lazy so its CodeMirror and Markdown are not in the first load */
const Write = lazy(() => import('./editor/pages/Write.jsx'))
/* the type lab (plan 68 2.1): lazy, so its engine is not in the first load */
const Type = lazy(() => import('./editor/pages/Type.jsx'))
/* the Tuner (plan 72 2.1): lazy, so the tuner is not in the first load */
const Tuner = lazy(() => import('./editor/pages/TuneOpen.jsx'))
const Fx = lazy(() => import('./editor/pages/Fx.jsx'))
/* Morfx (plan 118): type under a field, a screen of its own */
const Morfx = lazy(() => import('./editor/pages/Morfx.jsx'))
/* Decks (plan 89 1.2): lazy, so the deck and its exports are not in the first load */
const Deck = lazy(() => import('./editor/pages/Deck.jsx'))
/* the docs (plan 84 3.1): fxr.kolkrabbi.io/docs, at addresses of their own so they open signed out, outside the Chassis (docs/DocsPage.jsx), lazy with their reader */
const DocsPage = lazy(() => import('./docs/DocsPage.jsx'))
const PAGES = { '/home': Home, '/library': Library, '/media': Media, '/write': Write, '/type': Type, '/tune': Tuner, '/fx': Fx, '/morfx': Morfx, '/deck': Deck, ...(import.meta.env.DEV ? { '/dev/new': DevNew, '/dev/swaps': DevSwaps, '/dev': DevConstruction } : {}) }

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
  /* THE ACCOUNT THROUGH THE ONE CONNECTION (ticket SignInProtocol-fxr): useSession reads it, and reads it again whenever
     the library session changes (a restore, a profile edit, a lapse); until its first answer the stored session stands in,
     so a reload never flashes signed out. Sign out waits for the server; a failure is said and the session stays */
  const s = useSession(connection)
  const { refresh } = s
  useEffect(() => subscribeLibrarySession(() => { refresh().catch(() => {}) }), [refresh])
  useEffect(() => { if (s.error) toast({ message: s.error }) }, [s.error])
  const live = s.session ? (s.session.signedIn ? s.session : null) : user && { name: user.name, email: user.email, picture: user.avatar ?? undefined }
  /* one object per session: kolbox announces every new `account` to its screens */
  const account = useMemo(() => ({
    session: live ? { name: live.name, email: live.email, picture: live.picture ?? null } : null,
    signOut: s.signOut,
  }), [live?.name, live?.email, live?.picture, s.signOut]) // eslint-disable-line react-hooks/exhaustive-deps
  return <DesignEditor mediaProxyBase={MEDIA_BASE} mediaClient={mediaClient} pages={PAGES} account={account} settingsStore={settingsStore} />
}

/* Legacy `?view=output` links (a second tab as a recording surface) still resolve */
function LegacyOutput({ children }) {
  const { search } = useLocation()
  return new URLSearchParams(search).get('view') === 'output' ? <Navigate to="/output" replace /> : children
}

export default function App() {
  /* THE SKIN (ticket SettingsWindowFromKol): kol-shell's root reader; fxr's default is Kolbox, the settings window's Style
     row changes it, saved as `kol-style` */
  useStyle('kolbox')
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
