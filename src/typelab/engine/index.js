/* The engine: a character + parameters (+ an optional drawn override)
 * → { advance, lsb, rsb, contours, d, strokes }.
 * Override kinds: 'spline' replaces the skeleton (pen still live),
 * 'outline' replaces the contours (nothing live).
 * TWO KINDS OF LETTER (plan 91 12.13, his ruling): a STROKE letter is a centre line swept by the pen or the nib, moved by
 * the parameters (the 26 lowercase of letters.js, and any letter whose override is a 'spline'); every other glyph is an
 * OUTLINE, TG Dylgjur's own (dylgjur.js) until it is drawn over, and does not answer the parameters. */

import { LETTERS, measures } from './letters.js'
import { expandStroke, contourToD, crossSections, spiroCubics } from './stroke.js'
import { DYLGJUR } from './dylgjur.js'

export { contourToD } from './stroke.js'
export { DYLGJUR } from './dylgjur.js'

/* the 26 stroke letters */
export const DRAWABLE = () => Object.keys(LETTERS)

/* DYLGJUR'S GLYPHS: by name and by character, a component drawn from the glyph it names, moved, scaled and turned */
const BY_NAME = new Map(DYLGJUR.glyphs.map((g) => [g.name, g]))
const BY_CHAR = new Map(DYLGJUR.glyphs.filter((g) => g.unicode != null).map((g) => [String.fromCodePoint(g.unicode), g]))
const resolved = new Map()
function outlineOf(g, depth = 0) {
  if (resolved.has(g.name)) return resolved.get(g.name)
  const out = g.contours.slice()
  for (const c of g.components || []) {
    const base = BY_NAME.get(c.ref)
    if (!base || depth > 4) continue
    const r = ((c.angle || 0) * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r), sx = c.sx ?? 1, sy = c.sy ?? 1
    const f = (q) => q && { x: Math.round(c.x + cos * q.x * sx - sin * q.y * sy), y: Math.round(c.y + sin * q.x * sx + cos * q.y * sy) }
    out.push(...outlineOf(base, depth + 1).map((k) => k.map((n) => ({ ...n, ...f(n), ...(n.hin && { hin: f(n.hin) }), ...(n.hout && { hout: f(n.hout) }) }))))
  }
  resolved.set(g.name, out)
  return out
}
/* Dylgjur's glyph for a character: { name, unicode, advance, contours } (components resolved), or null */
export function dylgjurGlyph(ch) {
  const g = BY_CHAR.get(ch)
  return g ? { name: g.name, unicode: g.unicode, advance: g.advance, contours: outlineOf(g) } : null
}

/* a glyph the engine can draw with ink, untouched: a stroke letter, or one of Dylgjur's with an outline */
export const canDraw = (ch) => !!LETTERS[ch] || !!dylgjurGlyph(ch)?.contours.length
/* 'stroke' or 'outline' (12.6): what the letter is, and so what its letter depth edits */
export const letterKind = (ch, override) => (override?.kind === 'outline' ? 'outline' : override?.kind === 'spline' || LETTERS[ch] ? 'stroke' : 'outline')

/* A GLYPH'S NAME AND CATEGORY (12.13): Dylgjur's own name where it has the character, else uniXXXX (uXXXXX past the
   BMP); the category, case and script from the character's Unicode properties */
export const glyphName = (ch) => {
  const g = BY_CHAR.get(ch)
  if (g) return g.name
  const cp = ch.codePointAt(0)
  return cp > 0xffff ? `u${cp.toString(16).toUpperCase()}` : `uni${cp.toString(16).toUpperCase().padStart(4, '0')}`
}
/* named as Glyphs names its categories (audit 2026-12-03, 12.9: Figures, not Number), in Glyphs' order: CATEGORIES */
export const CATEGORIES = ['Letter', 'Figures', 'Separator', 'Punctuation', 'Symbol', 'Mark', 'Other']
const CATEGORY = [['Letter', /\p{L}/u], ['Figures', /\p{N}/u], ['Punctuation', /\p{P}/u], ['Symbol', /\p{S}/u], ['Mark', /\p{M}/u], ['Separator', /\p{Z}/u]]
/* a glyph's language is a real script; one with none of its own (Unicode's Common and Inherited: figures, punctuation,
   marks) has none, and is not listed under Languages (audit 2026-12-03, 12.9) */
const SCRIPTS = ['Latin', 'Greek', 'Cyrillic', 'Armenian', 'Hebrew', 'Arabic', 'Devanagari', 'Bengali', 'Thai', 'Georgian', 'Hangul', 'Hiragana', 'Katakana', 'Han', 'Ethiopic', 'Tamil']
  .map((s) => [s, new RegExp(`\\p{Script=${s}}`, 'u')])
export function glyphInfo(ch) {
  const unicode = ch.codePointAt(0)
  return {
    char: ch, name: glyphName(ch), unicode,
    category: CATEGORY.find(([, re]) => re.test(ch))?.[0] ?? 'Other',
    case: /\p{Lu}/u.test(ch) ? 'upper' : /\p{Ll}/u.test(ch) ? 'lower' : null,
    script: SCRIPTS.find(([, re]) => re.test(ch))?.[0] ?? null,
  }
}
/* every glyph Dylgjur has a character for, in its own order */
export const dylgjurChars = () => [...BY_CHAR.keys()]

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

/* THE INK of strokes (plan 73 6.1): the nib placed along each line and united, else the pen's edges; in skeleton units,
   before slant (plan 108 3.5: Expand turns it into shapes) */
export function sweepStrokes(strokes, p) {
  const w = pen(p), nib = letterNib(p)
  let contours = sweep && usesNib(strokes, nib) ? sweep(strokes, w, nib, p.ends) : null
  /* a nib of no size sweeps no ink: the edge sweep's lines of no width keep the letter's place and advance */
  if (!contours?.length) {
    contours = strokes.flatMap((s) => expandStroke(s, w, nib, p.ends))
    if (unite && usesNib(strokes, nib)) contours = unite(contours)
  }
  return contours
}

export function buildGlyph(ch, p, override) {
  /* a glyph Dylgjur has comes in as its outline until it is drawn over */
  if (!LETTERS[ch] && !override) {
    const g = dylgjurGlyph(ch)
    if (!g) return null
    override = { kind: 'outline', contours: g.contours, advance: g.advance }
  }
  const strokes = override?.kind === 'spline' ? override.strokes : skeletonFor(ch, p)
  let contours
  const w = pen(p)
  const nib = letterNib(p)
  if (override?.kind === 'outline') {
    contours = override.contours
  } else {
    /* A PATH CLOSED WITH THE PEN in a stroke letter is an outline and fills (plan 91 12.15, audit 2026-12-03): its first
       knot carries `fill`, and it is drawn as its own points, never swept as a ring */
    /* A LETTER OF PATHS AND SHAPES (plan 108 W4, `mixed`): a path is inked only while its first knot carries `ink`
       (and the letter's Ink is not off, `inkOff`); a path Ink is not on is a bare line, drawn and never swept */
    const bareOf = (s) => !s.knots[0]?.fill && !!override?.mixed && (!!override.inkOff || !s.knots[0]?.ink)
    const swept = strokes.filter((s) => !s.knots[0]?.fill && !bareOf(s))
    const filled = strokes.filter((s) => s.knots[0]?.fill).map((s) => s.knots.map(({ x, y, hin, hout }) => ({ x, y, hin: hin ?? null, hout: hout ?? null })))
    const bare = strokes.filter(bareOf).map((s) => s.knots.map(({ x, y, hin, hout }, i) => ({ x, y, hin: hin ?? null, hout: hout ?? null, ...(i === 0 && { open: true }) })))
    contours = sweepStrokes(swept, p)
    if (filled.length || bare.length) contours = [...contours, ...filled, ...bare]
    /* slant: skew x by y */
    const sk = Math.tan((p.slant * Math.PI) / 180)
    if (sk) contours = contours.map((c) => c.map((n) => mapNode(n, (q) => ({ x: q.x + q.y * sk, y: q.y }))))
  }
  /* place the ink at the left side-bearing */
  const [x0, x1] = bounds(contours)
  /* the letter's own side-bearings (plan 87 3.2, `sbL` and `sbR` from its own values) over the font's; a drawn outline
     keeps its own place and advance unless the letter holds its own */
  const out = override?.kind === 'outline', inked = Number.isFinite(x0)
  /* a stroke letter drawn from Dylgjur carries Dylgjur's spacing over the font's side-bearing (letters.js `sb`) */
  const sb = !out && LETTERS[ch] ? LETTERS[ch](p).sb : null
  const sbL = p.sbL ?? p.sidebearing + (sb?.[0] ?? 0), sbR = p.sbR ?? p.sidebearing + (sb?.[1] ?? 0)
  /* a centre line edited on its points keeps the place it was edited in (`shift`), so a drag never moves the rest of
     the letter; the letter's own left side-bearing still sets it */
  const kept = override?.kind === 'spline' && override.shift != null && p.sbL == null ? override.shift : null
  const shift = !inked ? 0 : out ? (p.sbL != null ? p.sbL - x0 : 0) : kept ?? sbL - x0
  if (shift) contours = contours.map((c) => c.map((n) => mapNode(n, (q) => ({ x: q.x + shift, y: q.y }))))
  /* a glyph with no ink yet takes the font's side-bearings round its empty box (12.13), never 0 and a fixed width */
  if (!inked) {
    const l = p.sbL ?? p.sidebearing, r = p.sbR ?? p.sidebearing
    return { advance: Math.round(l + boxInk(p) + r), lsb: Math.round(l), rsb: Math.round(r), contours, strokes: out ? null : strokes, sections: out ? null : [], skeletonShift: 0, d: '', empty: true }
  }
  const lsb = x0 + shift, ink = x1 - x0
  /* a centre line edited on its points keeps its advance too (`advance`, audit 2026-12-03): a path drawn past the box, or
     an Option press, never moves the advance (443 went to 982, and to 442); the letter's own right side-bearing still sets it */
  const keptAdv = kept != null && override.advance != null && p.sbR == null ? override.advance : null
  const advance = out ? (p.sbR != null ? Math.round(lsb + ink + p.sbR) : p.sbL != null ? Math.round(override.advance + shift) : override.advance) : keptAdv ?? Math.round(lsb + ink + sbR)
  return {
    advance,
    lsb: Math.round(lsb),
    rsb: Math.round(advance - lsb - ink),
    contours,
    strokes: override?.kind === 'outline' ? null : strokes,
    sections: override?.kind === 'outline' ? null : strokes.map((st) => crossSections(st, w, nib)),
    skeletonShift: shift,
    /* the ink: an open path (its first node `open`, glyph.js) is a line and fills nothing (plan 91 12.15) */
    d: contours.filter((c) => !c[0]?.open).map(contourToD).join(''),
  }
}

/* Empty-box metrics for a character the engine cannot draw. */
const boxInk = (p) => Math.round(p.xHeight * 0.6)
export const boxAdvance = (p) => Math.round(boxInk(p) + 2 * p.sidebearing)
/* a glyph with nothing yet, as buildGlyph gives one emptied: its box between the font's side-bearings */
export const emptyGlyph = (p) => buildGlyph('', p, { kind: 'outline', contours: [], advance: 0 })

/* THE CENTRE LINE AS POINTS (plan 91 12.6): a stroke letter's lines in the glyph's own place (its slant and its shift to
   the side-bearing), each a contour of nodes with their handles, as the Editor edits an outline; a knot's own values
   (its width, nib, end, join, type) ride on its node, and an open line's first node carries `open` (glyph.js) */
export function centreLine(glyph, p) {
  const sk = Math.tan(((p.slant || 0) * Math.PI) / 180), dx = glyph.skeletonShift || 0
  const at = (q) => q && { x: q.x + q.y * sk + dx, y: q.y }
  return (glyph.strokes || []).map((st) => {
    const cubics = spiroCubics(st.knots, st.closed)
    const n = st.knots.length
    return st.knots.map((k, i) => {
      const { hin: _i, hout: _o, open: _p, ...own } = k
      const out = cubics[i], inc = st.closed ? cubics[(i - 1 + n) % n] : cubics[i - 1]
      return { ...own, ...at(k), hin: inc?.[2] ? at(inc[2]) : null, hout: out?.[1] ? at(out[1]) : null, ...(i === 0 && !st.closed && { open: true }) }
    })
  })
}
/* and back: the edited points as the letter's strokes, in skeleton units, every knot with its handles (null where the
   segment is straight), which makes the line a Bezier line the pen sweeps as drawn (stroke.js) */
export function strokesOf(contours, glyph, p) {
  const sk = Math.tan(((p.slant || 0) * Math.PI) / 180), dx = glyph?.skeletonShift || 0
  const back = (q) => q && { x: q.x - dx - q.y * sk, y: q.y }
  return contours.filter((c) => c.length).map((c) => ({
    closed: !c[0].open,
    knots: c.map(({ open: _, ...n }) => ({ ...n, ...back(n), hin: back(n.hin) ?? null, hout: back(n.hout) ?? null })),
  }))
}
export const spaceAdvance = (p) => Math.round(p.xHeight * 0.5)
