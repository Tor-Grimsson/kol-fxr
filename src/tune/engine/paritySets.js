/* THE PARITY SETS (plan 73 2.1): 50 settings sets for System and 50 for the Tuner, each Tuner set drawn on 3 forms. The
   installed @kolkrabbi/kol-tuner 0.1.0 drew every one before the port (its digests are parity.fixture.json); the port
   must draw the same, but for the differences listed in ./parity.check.mjs. Shared by the check (node: System and the
   built-in crescent) and the browser walk that reads the two forms only a browser can (an SVG read as vectors, an image
   traced from pixels). Plain data; no engine imported here. */

const HARMONIES = ['golden', 'octave 1:2', 'fifth 2:3', 'fourth 3:4', 'major third 4:5', 'minor third 5:6', '2:5', '1:3', 'major scale', 'minor scale', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'pentatonic']
const r3 = (v) => Math.round(v * 1000) / 1000

/* System: the board's defaults, the 24 rolls, then 25 sets that walk every measure and switch */
export const SYSTEM_SETS = [
  {},
  ...Array.from({ length: 24 }, (_, i) => ({ random: i + 1 })),
  ...Array.from({ length: 25 }, (_, i) => ({
    harmony: HARMONIES[i % 15], circles: 1 + (i * 5) % 12, steps: 1 + (i * 3) % 8, y: r3(0.1 + (i * 0.029) % 0.6), x: r3(0.01 + (i * 0.013) % 0.2),
    angle: -180 + (i * 37) % 360, axisAt: r3((i * 0.17) % 1), join: i % 3 === 0 ? 'flip' : 'union', invert: i % 5 === 1, bar: i % 4 !== 2, foot: i % 3 !== 1,
    footAt: r3((i * 0.23) % 1), footSize: r3(0.05 + (i * 0.31) % 1.9), mirror: i % 2 === 1, flip: i % 7 === 3, size: r3(0.4 + (i * 0.11) % 1),
    ...(i % 6 === 4 ? { over: { y: 0.385, x: 0.037 } } : {}),
  })),
]

/* the Tuner: the package's own 18 parity sets, then 32 that walk the presets, the readings, the views, the effect and
   every tuning setting (effect 1 among them: the one value the two engines read differently) */
export const TUNER_SETS = [
  {}, { preset: 'golden' }, { preset: 'faithful' }, { preset: 'fifth' }, { preset: 'bold' }, { preset: 'smooth', comb: true },
  { strength: 1, curves: 'bezier', harmonize: true, drift: 0.5 }, { strength: 1, curves: 'circles', comb: true, combScale: 2.5 },
  { grid: 'auto', strength: 0 }, { grid: 'hexagonal', gridStep: 2, gridTurn: 15 }, { corner: 'round', cornerSize: -3, strength: 1 },
  { view: 'fitted', detail: 0.61, corners: 43 }, { view: 'original' }, { reset: true, preset: 'bold', detail: 0.9 },
  { effect: 50, preset: 'golden', help: true }, { preset: 'custom', unit: 0.421, strength: 0.46, curves: 'bezier', harmonize: false, drift: 2.8 },
  { harmony: 'major scale', strength: 1, raster: 1024 }, { preset: 'custom', unit: 1, corners: 10, detail: 0.69, strength: 1, size: 1.3 },
  ...Array.from({ length: 32 }, (_, i) => ({
    preset: ['custom', 'faithful', 'golden', 'fifth', 'bold', 'smooth'][i % 6], read: ['outline', 'strokes', 'auto'][i % 3], view: ['tuned', 'fitted', 'original'][(i >> 1) % 3],
    effect: [100, 0, 1, 50, 75, 100, 25, 100][i % 8], detail: r3((i * 0.13) % 1), corners: 10 + (i * 17) % 110, harmony: ['preset', ...HARMONIES][i % 16],
    unit: r3((i * 0.07) % 1), strength: r3((i * 0.19) % 1), curves: ['preset', 'circles', 'bezier'][i % 3], harmonize: i % 2 === 0, drift: r3((i * 0.35) % 5),
    corner: ['preset', 'sharp', 'round'][(i + 1) % 3], cornerSize: -8 + (i * 5) % 15, grid: ['off', 'auto', 'square', 'diagonal', 'isometric', 'hexagonal'][i % 6],
    gridStep: 0.25 + (i % 8) * 0.5, gridTurn: (i * 11) % 90, comb: i % 4 === 1, combScale: r3(0.1 + (i * 0.7) % 7.9), ends: ['auto', 'butt', 'round'][i % 3],
    construction: i % 5 !== 2, math: i % 6 !== 3, outline: i % 7 !== 4, fill: i % 2 ? 'ink' : 'grey', size: r3(0.4 + (i * 0.09) % 1.2),
  })),
]

/* the three forms: the built-in crescent (no image), the Atlas mark as an SVG of three parts (read as vectors), and
   the same mark as a picture with no SVG text (traced from pixels). The mark is the Atlas sheet's ink traced by potrace
   (src/pages/DevConstruction.jsx), drawn here upright in a 320 square. */
export const FORMS = ['crescent', 'atlas-vectors', 'atlas-pixels']
export const ATLAS_MARK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="62 74 320 320"><path fill="#000" transform="translate(0 467) scale(0.1 -0.1)" d="M2221 3329 l2 -312 51 -22 c82 -36 324 -111 433 -135 191 -41 278 -49 498 -46 238 4 339 18 508 72 l107 35 0 310 0 309 -77 -38 c-142 -71 -282 -108 -458 -121 -321 -24 -648 50 -998 226 l-68 34 2 -312z M1120 2844 c-182 -18 -473 -86 -491 -116 -10 -15 -12 -591 -3 -601 3 -3 29 7 58 23 68 38 200 83 311 106 71 15 133 19 295 19 234 0 327 -15 531 -84 125 -43 144 -50 304 -123 217 -99 510 -192 700 -221 156 -25 209 -29 353 -29 210 1 366 24 535 79 l107 35 0 309 0 309 -72 -36 c-150 -76 -285 -111 -478 -125 -201 -14 -383 5 -572 60 -78 23 -262 96 -433 174 -180 81 -237 102 -385 142 -198 53 -349 75 -545 79 -93 2 -190 2 -215 0z M1066 1840 c-146 -17 -409 -79 -432 -103 -3 -2 -7 -137 -11 -299 -4 -213 -3 -297 5 -302 6 -4 37 6 69 22 320 161 783 167 1188 15 39 -14 126 -52 194 -84 68 -33 128 -59 133 -59 4 0 8 137 8 305 l0 305 -57 29 c-109 54 -364 126 -558 156 -119 19 -428 27 -539 15z"/></svg>'

/* a digest of anything the engine hands out: its JSON's length and FNV-1a, so a fixture holds 400 results in a few KB */
export function digest(v) {
  /* `marks` (plan 73 3.1) is the same lines handed again by kind for the board; the fields the package had are digested as they were */
  if (v && typeof v === 'object' && 'marks' in v) { v = { ...v }; delete v.marks }
  const s = JSON.stringify(v)
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  return s.length + ':' + h.toString(16).padStart(8, '0')
}
