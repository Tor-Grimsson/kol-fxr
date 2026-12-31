// Shader loops: the eight of the user's pictures. A piece is a category (`sub`), so a list names it once, and its first
// preset is the piece as its picture opens. See shaderPass.js.

import fractalNoise from './fractalNoise.js'
import moire from './moire.js'
import clouds from './clouds.js'
import waterCaustic from './waterCaustic.js'
import concentricPatterns from './concentricPatterns.js'
import movingGradient from './movingGradient.js'
import nebula from './nebula.js'
import glowingWave from './glowingWave.js'

export const SHADER_LOOPS = [fractalNoise, moire, clouds, waterCaustic, concentricPatterns, movingGradient, nebula, glowingWave]

/* no phase in their lists: they change by their settings alone */
const STILL = new Set([moire.id, concentricPatterns.id])

/* CLOUDS AND WATER CAUSTIC ARE ONE PIECE EACH (kol-ds-ui plan-2026-12-31-after-his-review 1.3): what Drift drew under the
   same names are presets of the shaders, after its presets and its palettes (gl/driftRegistry.js, driftPalettes.js). The
   Drift presets are retired (gl/catalog.js), not gone. */
const flat = (color) => [{ pos: 0, color, opacity: 1 }, { pos: 1, color, opacity: 1 }]
const solid = (color) => ({ color, opacity: 100 })
const sky = (skyColor, shadowColor, cloudColor, rest) => ({
  skyColor: flat(skyColor), shadowColor: solid(shadowColor), cloudColor: solid(cloudColor),
  bend: true, brightness: 50, detail: 44, variation: 0, warpScale: 0, ...rest,
})
const MORE = {
  [clouds.id]: [
    ['overcast', 'Overcast', sky('#B3BFCB', '#7C8B9A', '#CBD5DF', { coverage: 41, density: 50, softness: 19, warpAmount: 64, sheen: 44, wind: 11, direction: 25, grain: 3, evolve: 8, atR: 100 })],
    ['cumulus', 'Cumulus', sky('#150329', '#BE3070', '#FF8558', { coverage: 61, density: 75, softness: 10, warpAmount: 80, sheen: 69, wind: 9, direction: 15, grain: 2.5, evolve: 7, atR: 117.65 })],
    ['storm', 'Storm', sky('#000000', '#051430', '#8598B2', { coverage: 69, density: 75, softness: 19, warpAmount: 96, sheen: 73, wind: 25, direction: 40, grain: 4, evolve: 16, atR: 86.96 })],
    ['mist', 'Mist', sky('#161618', '#3B3C41', '#9798A0', { coverage: 16, density: 25, softness: 25, warpAmount: 52, sheen: 18, wind: 6, direction: 90, grain: 3.5, evolve: 5, atR: 142.86 })],
  ],
  [waterCaustic.id]: [
    ['caustics', 'Caustics', { waterColor: solid('#00A2EE'), highlightColor: solid('#FFFFFF'), scale: 3.2, intensity: 0.7, fine: true, grain: 2 }],
  ],
}

export const SHADER_PRESETS = SHADER_LOOPS.flatMap(({ id, label }) => [
  { id, label, loop: id, sub: label, params: {}, ...(STILL.has(id) ? { still: true } : {}) },
  ...(MORE[id] ?? []).map(([key, name, params]) => ({ id: `${id}-${key}`, label: name, loop: id, sub: label, params })),
])
