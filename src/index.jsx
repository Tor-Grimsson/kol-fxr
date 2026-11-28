// The editor's entry: the core (./core.jsx) plus every layer pack, mounted as the kolbox screens. fxr's App reads it.
// The older chromes it once also exported (LabsView, MobileView, core's default shell) retired with plan 60 2.1 to
// `_tmp/2026-11-28-old-chrome/`; fxr mounts only kolbox.
import './packs'
import { lazy, Suspense, useEffect } from 'react'
import { useTheme } from '@kolkrabbi/kol-framework'
import { setMediaClient, setMediaProxyBase, setSettingsStore } from './core'
import { setKolboxHost } from './editor/host'
/* the older Labs chrome's sheet, loaded where LabsView used to load it: its :root rail widths still reach every screen (plan 60 2.1) */
import './editor/styles/kol-labs.css'

export * from './core'

/**
 * <DesignEditor /> — the kolbox screens (Editor, Labs and Morph on their mode track, editor/pages/). The default shell
 *   it once mounted without `variant="kolbox"` retired with plan 60 2.1; `variant` is no longer read.
 * @param {Object<string, Function>} [props.pages] kolbox only: the host's own screens on the hash (`{ '/home': Home,
 *   '/library': Library }`; a key also takes its subpaths), drawn in the kolbox screens' frame. The engine owns none of
 *   them; with '/home' given, the bare address opens it, as apps/kolbox does.
 * @param {{ session: ({ name?: string, email?: string, picture?: string }|null), signIn: Function, signOut: Function }} [props.account]
 *   kolbox only (plan-2026-11-20 W4.1): the host's account. The Sign in window and the account menus call these and
 *   nothing else; with none, the menus read "Not signed in" and Sign in… says no account is connected.
 * @param {object} [props.mediaClient] kolbox: the host's media client (kol-media-client's shape: `buckets()`,
 *   `listMedia(prefix, { bucket })`, `mediaUrl(key, bucket)`), read by the Media space and the media window; with none
 *   they read the editor's sample library and say so in one line (W4.2).
 */
export function DesignEditor(props = {}) {
  return <KolboxEditor {...props} />
}
export default DesignEditor

/* the kolbox screens load only under the kolbox style */
const KolboxView = lazy(() => import('./editor/KolboxView.jsx'))
function KolboxEditor({ mediaProxyBase, mediaClient, settingsStore, pages, account }) {
  /* core's three module setters and theme re-stamp, as DesignEditor calls them */
  if (mediaProxyBase != null) setMediaProxyBase(mediaProxyBase)
  if (mediaClient) setMediaClient(mediaClient)
  useEffect(() => {
    if (!settingsStore) return
    setSettingsStore(settingsStore)
    return () => setSettingsStore(null)
  }, [settingsStore])
  useTheme()
  /* the kolbox screens name their own settings rows as they load; here every name is this editor's one row */
  setKolboxHost({ client: mediaClient ?? null, store: () => settingsStore ?? null, account: account ?? null })
  return <Suspense fallback={null}><KolboxView pages={pages} /></Suspense>
}

