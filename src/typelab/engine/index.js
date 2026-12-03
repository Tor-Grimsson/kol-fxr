/* The engine: a character + parameters (+ an optional drawn override)
 * → { advance, lsb, rsb, contours, d, strokes }.
 * Override kinds: 'spline' replaces the skeleton (pen still live),
 * 'outline' replaces the contours (nothing live). */

import { LETTERS, measures } from './letters.js'
import { expandStroke, contourToD, crossSections } from './stroke.js'

export { contourToD } from './stroke.js'

export const DRAWABLE = () => Object.keys(LETTERS)
export const canDraw = (ch) => !!LETTERS[ch]

/* The pen: full width at a knot from the stroke direction (vertical = stem, horizontal = hair). */
export function pen(p) {
  const m = measures(p)
  return ([, ty]) => m.hair + (m.W - m.hair) * Math.abs(ty)
}

const mapNode = (n, fn) => ({ ...fn(n), hin: n.hin && fn(n.hin), hout: n.hout && fn(n.hout) })

function bounds(contours) {
  let x0 = Infinity, x1 = -Infinity
  contours.forEach((c) => c.forEach((n) => { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x) }))
  return [x0, x1]
}

/* The letter's nib (plan 71 2.1): the Shape section's Nib switch and its three numbers; off (or a project saved before
   it) is null, and the pen draws */
export const letterNib = (p) => (p.nib ? { w: p.nibW, h: p.nibH, a: p.nibA } : null)

/* THE UNION (typelab/unite.js): set by the screen once paper is loaded; the engine itself stays free of it. Applied only
   while a nib draws the letter, so the pen's path data never changes */
let unite = null
export const setUnite = (fn) => { unite = fn }
/* figures and marks drawn with a nib take the same union (the old figures.js and marks.js, retired with plan 77 W1) */
export const uniteNib = (contours) => (unite ? unite(contours) : contours)
/* THE SWEEP (plan 73 6.1, typelab/unite.js): the nib placed along the whole line and united; set with the union. A
   letter with no nib never reaches it */
let sweep = null
export const setSweep = (fn) => { sweep = fn }
const usesNib = (strokes, nib) => !!nib || strokes.some((s) => s.knots.some((k) => k.nib))

export function skeletonFor(ch, p) {
  const L = LETTERS[ch]
  return L ? L(p).strokes : null
}

export function buildGlyph(ch, p, override) {
  if (!LETTERS[ch] && !override) return null
  const strokes = override?.kind === 'spline' ? override.strokes : skeletonFor(ch, p)
  let contours
  const w = pen(p)
  const nib = letterNib(p)
  if (override?.kind === 'outline') {
    contours = override.contours
  } else {
    if (sweep && usesNib(strokes, nib)) contours = sweep(strokes, w, nib, p.ends)
    /* a nib of no size sweeps no ink: the edge sweep's lines of no width keep the letter's place and advance */
    if (!contours?.length) {
      contours = strokes.flatMap((s) => expandStroke(s, w, nib, p.ends))
      if (unite && usesNib(strokes, nib)) contours = unite(contours)
    }
    /* slant: skew x by y */
    const sk = Math.tan((p.slant * Math.PI) / 180)
    if (sk) contours = contours.map((c) => c.map((n) => mapNode(n, (q) => ({ x: q.x + q.y * sk, y: q.y }))))
  }
  /* place the ink at the left side-bearing */
  const [x0, x1] = bounds(contours)
  /* the letter's own side-bearings (plan 87 3.2, `sbL` and `sbR` from its own values) over the font's; a drawn outline
     keeps its own place and advance unless the letter holds its own */
  const out = override?.kind === 'outline', inked = Number.isFinite(x0)
  const shift = !inked ? 0 : out ? (p.sbL != null ? p.sbL - x0 : 0) : (p.sbL ?? p.sidebearing) - x0
  if (shift) contours = contours.map((c) => c.map((n) => mapNode(n, (q) => ({ x: q.x + shift, y: q.y }))))
  const lsb = inked ? x0 + shift : 0, ink = inked ? x1 - x0 : 0
  const advance = out ? (inked && p.sbR != null ? Math.round(lsb + ink + p.sbR) : inked && p.sbL != null ? Math.round(override.advance + shift) : override.advance) : Math.round(lsb + ink + (p.sbR ?? p.sidebearing))
  return {
    advance,
    lsb: Math.round(lsb),
    rsb: Math.round(advance - lsb - ink),
    contours,
    strokes: override?.kind === 'outline' ? null : strokes,
    sections: override?.kind === 'outline' ? null : strokes.map((st) => crossSections(st, w, nib)),
    skeletonShift: shift,
    d: contours.map(contourToD).join(''),
  }
}

/* Empty-box metrics for a character the engine cannot draw. */
export const boxAdvance = (p) => Math.round(p.xHeight * 0.6 + 2 * p.sidebearing)
export const spaceAdvance = (p) => Math.round(p.xHeight * 0.5)
