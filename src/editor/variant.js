import { createContext, useContext } from 'react'

/* THE EDITOR'S STYLE, one `variant` (plan-2026-11-19-kolbox-whats-left C3): which look the shared editor parts render
 * under. `'kolbox'` under the kolbox style (the kolbox screens, KolboxView, or the Style row in Settings), null under
 * the default ChassisEditor (the float chrome left 2026-11-27). The theme is its own
 * choice (`data-theme-variant` on <html>); the style never writes it. */
export const VariantContext = createContext(null)
export const useVariant = () => useContext(VariantContext)
