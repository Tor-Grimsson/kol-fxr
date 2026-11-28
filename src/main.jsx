import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { hideLoaderApp } from '@kolkrabbi/kol-framework/src/loaderApp.js'

/* ONE SHEET (plans 55, 56): `kolbox.lib.css`, Tailwind + kolbox's sheet; `core.jsx` adds the engine's `index.lib.css`.
   The account pages and their KOL-theme sheet (index.css) retired with plan 56 2.2: signing in is kolbox's window. */

/* kolbox's colours are keyed to `data-theme-variant` on <html> (its sheet, `[data-theme-variant="kolbox"]`); without it
   the default theme's values draw. Stamped before the sheet lands: Settings › Theme's last pick, else kolbox */
let variant = null
try { variant = localStorage.getItem('kolbox-theme-variant') } catch { /* storage blocked */ }
document.documentElement.dataset.themeVariant = variant || 'kolbox'

import('./kolbox.lib.css').then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  /* the app loader (kol-framework's loaderApp) leaves once React has painted */
  hideLoaderApp()
})
