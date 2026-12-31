/* A FORM THAT MOVES (plan 105 1.5): from the measures on screen to a roll's and back. Every part of a System mark is a circle or
   a level bar (engine/system.js systemRecipe), so the parts are what moves: each circle's centre and radius and each bar's edges go from
   the one mark's to the other's, and every moment between is circles and bars too. A part only one mark has opens from nothing: a
   band from the circle inside it, a bar from its own edge, the foot from the floor. Mirrored and turned marks move their parts
   across the same way, so nothing is squashed on the way.
   Drawn as SVG's own circles, cut with masks, not the engine's thin slices: a frame is cheap and has no seams. `gen.moveTo`
   (the roll, 0 for none), `gen.moveSeconds` and `gen.moveLoop` are kept with the form's settings, so they are saved, versioned and undone as
   any setting; the engine does not read them. */
import { HARMONY, systemGrow, systemMeasures } from './engine/index.js'

export const MOVE_SPEC = {
  moveTo: { editor: 'int', min: 0, max: 999, default: 0, section: 'Move' },
  moveSeconds: { editor: 'range', min: 1, max: 20, step: 0.5, unit: ' s', default: 4, section: 'Move' },
}
export const MOVE_LABELS = { moveTo: 'To roll', moveSeconds: 'Seconds' }
export const MOVE_HELP = { moveTo: 'The form goes to this roll and back. 0 leaves it still.' }
export const secondsOf = (gen) => Math.min(20, Math.max(1, +gen.moveSeconds || 4))

/* left to right and top to bottom, so a mirrored bar slides across and never closes on the way */
const bar = (xa, ya, xb, yb) => ({ x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: Math.min(ya, yb), y1: Math.max(ya, yb) })
const point = (c) => ({ x: c.x, y: c.y, r: 0 })

/* a mark's parts, in shares of its square (as systemRecipe writes them, with the mirror and the flip done) */
export function partsOf(m) {
  const tx = (v) => (m.mirror ? 1 - v : v), ty = (v) => (m.flip ? 1 - v : v)
  const rf = m.foot ? m.footSize * m.y : 0, base = 1 - rf, thick = Math.abs(m.x), top = m.bar ? base - thick : base
  const circles = Array.from({ length: m.circles }, (_, i) => {
    const r = m.y * systemGrow(HARMONY[m.harmony], i), st = i < m.steps ? m.steps - i : (i - m.steps) % 2 === 0 ? 2 : 1
    return { x: tx(m.axisAt), y: ty(base - st * m.x - r), r }
  })
  /* the bands from the inside out, each between two circles; an odd count's first circle is a disc, its inner one a point */
  const bands = []
  if (m.join !== 'flip') {
    if (circles.length % 2) bands.push([circles[0], point(circles[0])])
    for (let i = 1 + (circles.length % 2); i < circles.length; i += 2) bands.push([circles[i], circles[i - 1]])
  }
  return {
    invert: m.invert, flip: m.join === 'flip', circles, bands,
    over: bar(0, ty(0), 1, ty(base - thick)),
    bar: bar(0, ty(top), 1, ty(base)),
    foot: bar(tx(m.footAt), ty(base), tx(1), ty(1)),
    cut: { x: tx(m.footAt), y: ty(1), r: rf },
  }
}

const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n] + (b[n] - a[n]) * k]))
const pad = (list, n, more) => { const out = [...list]; while (out.length < n) out.push(more(out.at(-1))); return out }

/* the two marks of a form's move: its own measures and the roll's. The way the bands join, and whether the picture is
   inverted, is one for the whole move: the form's own */
export function movesOf(gen) {
  if (!(+gen.moveTo > 0)) return null
  const from = systemMeasures(gen), to = { ...systemMeasures({ ...gen, over: null, random: +gen.moveTo }), join: from.join, invert: from.invert }
  return [partsOf(from), partsOf(to)]
}
export function between([a, b], k) {
  const circles = Math.max(a.circles.length, b.circles.length), bands = Math.max(a.bands.length, b.bands.length)
  /* a band more than the mark has lies shut on its outermost circle */
  const shut = (last) => [last?.[0] ?? point(a.circles[0]), last?.[0] ?? point(a.circles[0])]
  const A = pad(a.bands, bands, shut), B = pad(b.bands, bands, shut), CA = pad(a.circles, circles, point), CB = pad(b.circles, circles, point)
  return {
    invert: a.invert, flip: a.flip, circles: CA.map((c, i) => mix(c, CB[i], k)), bands: A.map(([o, n], i) => [mix(o, B[i][0], k), mix(n, B[i][1], k)]),
    over: mix(a.over, b.over, k), bar: mix(a.bar, b.bar, k), foot: mix(a.foot, b.foot, k), cut: mix(a.cut, b.cut, k),
  }
}

/* how far along the move is at the moment u of the loop: out and back, slow at both ends, so the last frame runs into the first */
export const swing = (u) => (1 - Math.cos(u * 2 * Math.PI)) / 2

/* the parts drawn, filled with `ink`, in a square `w` wide centred on 0. `id` keeps the masks of two drawings apart */
const f = (v) => Math.round(v * 1000) / 1000
export function partsSvg(p, w, ink, id = 'move') {
  const X = (v) => f((v - 0.5) * w)
  const ring = (c) => { const r = f(c.r * w); return r > 0.02 ? `M${f(X(c.x) - r)} ${X(c.y)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z` : '' }
  const box = (b) => { const x = X(b.x0), y = X(b.y0), bw = f((b.x1 - b.x0) * w), bh = f((b.y1 - b.y0) * w); return bw > 0.02 && bh > 0.02 ? `M${x} ${y}h${bw}v${bh}h${-bw}Z` : '' }
  const path = (d, attrs = '') => (d ? `<path d="${d}" fill-rule="evenodd"${attrs}/>` : '')
  const shut = ([o, n]) => Math.abs(o.r - n.r) < 1e-4 && Math.abs(o.y - n.y) < 1e-4 && Math.abs(o.x - n.x) < 1e-4
  const square = `<rect x="${f(-w / 2)}" y="${f(-w / 2)}" width="${f(w)}" height="${f(w)}"`
  const mask = (name, d) => `<mask id="${id}-${name}" maskUnits="userSpaceOnUse" x="${f(-w / 2)}" y="${f(-w / 2)}" width="${f(w)}" height="${f(w)}">${square} fill="#fff"/><g fill="#000">${d}</g></mask>`
  const bands = p.bands.filter((b) => !shut(b)).map(([o, n]) => path(ring(o) + ring(n))).join('')
  const round = p.flip ? path((p.invert ? box(p.over) : '') + p.circles.map(ring).join('')) : p.invert ? path(box(p.over), ` mask="url(#${id}-bands)"`) : bands
  const floor = box(p.bar) + box(p.foot) // one path: two that touch show a hairline between them
  return `<defs><clipPath id="${id}-square">${square}/></clipPath>${mask('foot', path(ring(p.cut)))}${!p.flip && p.invert ? mask('bands', bands) : ''}</defs>`
    + `<g fill="${ink}" clip-path="url(#${id}-square)"><g mask="url(#${id}-foot)">${round}${floor ? `<path d="${floor}"/>` : ''}</g></g>`
}

/* the move as a clip's frames (../editor/shell/export/WindowClip.jsx): the square in the middle, 0.7 of the short side, as Export's own fit */
export function moveClip(gen) {
  const ends = movesOf(gen)
  return (u, { w, h, ink, ground }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${ground}"/>${partsSvg(between(ends, swing(u)), Math.min(w, h) * 0.7, ink)}</svg>`
}
