import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { opensOnLanding, tidyOldAddress } from './landing/boot.js'
import { hideLoaderApp } from '@kolkrabbi/kol-framework/src/loaderApp.js'
import { installPointerFocus } from '@kolkrabbi/kol-framework'
import { pressAway } from './editor/lib/pressAway.js'
import { applyStyle, readStyle } from '@kolkrabbi/kol-shell/src/style.js'

/* ONE SHEET (plans 55, 56): `kolbox.lib.css`, Tailwind + kolbox's sheet; `core.jsx` adds the engine's `index.lib.css`.
   The account pages and their KOL-theme sheet (index.css) retired with plan 56 2.2: signing in is kolbox's window. */

/* the skin is `data-theme-variant` on <html> (kolbox's sheet, `[data-theme-variant="kolbox"]`), stamped before the sheet
   lands: the saved Style (`kol-style`, the settings window's row, kol-shell) or fxr's default, Kolbox. App's `useStyle`
   keeps it after (ticket SettingsWindowFromKol; until 2026-12-09 this was always kolbox) */
applyStyle(readStyle('kolbox'))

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
