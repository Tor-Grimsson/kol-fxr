/* THE TUNER'S ENGINE, fxr's own (plan 73 2.1, 2026-11-29): System (a mark built from a few measures) and the Tuner (a form
   rebuilt from circles and lines on one ladder), ported from the reorganized Line Swell canvas in place of
   @kolkrabbi/kol-tuner. Settings in, SVG paths, labels and numbers out; no React, no colour. The Tuner reads an SVG or
   traces an image on a canvas, so those need a browser; System and the built-in crescent run anywhere. */
export { harmonies, HARMONY, divisions, systemGrow } from './harmonies.js'
export { grid, gridScore, keylines, GRIDS } from './guides.js'
export { system, systemDrag, systemSeeds, systemMeasures } from './system.js'
export { tuner, tunerVectors, tunerPresets, tunerDefaults } from './tuner.js'
export { systemSpec, systemSeedsSpec, tunerSpec, tunerAdvancedSpec, systemHelp } from './specs.js'
