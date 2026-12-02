/**
 * Which chrome is on screen, and the one full-page hop the morph presets make. What this file held besides (the mode
 * chooser's MODES, the remembered `kol-editor:mode` and its goMode / goEditor / goLabs / goRandomiser / goChooser, the
 * VIEW_PATHS route map and the router bridge) was read by nothing since kolbox routes on the hash; it left with plan 77
 * W1 for _local/retired/080-w1-dead-code/src/editor/mode.js.
 */

/* a full page load at `path` (App.jsx turns an old path like /morph into its hash address) */
export const navigateTo = (path) => { window.location.assign(path) }

/* WHICH CHROME IS ON SCREEN, as a mode id — 'editor' | 'labs' | 'randomiser'
 * (2026-08-15, for the view-aware keymap).
 *
 * Reads the PATHNAME, which is the single source App.jsx routes on. Read
 * fresh rather than held in context: every caller runs inside a chrome that
 * (re)mounts on its own route, so a value read at call time is current.
 *
 * The shell-tier paths ('/', '/settings', '/library') and '/output' return
 * null — no chrome, so no chrome keymap. */
const PATH_TO_MODE = {
  '/editor': 'editor',
  '/labs': 'labs',
  '/morph': 'labs', /* the labs chrome, Morph rail open (plan 10) */
  '/randomiser': 'randomiser',
}

/* THE MOUNTED CHROME SAYS WHICH IT IS (2026-10-06): a host that serves one chrome at `/`
   (`apps/labs`, `apps/randomiser`) has no view in its path, so the shortcuts sheet dropped every
   labs-only row there. Each chrome registers itself on mount; the path still wins when it speaks. */
let mountedView = null
export const setMountedView = (view) => { mountedView = view }

export const currentView = () => {
  if (typeof window === 'undefined') return null
  /* the LAST segment, so a host that mounts the chromes under a base path (the apps tier serves
     the editor at /apps/editor/labs) still reads its view — the full pathname matched nothing
     there, and the labs keymap silently fell back to none (2026-09-29) */
  const last = window.location.pathname.replace(/\/+$/, '').split('/').pop()
  /* the mounted chrome first: a host serving one chrome at `/` has a path that reads as home */
  return mountedView ?? PATH_TO_MODE[`/${last}`] ?? null
}
