/* A LAYER WAITING FOR A FILE (plan 110 6.3): FX's Place writes the layer to add and opens the Editor file; the Editor,
   once that file is in, takes it, once (library/UrlIntents.jsx). Kept for this window only. */
export const PLACE_KEY = 'fxr.place'

export function askPlace(id, layer) { sessionStorage.setItem(PLACE_KEY, JSON.stringify({ id, layer })) }

/* what to add to file `id` as `[type, extras]`, or null; taken once */
export function takePlace(id) {
  let p = null
  try { p = JSON.parse(sessionStorage.getItem(PLACE_KEY) || 'null') } catch { /* unreadable: nothing to place */ }
  if (!p || p.id !== id) return null
  sessionStorage.removeItem(PLACE_KEY)
  return p.layer
}
