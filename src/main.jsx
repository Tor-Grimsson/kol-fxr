import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { opensOnLanding, tidyOldAddress } from './landing/boot.js'
import { hideLoaderApp } from '@kolkrabbi/kol-framework/src/loaderApp.js'
import { installPointerFocus } from '@kolkrabbi/kol-framework'
import { pressAway } from './editor/lib/pressAway.js'

/* ONE SHEET (plans 55, 56): `kolbox.lib.css`, Tailwind + kolbox's sheet; `core.jsx` adds the engine's `index.lib.css`.
   The account pages and their KOL-theme sheet (index.css) retired with plan 56 2.2: signing in is kolbox's window. */

/* kolbox's colours are keyed to `data-theme-variant` on <html> (its sheet, `[data-theme-variant="kolbox"]`); without it
   the default theme's values draw. Stamped before the sheet lands, always kolbox: fxr's roles are kolbox's only, and the
   Settings row that picked another left with plan 77 1.19 (a pick it left in storage is not read) */
document.documentElement.dataset.themeVariant = 'kolbox'

/* a press away from a field lets go of it, on every screen (plan 90 3.7) */
pressAway()

/* no ring on a control the pointer pressed; Tab rings (plan 95 1.4; KOL's since kol-framework 0.76.0) */
installPointerFocus()

/* THE DOOR (plan 86 1.0): signed out on the website, the landing and no app; else the app. Each is loaded only when it
   is drawn, so the landing does not carry the editor and the demo's sandbox is in place before the app's code runs */
tidyOldAddress()
import('./kolbox.lib.css').then(async () => {
  const root = createRoot(document.getElementById('root'))
  if (opensOnLanding()) {
    const { default: Landing } = await import('./landing/Landing.jsx')
    root.render(<StrictMode><Landing /></StrictMode>)
  } else {
    const { default: App } = await import('./App.jsx')
    root.render(<StrictMode><App /></StrictMode>)
  }
  /* the app loader (kol-framework's loaderApp) leaves once React has painted */
  hideLoaderApp()
})
