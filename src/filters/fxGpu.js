/* FX'S OWN EFFECTS IN THE EDITOR (plan 110 6.2): Dither (25 modes, a palette, bloom), ASCII (the GLSL pass and its 9
   presets) and Dots as Shader effects, under the menu's Halftone group. One engine: each runs FX's own pipeline
   (../fx/engine/pipeline.js), one shared on an offscreen canvas, on the layer's fitted picture, so a layer draws the
   frame FX draws for the same picture and settings. Their rows are FX's rows; ranges take bind dots as any filter's. */
import { createPipeline } from '../fx/engine/pipeline.js'
import { ASCII_PRESETS, ASCII_ROWS, BLOOM_ROWS, DITHER_PRESETS, DITHER_ROWS, DOT_ROWS, PALETTES, gpuParams } from '../fx/palettes.js'

let shared = null
const pipe_ = () => {
  if (!shared) { const canvas = document.createElement('canvas'); shared = { canvas, p: createPipeline(canvas) } }
  return shared
}
const NEUTRAL = { brightness: 1, contrast: 1, saturation: 1 }

/* the row list with each row's fresh value as its default */
const withDefaults = (rows, fresh) => rows.map((r) => ({ ...r, default: fresh[r.key] }))
const options = (list) => list.map(({ value, label }) => ({ value, label }))

function run(ctx, src, w, h, effect, u) {
  const { canvas, p } = pipe_()
  p.render(src, { w: src.width, h: src.height }, { on: true, source: NEUTRAL, effects: [{ ...effect, on: true }] }, { seconds: (u ?? 0) * 8 })
  ctx.drawImage(canvas, 0, 0, w, h)
}

const DITHER = gpuParams('dither')
const dither = {
  id: 'fx-gpu-dither', label: 'FX Dither', animated: false,
  params: [
    { key: 'mode', label: 'Mode', type: 'select', options: options(DITHER_PRESETS), default: 'floyd-steinberg', section: 'Dither' },
    ...withDefaults(DITHER_ROWS, DITHER),
    { key: 'palette', label: 'Palette', type: 'select', options: Object.keys(PALETTES).map((n) => ({ value: n, label: n })), default: 'Noir', section: 'Palette' },
    { key: 'bloom', label: 'Bloom', type: 'toggle', default: false, section: 'Bloom' },
    ...withDefaults(BLOOM_ROWS, DITHER),
  ],
  apply(ctx, src, w, h, p, u) {
    run(ctx, src, w, h, { tab: 'dither', preset: p.mode, params: { ...DITHER, ...p, colors: p.colors?.length ? p.colors : PALETTES[p.palette] ?? PALETTES.Noir } }, u)
  },
}

const ASCII = gpuParams('ascii', 'standard')
const ascii = {
  id: 'fx-gpu-ascii', label: 'FX ASCII', animated: true,
  params: [
    { key: 'preset', label: 'Preset', type: 'select', options: options(ASCII_PRESETS), default: 'standard', section: 'ASCII' },
    ...withDefaults(ASCII_ROWS, { ...ASCII, characters: '' }),
  ],
  /* Characters empty: the preset's own ramp, as FX sets it when a preset is picked */
  apply(ctx, src, w, h, p, u) {
    const own = ASCII_PRESETS.find((x) => x.value === p.preset) ?? ASCII_PRESETS[0]
    const chars = p.characters || own.characters
    run(ctx, src, w, h, { tab: 'ascii', preset: own.value, params: { ...ASCII, ...p, characters: chars, charLimit: p.characters ? p.charLimit : [...chars].length } }, u)
  },
}

const DOTS = gpuParams('halftone', 'dots')
const dots = {
  id: 'fx-gpu-dots', label: 'FX Dots', animated: false,
  params: withDefaults(DOT_ROWS, DOTS),
  apply(ctx, src, w, h, p, u) { run(ctx, src, w, h, { tab: 'halftone', preset: 'dots', params: { ...DOTS, ...p } }, u) },
}

/* FX's source settings (Brightness, Contrast, Saturation), run before its effects: what Place puts first on a layer */
const adjust = {
  id: 'fx-gpu-adjust', label: 'FX Adjust', animated: false,
  params: [
    { key: 'brightness', label: 'Brightness', type: 'range', min: 0, max: 2, step: 0.01, default: 1, section: 'Adjustments' },
    { key: 'contrast', label: 'Contrast', type: 'range', min: 0, max: 2, step: 0.01, default: 1, section: 'Adjustments' },
    { key: 'saturation', label: 'Saturation', type: 'range', min: 0, max: 2, step: 0.01, default: 1, section: 'Adjustments' },
  ],
  apply(ctx, src, w, h, p) {
    const { canvas, p: pipe } = pipe_()
    pipe.render(src, { w: src.width, h: src.height }, { on: true, source: { brightness: p.brightness, contrast: p.contrast, saturation: p.saturation }, effects: [] })
    ctx.drawImage(canvas, 0, 0, w, h)
  },
}

export const FX_GPU = [dither, ascii, dots, adjust]
