/* FX'S DATA (plan 110 6.2): the presets, palettes, rows and fresh settings of FX's own GPU effects (Dither, ASCII, Dots),
   with no import of the filter catalog, so the catalog's FX filters (../filters/fxGpu.js) and FX's own screen
   (./settings.js) read the same, and FX's engine (./engine/pipeline.js) can be reached from the catalog */
import { ORDERED_DITHERERS } from './engine/ordered.js'
import { KERNELS } from './engine/diffuse.js'

const title = (s) => s.toLowerCase().replace(/_/g, ' ').replace(/(\d+)x(\d+)/, '$1 by $2').replace(/^\w/, (c) => c.toUpperCase())
/* DITHER (3.2): spargo's 18 ordered matrices and random, on the GPU; six error diffusions on the CPU */
export const DIFFUSED = Object.keys(KERNELS)
const DIFF_LABEL = { 'floyd-steinberg': 'Floyd-Steinberg', atkinson: 'Atkinson', 'jarvis-judice-ninke': 'Jarvis, Judice and Ninke', stucki: 'Stucki', burkes: 'Burkes', sierra: 'Sierra' }
export const DITHER_PRESETS = [
  ...DIFFUSED.map((k) => ({ value: k, label: DIFF_LABEL[k] })),
  ...Object.keys(ORDERED_DITHERERS).map((k) => ({ value: k, label: title(k) })),
  { value: 'RANDOM', label: 'Random' },
]
/* palettes, dark to light (efecto's list, spargo's red, and the Kolkrabbi ink) */
export const PALETTES = {
  Noir: ['#000000', '#ffffff'],
  Paper: ['#262922', '#f4f1ea'],
  Spargo: ['#1a0203', '#e30613'],
  Amber: ['#120a00', '#ffb000'],
  Gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  CGA: ['#000000', '#ff55ff', '#55ffff', '#ffffff'],
  Riso: ['#1d1d1b', '#0078bf', '#ff48b0', '#ffe800', '#ffffff'],
  Sepia: ['#2b1b0e', '#704214', '#c2a079', '#f3e7d3'],
  Grey: ['#000000', '#555555', '#aaaaaa', '#ffffff'],
}
export const hexRgb = (h) => { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] }
const light = (h) => { const [r, g, b] = hexRgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const sortedPalette = (list) => [...list].sort((a, b) => light(a) - light(b)).map(hexRgb)

/* ASCII (3.3): efecto's presets as character ramps, dark to light, with aniso's settings */
export const ASCII_PRESETS = [
  { value: 'standard', label: 'Standard', characters: ' .:-=+*#%@' },
  { value: 'dense', label: 'Dense', characters: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$" },
  { value: 'minimal', label: 'Minimal', characters: ' .:+#' },
  { value: 'blocks', label: 'Blocks', characters: ' ░▒▓█' },
  { value: 'braille', label: 'Braille', characters: ' ⠁⠃⠇⠏⠟⠿⡿⣿' },
  { value: 'technical', label: 'Technical', characters: ' .,-_~:;=+*^#%&$@' },
  { value: 'matrix', label: 'Matrix', characters: ' 01ｱｲｳｴｵｶｷｸｹｺ', matrix: true, setColor: true, color: '#00ff66' },
  { value: 'hatching', label: 'Hatching', characters: ' ⁄╱╳▒▓' },
  { value: 'aniso', label: 'Aniso', characters: ' *, ./O#DE', setColor: true, color: '#e30613', background: '#6a3a3a', granularity: 4, fontSize: 87 },
]

/* HALFTONE, GLITCH, ART (3.4): the GPU dot screen, then fxr's own filters that draw on a canvas, by tab */
export const DOT_SHAPES = [{ value: 0, label: 'Circle' }, { value: 1, label: 'Square' }, { value: 2, label: 'Diamond' }, { value: 3, label: 'Line' }]

/* THE RAIL'S ROWS per effect (./Rows.jsx grammar); a canvas filter's are its own schema */
const r = (key, label, min, max, step, section, unit) => ({ key, label, type: 'range', min, max, step, section, ...(unit ? { unit } : {}) })
const t = (key, label, section) => ({ key, label, type: 'toggle', section })
const c = (key, label, section) => ({ key, label, type: 'color', section })
export const DITHER_ROWS = [
  r('pointSize', 'Point size', 1, 12, 1, 'Dither'), r('gamma', 'Gamma', 0.1, 2, 0.01, 'Dither'), r('opacity', 'Opacity', 0, 1, 0.01, 'Dither'),
  r('brightness', 'Brightness', 0, 200, 1, 'Image', '%'), r('contrast', 'Contrast', 0, 200, 1, 'Image', '%'), r('detail', 'Detail', 0, 200, 1, 'Image', '%'),
]
export const BLOOM_ROWS = [r('bloomIntensity', 'Intensity', 0, 100, 1, 'Bloom'), r('bloomRadius', 'Radius', 1, 32, 1, 'Bloom'), t('bloomBefore', 'Before the dither', 'Bloom')]
export const ASCII_ROWS = [
  { key: 'characters', label: 'Characters', type: 'text', section: 'ASCII' },
  r('granularity', 'Cell size', 2, 40, 1, 'ASCII'), r('charLimit', 'Char limit', 2, 256, 1, 'ASCII'), r('fontSize', 'Font size', 20, 150, 1, 'ASCII', '%'),
  t('greyscale', 'Greyscale', 'Colour'), t('invert', 'Invert', 'Colour'), t('fillPixels', 'Fill pixels', 'Colour'),
  t('setColor', 'Set colour', 'Colour'), c('color', 'Colour', 'Colour'), c('background', 'Background', 'Colour'),
  t('matrix', 'Matrix', 'Motion'), t('rotation', 'Character rotation', 'Motion'),
]
export const DOT_ROWS = [
  r('cell', 'Cell', 3, 48, 1, 'Dots'), r('angle', 'Angle', 0, 90, 1, 'Dots', '°'), r('scale', 'Dot size', 0.2, 1.6, 0.01, 'Dots'),
  { key: 'shape', label: 'Shape', type: 'select', options: DOT_SHAPES, section: 'Dots' },
  t('colour', 'Picture colour', 'Colour'), t('invert', 'Invert', 'Colour'), c('ink', 'Ink', 'Colour'), c('paper', 'Paper', 'Colour'),
]
export const SOURCE_ROWS = [
  r('brightness', 'Brightness', 0, 2, 0.01, 'Adjustments'), r('contrast', 'Contrast', 0, 2, 0.01, 'Adjustments'), r('saturation', 'Saturation', 0, 2, 0.01, 'Adjustments'),
]

/* the fresh settings of one of FX's own GPU effects (`dither`, `ascii`, or the `dots` preset), or null for any other */
export function gpuParams(tab, preset) {
  if (tab === 'dither') return { pointSize: 3, gamma: 1, opacity: 1, palette: 'Noir', colors: PALETTES.Noir, brightness: 100, contrast: 120, detail: 100, bloom: false, bloomIntensity: 50, bloomRadius: 8, bloomBefore: false }
  if (tab === 'ascii') {
    const p = ASCII_PRESETS.find((x) => x.value === preset) ?? ASCII_PRESETS[0]
    return { characters: p.characters, granularity: p.granularity ?? 9, charLimit: [...p.characters].length, fontSize: p.fontSize ?? 80, greyscale: false, invert: false, fillPixels: false, matrix: !!p.matrix, setColor: !!p.setColor, color: p.color ?? '#ffffff', background: p.background ?? '#000000', rotation: false }
  }
  if (preset === 'dots') return { cell: 10, angle: 45, scale: 1, shape: 0, colour: false, invert: false, ink: '#111111', paper: '#f4f1ea' }
  return null
}
