/* MORFX'S ENGINE (plan 118, the prototype): a line of type under a field. A point moves through the frame over one loop;
   each letter's nearness to it, shaped by the falloff curve, sets its weight, width, stretch, slant and pull. One frame is
   an SVG string, the same for the screen and for the export. Pure but for `measure`, which asks the page for each letter's
   advance at its axes. */
import { responseAt } from '../editor/params/resolve.js'

const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
/* a letter's own random, the same every frame */
const hash = (i, seed) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x) }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* where the field's point is at t (0 to 1): along its path, out and back once a loop so the loop closes */
export function pointAt(m, t, w, h) {
  const k = (1 - Math.cos(2 * Math.PI * t)) / 2
  if (m.path === 'circle') {
    const a = 2 * Math.PI * t
    return { x: w / 2 + Math.cos(a) * w * 0.32, y: h / 2 + Math.sin(a) * h * 0.32 }
  }
  if (m.path === 'across') return { x: lerp(w * 0.1, w * 0.9, k), y: h / 2 }
  return { x: lerp(w * 0.12, w * 0.88, k), y: lerp(h * 0.12, h * 0.88, k) }
}

/* each letter's field value (0 to 1) and what it sets, laid out in lines; `measure(ch, vf, size)` is the advance */
export function layout(m, font, t, { w, h, measure }) {
  const P = pointAt(m, t, w, h)
  const reach = Math.hypot(w, h) * m.reach
  const axis = (tag) => font.axes.find((a) => a.tag === tag)
  const wght = axis('wght'), wdth = axis('wdth')
  const lines = String(m.text || ' ').split('\n')
  const lineH = m.size * m.leading
  const top = h / 2 - ((lines.length - 1) * lineH) / 2 + m.size * 0.35
  /* a first pass at rest places the letters, so each one's nearness is read from where it stands */
  const out = []
  let n = 0
  lines.forEach((line, li) => {
    const y = top + li * lineH
    const rest = [...line].map((ch) => measure(ch, wght ? { wght: wght.def } : {}, m.size))
    let x = w / 2 - rest.reduce((a, b) => a + b, 0) / 2
    const cells = [...line].map((ch, i) => {
      const cx = x + rest[i] / 2
      x += rest[i]
      const d = Math.hypot(cx - P.x, y - m.size * 0.35 - P.y)
      let f = responseAt(m.curve, clamp(1 - d / reach, 0, 1)) * m.intensity
      f = clamp(f + (hash(n++, m.seed) - 0.5) * m.random, 0, 1)
      const vf = {}
      if (wght) vf.wght = clamp(lerp(m.weightMin, m.weightMax, f), wght.min, wght.max)
      if (wdth) vf.wdth = clamp(wdth.def + m.width * f * (m.width > 0 ? wdth.max - wdth.def : wdth.def - wdth.min), wdth.min, wdth.max)
      return { ch, f, vf, cx, pull: Math.sign(P.x - cx) * m.pull * f * m.size * 0.25 }
    })
    /* the line set again at each letter's own axes, centred */
    const adv = cells.map((c) => measure(c.ch, c.vf, m.size))
    let x2 = w / 2 - adv.reduce((a, b) => a + b, 0) / 2
    cells.forEach((c, i) => { out.push({ ...c, x: x2 + c.pull, y, adv: adv[i] }); x2 += adv[i] })
  })
  return { P, reach, glyphs: out }
}

const vfCss = (vf) => Object.entries(vf).map(([k, v]) => `'${k}' ${Math.round(v * 10) / 10}`).join(', ') || 'normal'

/* one frame as SVG; `guides` draws the field (the screen's, never the export's); `fontCss` embeds the face for export */
export function frameSvg(m, font, t, { w, h, measure, guides = false, fontCss = '' }) {
  const { P, reach, glyphs } = layout(m, font, t, { w, h, measure })
  const letters = glyphs.map((g) => {
    const tr = `translate(${(g.x + g.adv / 2).toFixed(2)} ${g.y.toFixed(2)}) skewX(${(-m.slant * g.f).toFixed(2)}) scale(1 ${(1 + m.stretch * g.f).toFixed(3)}) translate(${(-g.adv / 2).toFixed(2)} 0)`
    return `<text transform="${tr}" style="font-variation-settings:${vfCss(g.vf)}">${esc(g.ch)}</text>`
  }).join('')
  const field = guides ? `<g fill="none" stroke="#3b82f6" stroke-width="${Math.max(1, w / 900)}" opacity="0.8">
    <circle cx="${P.x}" cy="${P.y}" r="${reach}" stroke-dasharray="6 6"/><circle cx="${P.x}" cy="${P.y}" r="${w / 120}" fill="#3b82f6"/></g>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${fontCss ? `<style>${fontCss}</style>` : ''}
<rect width="${w}" height="${h}" fill="${m.ground}"/>
<g font-family="${esc(font.family)}" font-size="${m.size}" fill="${m.ink}" xml:space="preserve">${letters}</g>${field}</svg>`
}
