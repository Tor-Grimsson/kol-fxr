// CORE: what index.jsx builds the kolbox editor on, cut (plan 60 2.1) to what fxr reads: the engine's sheet, the
// output window, the three host setters and the library account. The package surface it once carried (the default
// shell's <DesignEditor />, EditorProviders, the files dialog, the mode table, the settings sections, ...) had no reader
// in fxr; the default shell retired to `_tmp/2026-11-28-old-chrome/`.
//
// CSS: index.lib.css, NOT an app sheet: it scopes its resets under .kol-design-editor.
import './index.lib.css'
/* the older shell's sheet, loaded where its screen (Editor > Compose > EditorShell) used to load it: kolbox's screens still
   lean on its unscoped rules (.kol-editor-canvas, .kol-grid-bg, .kol-pane, .kol-timeline-grab, the layer rows) (plan 60 2.1) */
import './editor/styles/kol-editor.css'

/** OutputView — the chromeless output window over the same engine (App's /output route). */
export { default as OutputView } from './editor/OutputView'

/** The host's configuration, module setters underneath: index.jsx's DesignEditor calls them from its props. */
export { setMediaProxyBase, setMediaClient } from './editor/library/mediaLibrary'
export { setSettingsStore } from './editor/lib/appSettings'

/** Where the library syncs to (plan 07) — unset, the app is localStorage only and shows no Sign in. */
export { setLibraryApi, useAccount, signOutLibrary } from './editor/library/libraryApi'
