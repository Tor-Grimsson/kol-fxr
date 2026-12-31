/**
 * Image-filter catalog (plan.md Phase 5 wave 4a) — filters that transform a
 * photo layer's pixels on a live <canvas>, same spirit as the loops contract.
 *
 * A Filter definition:
 *   {
 *     id:       string          unique, kebab-case
 *     label:    string          inspector dropdown label
 *     animated: bool            false = never subscribes to the transport
 *     params:   ParamSchema[]   same grammar as loops / editor schemas —
 *                               values ride FLAT on the photo layer, so
 *                               bindings + timeline work for free
 *     apply(ctx, src, w, h, p, u)
 *   }
 *
 * `src` is a canvas holding the FITTED source image at w×h CSS px (the host
 * rebuilds it as a NEW canvas when the image / fit / size changes — filters
 * key their per-source caches on canvas identity). `ctx` is the destination,
 * already dpr-transformed so 1 unit = 1 CSS px; a filter may draw src and
 * distort, or read src's pixels directly. `p` is the resolved layer (params
 * flat + `id`); `u` ∈ [0,1] is transport time.
 *
 * GL engine filters (wave 4c) add `kind: 'engine'` + `engine: '<key>'`
 * instead of `apply` — the renderer routes them to EngineFilterLayer and the
 * three.js engine loads lazily via ./gl/host.js (defs here stay data-only).
 */
import glass from './glass.js'
import scanline from './scanline.js'
import dither from './dither.js'
import { RADAR_FX } from './fxRadar.js'
import { BLOCKS_FX } from './fxBlocks.js'
import { MEDIA_FX } from './fxMedia.js'
import ascii from './fxAscii.js'
import halftoneDither from './fxHalftoneDither.js'
import bitmap from './fxBitmap.js'
import growth from './fxGrowth.js'
import { EFFECTS_FX } from './fxEffects.js'
import { SLICER_FX } from './fxSlicer.js'
import { GL_FILTERS } from './gl/catalog.js'
import { PIXI_FILTERS } from './pixi/defs.js'
import { FX_GPU } from './fxGpu.js'
import { leadOf, withFamilies } from './families.js'

/* every filter there is, the styles of a family each under their own id */
const ALL = withFamilies([
  glass, scanline, dither,
  /* Radar canvas FX — labs radar/hooks/useCanvasFx.js (radar + live postfx chain) */
  ...RADAR_FX,
  /* block corruption (plan 26 § 14) — the Post-processing rack's, and any page's post stage */
  ...BLOCKS_FX,
  /* the media moves — tile · drift · spin · tilt, pinned first in the chain (plan 26 § 4) */
  ...MEDIA_FX,
  /* HALFTONE trio — labs radar Dither/ASCII (+ shared sweep rig, sweeps.js)
     and optic Bitmap (photo-luma halftone field) */
  ascii, halftoneDither, bitmap,
  /* FX's own GPU effects on FX's engine (plan 110 6.2): Dither, ASCII, Dots */
  ...FX_GPU,
  /* the growing line (plan 43 § 4.2) — one loop filling the photo; also a generator, Flow › Growth */
  growth,
  /* the image slicer (plan 37 § 6.6) — the zoom-wave grid and the two-ink riso screens */
  ...SLICER_FX,
  /* Effects canvas tier — labs pages/effects engine/canvasEffects.js over lib/imagefilters.js */
  ...EFFECTS_FX,
  /* GL engine filters — synths / distortion / lens (labs radar); lazy engines */
  ...GL_FILTERS,
  /* Pixi GPU tier (kind:'pixi') — labs pages/effects engine (35 pixi-filters).
     Data-only defs; adapter/pipeline load lazily via dynamic import. Batch
     between the canvas chain and any terminal GL engine (see filterChain.js). */
  ...PIXI_FILTERS,
])

/* what the lists offer: one row an effect, a family (./families.js) by its lead */
export const FILTERS = ALL.filter((f) => leadOf(f.id) === f.id)

/* THE ONE LOOKUP: any id a file, a link or a list holds, a merged one too. A family's def carries its effect's name
   (`label`, `family`) and the style this id is (`styleLabel`, and the Style row's value) */
export const filterById = (id) => ALL.find((f) => f.id === id) ?? null
