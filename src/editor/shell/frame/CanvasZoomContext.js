import { createContext } from 'react'

/* CanvasZoomContext: the canvas viewport's live zoom factor, fxr's own (plan 64 3.1, 2026-11-28). Was kol-component
   0.381.0's `hooks/canvasZoom.js`; the one copy here. The viewport (`../CanvasView.jsx`) provides it, and every piece of
   editing chrome on the canvas divides its screen-constant sizes by it (the selection, the crop, the path nodes, the
   shape builder, the handles). Defaults to 1, so a reader outside a viewport turns every `/ zoom` into a no-op. */
export const CanvasZoomContext = createContext(1)
