/* THE CANVAS'S PALETTES (plan 73 3.1): the ink and ground a form is exported in and the rolls are shown on, carried from
   kol-component's logoBoard.jsx (`logoInks`, the Line Swell canvas's PALETTES) when fxr stopped consuming its boards.
   The board itself draws in the construction style's roles (src/editor/kolbox.css), never in these. */
const PALETTES = {
  'ink on paper': ['#111111', '#f4f4f4'], 'paper on ink': ['#ffffff', '#000000'], 'white on blue': ['#ffffff', '#0a1fff'],
  'blue on paper': ['#0a1fff', '#f1f1f1'], 'red on ink': ['#e5303f', '#111111'], 'light on grey': ['#fafafa', '#35363a'],
}
/* the settings' own ink and ground when they carry a palette, else null; `custom` takes the settings' ink and ground.
   `light` says whether the ground is light (luminance over 128) */
export function inksOf(p) {
  if (!p?.palette) return null
  const pal = PALETTES[p.palette] ?? PALETTES['ink on paper'], custom = p.palette === 'custom'
  const ink = custom ? (p.ink || pal[0]) : pal[0], ground = custom ? (p.ground || pal[1]) : pal[1]
  const g = String(ground).replace('#', ''), lum = g.length === 6 ? parseInt(g.slice(0, 2), 16) * 0.299 + parseInt(g.slice(2, 4), 16) * 0.587 + parseInt(g.slice(4, 6), 16) * 0.114 : 255
  return { ink, ground, light: lum > 128 }
}
