/* WHAT THE VIEWER HAS SET ON THE LETTER, NOT THE FILE (plan 91 12.2, 12.4): the transform origin the Transformations
 * panel and the Rotate and Scale tools turn round, the one-shot "place the origin on the canvas", and the letters whose
 * active layer's ink is hidden by its eye in the Layers panel. Shared by the right rail and the letter's canvas, kept for
 * the session. */
import { useSyncExternalStore } from 'react'

let state = { origin: { pick: [0.5, 0.5], at: null, line: null }, placing: false, hidden: [] }
const subs = new Set()
export const getView = () => state
export const setView = (patch) => { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; subs.forEach((f) => f()) }
export const useLetterView = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, getView)
export const toggleHidden = (ch) => setView((s) => ({ hidden: s.hidden.includes(ch) ? s.hidden.filter((c) => c !== ch) : [...s.hidden, ch] }))
