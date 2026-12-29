/* MORFX'S SETTINGS (plan 118): what a frame is made from, and the rails' rows in fxr's schema grammar (fx/Rows.jsx) */

export const SIZES = { '4:5': [1080, 1350], '1:1': [1080, 1080], '9:16': [1080, 1920], '16:9': [1920, 1080] }

/* the falloff the screen opens with: strong to a quarter of the way out, gone at the frame's edge; its two inner points
   are the handles on the frame */
export const FALLOFF = [
  { x: 0, y: 1, hr: { x: 0.1, y: 0 } },
  { x: 0.43, y: 0.45, hl: { x: -0.13, y: 0.26 }, hr: { x: 0.1, y: -0.2 }, mode: 'angle' },
  { x: 0.75, y: 0.07, hl: { x: -0.1, y: 0.08 }, hr: { x: 0.08, y: -0.06 }, mode: 'angle' },
  { x: 1, y: 0, hl: { x: -0.1, y: 0 } },
]

export const START = () => ({
  text: 'Hi\nHello', font: 'rot', size: 320, leading: 0.7, ratio: '4:5', ink: '#111111', ground: '#f2f0e8',
  path: 'eight', reach: 1, intensity: 1, curve: FALLOFF, swell: 0.6, melt: 1.3,
  weightMin: 100, weightMax: 900, width: 1, stretch: 0, slant: 0, pull: -0.75, random: 0, seed: 1, seconds: 4,
})

export const TEXT_ROWS = [
  { key: 'size', label: 'Size', type: 'range', min: 40, max: 600, step: 1, unit: ' px', section: 'Type' },
  { key: 'leading', label: 'Leading', type: 'range', min: 0.6, max: 2, step: 0.01, section: 'Type' },
  { key: 'ink', label: 'Ink', type: 'color', section: 'Colour' },
  { key: 'ground', label: 'Ground', type: 'color', section: 'Colour' },
  { key: 'ratio', label: 'Ratio', type: 'select', options: Object.keys(SIZES), section: 'Frame' },
  { key: 'seconds', label: 'Loop', type: 'range', min: 1, max: 12, step: 0.5, unit: 's', section: 'Frame' },
]

export const FIELD_ROWS = [
  { key: 'path', label: 'Path', type: 'select', options: [{ value: 'eight', label: 'Figure eight' }, { value: 'diagonal', label: 'Diagonal' }, { value: 'across', label: 'Across' }, { value: 'circle', label: 'Circle' }], section: 'Field' },
  { key: 'reach', label: 'Reach', type: 'range', min: 0.05, max: 1, step: 0.01, section: 'Field' },
  { key: 'intensity', label: 'Intensity', type: 'range', min: 0, max: 1, step: 0.01, section: 'Field' },
  { key: 'swell', label: 'Swell', type: 'range', min: 0, max: 2, step: 0.01, section: 'Letters' },
  { key: 'melt', label: 'Melt', type: 'range', min: 0, max: 2, step: 0.01, section: 'Letters' },
  { key: 'weightMin', label: 'Weight min', type: 'range', min: 100, max: 900, step: 1, section: 'Letters' },
  { key: 'weightMax', label: 'Weight max', type: 'range', min: 100, max: 900, step: 1, section: 'Letters' },
  { key: 'width', label: 'Width', type: 'range', min: -1, max: 1, step: 0.01, section: 'Letters' },
  { key: 'stretch', label: 'Stretch', type: 'range', min: -0.5, max: 1, step: 0.01, section: 'Letters' },
  { key: 'slant', label: 'Slant', type: 'range', min: -30, max: 30, step: 1, unit: '°', section: 'Letters' },
  { key: 'pull', label: 'Pull', type: 'range', min: -1, max: 1, step: 0.01, section: 'Letters' },
  { key: 'random', label: 'Random', type: 'range', min: 0, max: 1, step: 0.01, section: 'Letters' },
  { key: 'seed', label: 'Seed', type: 'range', min: 1, max: 99, step: 1, section: 'Letters' },
]
