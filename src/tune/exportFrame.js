import { svgToPngBlob } from '@kolkrabbi/kol-component'

/* THE EXPORT FRAME (plan 73 4.3, LogoShapesReorganized): the reorganized canvas's `export-frame` board, its
   `exportMark` carried for one form. A frame of one of 9 ratios, the short side 1080 (the canvas's RATIOS, from the
   export size table); the form centred in it, its larger side `fit` of the frame's short side; the surface filled
   with `surface` unless `transparent`, the form in `foreground`. SVG as written here, PNG that SVG at its own size.
   The settings are the canvas's controls (`export-frame` data-props), its `master` and `variant` left out: the
   frame exports the form on screen. */
export const RATIOS = { '1:1': [1080, 1080], '4:5': [1080, 1350], '3:5': [1080, 1800], '9:16': [1080, 1920], '2:3': [1080, 1620], '5:4': [1350, 1080], '3:2': [1620, 1080], '5:3': [1800, 1080], '16:9': [1920, 1080] }
export const FRAME_SPEC = {
  ratio: { editor: 'enum', options: Object.keys(RATIOS), default: '1:1', section: 'Frame' },
  fit: { editor: 'range', min: 0.2, max: 1, step: 0.01, default: 0.7, section: 'Frame' },
  foreground: { editor: 'color', default: '#1e1e1e', options: ['#1e1e1e', '#fafafa', '#0a1fff', '#e5303f'], section: 'Color' },
  surface: { editor: 'color', default: '#fafafa', options: ['#fafafa', '#1e1e1e', '#0a1fff', '#35363a'], section: 'Color' },
  transparent: { editor: 'boolean', default: false, section: 'Color' },
}
export const FRAME_START = Object.fromEntries(Object.entries(FRAME_SPEC).map(([k, s]) => [k, s.default]))

const r4 = (v) => Math.round(v * 10000) / 10000
/* the form's own box, measured by the browser (a path with curves has no box short of drawing it) */
export function boxOf(d) {
  const NS = 'http://www.w3.org/2000/svg', host = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path')
  host.setAttribute('style', 'position:absolute;left:-99999px;top:0;width:10px;height:10px')
  path.setAttribute('d', d)
  host.appendChild(path)
  document.body.appendChild(host)
  try { const b = path.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height } } finally { host.remove() }
}

/* where the settings put a form in the frame: the frame's size, the form's scale `k` and where its 0,0 lands */
export function placeIn({ d }, o = FRAME_START) {
  const [W, H] = RATIOS[o.ratio] ?? RATIOS['1:1']
  const clear = o.transparent === true || o.transparent === 'true'
  const fit = Math.max(0.05, Math.min(1, +o.fit || 0.7))
  const b = d ? boxOf(d) : { x: 0, y: 0, w: 0, h: 0 }
  const s = fit * Math.min(W, H) / Math.max(b.w, b.h, 1e-6)
  return { W, H, clear, k: r4(s), cx: r4(-(b.x + b.w / 2)), cy: r4(-(b.y + b.h / 2)), get x() { return W / 2 + this.k * this.cx }, get y() { return H / 2 + this.k * this.cy } }
}

/* the frame's SVG for a form `{ d, fillRule }` and the settings */
export function frameSvg({ d, fillRule = 'nonzero' }, o = FRAME_START) {
  const { W, H, clear, k, cx, cy } = placeIn({ d }, o)
  const at = `translate(${W / 2} ${H / 2}) scale(${k}) translate(${cx} ${cy})`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${clear ? '' : `<rect width="${W}" height="${H}" fill="${o.surface}"/>`}<g transform="${at}"><path d="${d}" fill="${o.foreground}" fill-rule="${fillRule}"/></g></svg>`
}

/* the frame as a PNG, one pixel per unit of the frame */
export const framePng = (svg) => svgToPngBlob(svg, 1)
