import { createTuneStore } from '../../../tune/tune.js'

/* THE EDITOR'S TUNE VISIT (plan-2026-11-19 C6.2; the mode itself is src/tune/ since plan 72 1.1): the Editor's own store
   of the mode, which the canvas stage and the right rail both read. Its `owner` is the Editor's: the layer the mode is
   on, its Tune row, and the other selected layers (W8). `null` when the editor shows the document. */
export const tune = createTuneStore()
export const getTune = tune.get
export const useTune = tune.use

/* the checks read the visit (development builds only) */
if (import.meta.env.DEV) window.__kolboxTune = tune
