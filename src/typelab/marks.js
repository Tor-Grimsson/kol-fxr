/* The base set of marks (plan 14, 5.2): punctuation, symbols and accents estimated for a design that was read from
 * its key letters (src/lab/analyse.js). Each mark is a rule over the read values, not a shape copied from a font:
 * the period is the i's dot on the baseline, the comma is that dot with a tail, dashes take the horizontal stroke,
 * accents sit over the x-height with the i's gap, brackets span descender to ascender.
 * This is the SANS base. Serif and blackletter bases, and figures, are plan 14, 5.5 (his ruling first).
 * ponytail: strokes end flat (a round terminal gets no round end yet) and overlapping parts are left overlapping,
 * as a drawn glyph is before Remove Overlap; add both when the estimates are in use. */

import { expandStroke as expandPen, signedArea, reverseContour } from './engine/stroke.js'
import { uniteNib } from './engine/index.js'
import { rectOf, polyOf, nibLine } from './figures.js'

const K = 0.5523
const outer = (c) => (signedArea(c) >= 0 ? c : reverseContour(c))
const inner = (c) => (signedArea(c) >= 0 ? reverseContour(c) : c)
const ellipseShape = (cx, cy, rx, ry) => outer([
  { x: cx + rx, y: cy, hin: { x: cx + rx, y: cy - ry * K }, hout: { x: cx + rx, y: cy + ry * K }, smooth: true },
  { x: cx, y: cy + ry, hin: { x: cx + rx * K, y: cy + ry }, hout: { x: cx - rx * K, y: cy + ry }, smooth: true },
  { x: cx - rx, y: cy, hin: { x: cx - rx, y: cy + ry * K }, hout: { x: cx - rx, y: cy - ry * K }, smooth: true },
  { x: cx, y: cy - ry, hin: { x: cx - rx * K, y: cy - ry }, hout: { x: cx + rx * K, y: cy - ry }, smooth: true },
])
const kn = (x, y, type = 'g4', w) => ({ x, y, type, ...(w !== undefined && { w }) })
const move = (cs, dx, dy) => cs.map((c) => c.map((n) => ({ ...n, x: n.x + dx, y: n.y + dy, ...(n.hin && { hin: { x: n.hin.x + dx, y: n.hin.y + dy } }), ...(n.hout && { hout: { x: n.hout.x + dx, y: n.hout.y + dy } }) })))
/* turn about (cx, cy) by half a turn: a comma becomes an opening quote */
const turn = (cs, cx, cy) => cs.map((c) => c.map((n) => ({ ...n, x: 2 * cx - n.x, y: 2 * cy - n.y, ...(n.hin && { hin: { x: 2 * cx - n.hin.x, y: 2 * cy - n.hin.y } }), ...(n.hout && { hout: { x: 2 * cx - n.hout.x, y: 2 * cy - n.hout.y } }) })))
const flipX = (cs, cx) => cs.map((c) => reverseContour(c.map((n) => ({ ...n, x: 2 * cx - n.x, ...(n.hin && { hin: { x: 2 * cx - n.hin.x, y: n.hin.y } }), ...(n.hout && { hout: { x: 2 * cx - n.hout.x, y: n.hout.y } }) }))))
const extent = (cs) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; cs.forEach((c) => c.forEach((n) => { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y) })); return { x0, x1, y0, y1 } }

/* the list: name, character, what it is read from, and its group */
export const MARKS = [
  ['period', '.', 'i', 'Punctuation'], ['comma', ',', 'i', 'Punctuation'], ['colon', ':', 'i', 'Punctuation'], ['semicolon', ';', 'i', 'Punctuation'],
  ['exclam', '!', 'l', 'Punctuation'], ['question', '?', 'o', 'Punctuation'], ['hyphen', '-', 'e', 'Punctuation'], ['endash', '–', 'e', 'Punctuation'], ['emdash', '—', 'e', 'Punctuation'],
  ['underscore', '_', 'e', 'Punctuation'], ['quotesingle', "'", 'l', 'Punctuation'], ['quotedbl', '"', 'l', 'Punctuation'],
  ['quoteleft', '‘', 'i', 'Punctuation'], ['quoteright', '’', 'i', 'Punctuation'], ['quotedblleft', '“', 'i', 'Punctuation'], ['quotedblright', '”', 'i', 'Punctuation'],
  ['quotesinglbase', '‚', 'i', 'Punctuation'], ['quotedblbase', '„', 'i', 'Punctuation'],
  ['parenleft', '(', 'o', 'Punctuation'], ['parenright', ')', 'o', 'Punctuation'], ['bracketleft', '[', 'l', 'Punctuation'], ['bracketright', ']', 'l', 'Punctuation'],
  ['braceleft', '{', 'o', 'Punctuation'], ['braceright', '}', 'o', 'Punctuation'], ['slash', '/', 'l', 'Punctuation'], ['backslash', '\\', 'l', 'Punctuation'], ['bar', '|', 'l', 'Punctuation'],
  ['bullet', '•', 'i', 'Symbols'], ['periodcentered', '·', 'i', 'Symbols'], ['asterisk', '*', 'e', 'Symbols'],
  ['plus', '+', 'e', 'Symbols'], ['minus', '−', 'e', 'Symbols'], ['equal', '=', 'e', 'Symbols'], ['multiply', '×', 'e', 'Symbols'], ['divide', '÷', 'e', 'Symbols'], ['less', '<', 'e', 'Symbols'], ['greater', '>', 'e', 'Symbols'],
  ['acute', '´', 'i', 'Marks'], ['grave', '`', 'i', 'Marks'], ['circumflex', 'ˆ', 'i', 'Marks'], ['caron', 'ˇ', 'i', 'Marks'], ['dieresis', '¨', 'i', 'Marks'], ['dotaccent', '˙', 'i', 'Marks'],
  ['tilde', '˜', 'e', 'Marks'], ['macron', '¯', 'e', 'Marks'], ['ring', '˚', 'o', 'Marks'], ['breve', '˘', 'o', 'Marks'], ['cedilla', '¸', 'e', 'Marks'], ['ogonek', '˛', 'e', 'Marks'],
]

/* Build one mark for design d (analyse's result). upm scales the dashes' lengths. Returns { name, char, contours, advance }. */
export function buildMark(name, d, upm = 1000, base = d.base || 'sans') {
  const { xHeight: xh, capHeight: cap, ascender: asc, descender: desc } = d.metrics
  /* with the letter's nib (plan 71, `d.nib`): every stroke is the nib's, a straight part the nib's stroke down its
     middle (figures.js), a round part (a dot, the bullet) a short stroke of the nib across its middle, so its outline is
     the nib's own; without one, the read pen and the drawn shapes as before */
  const nib = d.nib ?? null
  const expandStroke = (st, width) => expandPen(st, width, nib)
  const rect = rectOf(nib), poly = polyOf(nib)
  const ellipse = nib ? (cx, cy, rx, ry) => nibLine([cx, cy - ry / 2], [cx, cy + ry / 2], nib) : ellipseShape
  const S = d.stem, T = d.thin
  const T2 = T + (S - T) * 0.5 /* a diagonal or a light vertical */
  const serif = base === 'serif', black = base === 'blackletter'
  /* dashes and maths: the horizontal stroke, never a hairline in a sans; a serif's dash IS its thin stroke */
  const hbar = serif ? Math.max(T, 1) : Math.max(T, S * 0.55)
  const sb = Math.max(d.sbRound, S * 0.25), sbS = Math.max(d.sbStraight, S * 0.3)
  const pen = ([, ty]) => T + (S - T) * Math.abs(ty)
  const dw = d.dot.w, dh = d.dot.h
  const dd = (dw + dh) / 2
  /* the dot: the i's own in a sans; always a ball in a serif; a diamond (the square turned) in a blackletter */
  const dot = (cx, y0, k = 1) => (black ? poly([[cx, y0], [cx + (dd * k) / 2, y0 + (dd * k) / 2], [cx, y0 + dd * k], [cx - (dd * k) / 2, y0 + (dd * k) / 2]])
    : serif ? ellipse(cx, y0 + (dd * k) / 2, (dd * k) / 2, (dd * k) / 2)
    : d.dot.round ? ellipse(cx, y0 + (dh * k) / 2, (dw * k) / 2, (dh * k) / 2) : rect(cx - (dw * k) / 2, y0, cx + (dw * k) / 2, y0 + dh * k))
  /* a stroke of the read pen; on a round design each end gets a half circle of its own width (plan 15, 1.1) */
  const stroke = (knots, width = pen, capW) => {
    const out = expandStroke({ closed: false, knots }, width)
    if (d.terminal !== 'round' || black || nib) return out
    const a = knots[0], b = knots[knots.length - 1]
    return [...out, ...[a, b].map((k) => { const r = (k.w ?? capW ?? T) / 2; return ellipse(k.x, k.y, r, r) })]
  }
  /* the comma: the dot, and a tail that leaves its right side and thins down to the left. A serif's is a teardrop
   * (a longer, finer tail from the ball); a blackletter's is the diamond with a hairline pulled from its foot. */
  const comma = (cx, y0) => (black
    ? [dot(cx, y0), ...expandStroke({ closed: false, knots: [kn(cx + dd * 0.1, y0 + dd * 0.2, 'corner', T * 1.2), kn(cx - dd * 0.45, y0 - dd * 0.85, 'corner', Math.max(T * 0.7, 2))] }, pen)]
    : serif
      ? [dot(cx, y0), ...expandStroke({ closed: false, knots: [kn(cx + dd * 0.2, y0 + dd * 0.5, 'open', dd * 0.6), kn(cx + dd * 0.22, y0 - dd * 0.2, 'g4', dd * 0.42), kn(cx - dd * 0.35, y0 - dd * 1.15, 'open_end', Math.max(T * 0.45, 2))] }, pen)]
      : [dot(cx, y0), ...expandStroke({ closed: false, knots: [kn(cx + dw * 0.14, y0 + dh * 0.42, 'open', dw * 0.7), kn(cx + dw * 0.12, y0 - dh * 0.25, 'g4', dw * 0.5), kn(cx - dw * 0.3, y0 - dh * 0.95, 'open_end', Math.max(T * 0.5, dw * 0.16))] }, pen)])
  /* a dash: level in a sans and a serif; a blackletter's rises to the right, the way its pen is held */
  const dash = (x0, x1, y) => { const rise = black ? (x1 - x0) * 0.22 : 0; return poly([[x0, y - hbar / 2], [x1, y - hbar / 2 + rise], [x1, y + hbar / 2 + rise], [x0, y + hbar / 2]]) }
  const top = cap + (asc - cap) * 0.45, bot = desc * 0.72 /* brackets: a little over the capitals, most of the descender */
  const mid = cap / 2 /* maths sits on the capitals' middle */
  const gap = Math.max(d.dot.gap, T * 0.5)
  const ay0 = xh + gap, ah = Math.max(dh, (asc - xh - gap) * 0.62), ay1 = ay0 + ah /* the accent band over the x-height */
  /* an accent's strokes never outgrow its band: on a very heavy design they are held to a share of its height */
  const aS = Math.min(S * 0.8, ah * 0.42), aT = Math.min(T, ah * 0.3), aT2 = Math.min(T2, ah * 0.36)
  const upper = (cs, y) => move(cs, 0, y)
  const chevron = (x0, y0, x1, y1, w) => expandStroke({ closed: false, knots: [kn(x0, y0, 'corner'), kn((x0 + x1) / 2, y1, 'corner'), kn(x1, y0, 'corner')] }, () => w)

  let cs
  let sbL = sb, sbR = sb
  switch (name) {
    case 'period': cs = [dot(0, 0)]; break
    case 'comma': case 'quotesinglbase': cs = comma(0, 0); break
    case 'quotedblbase': cs = [...comma(0, 0), ...move(comma(0, 0), dw * 1.45, 0)]; break
    case 'colon': cs = [dot(0, 0), dot(0, xh - dh)]; break
    case 'semicolon': cs = [...comma(0, 0), dot(0, xh - dh)]; break
    case 'quoteright': cs = upper(comma(0, 0), cap - dh); break
    case 'quoteleft': cs = turn(upper(comma(0, 0), cap - dh), 0, cap - dh * 0.75); break
    case 'quotedblright': { const q = upper(comma(0, 0), cap - dh); cs = [...q, ...move(q, dw * 1.45, 0)]; break }
    case 'quotedblleft': { const q = turn(upper(comma(0, 0), cap - dh), 0, cap - dh * 0.75); cs = [...q, ...move(q, dw * 1.45, 0)]; break }
    case 'quotesingle': { const f = serif ? Math.max(T * 0.3, 1) : S * 0.32; cs = [poly([[-f, cap - xh * 0.42], [f, cap - xh * 0.42], [S * 0.5, cap], [-S * 0.5, cap]])]; break }
    case 'quotedbl': { const f = serif ? Math.max(T * 0.3, 1) : S * 0.32; const q = [poly([[-f, cap - xh * 0.42], [f, cap - xh * 0.42], [S * 0.5, cap], [-S * 0.5, cap]])]; cs = [...q, ...move(q, S * 1.9, 0)]; break }
    case 'exclam': { const f = serif || black ? Math.max(T * 0.3, 1) : S * 0.36, y = (black || serif ? dd : dh) + Math.max(gap, S * 0.5); cs = [dot(0, 0), poly([[-f, y], [f, y], [d.capStem * 0.52, cap], [-d.capStem * 0.52, cap]])]; sbL = sbR = sbS; break }
    case 'question': {
      const w = xh * 0.62, y = dh + Math.max(gap, S * 0.5)
      cs = [dot(w * 0.5, 0), ...stroke([kn(0, cap * 0.74, 'open'), kn(w * 0.5, cap + d.overshoot - T / 2), kn(w, cap * 0.74), kn(w * 0.5, cap * 0.44, 'left'), kn(w * 0.5, y, 'open_end')], pen, S)]
      break
    }
    case 'hyphen': cs = [dash(0, xh * 0.52, xh * 0.48)]; break
    case 'endash': cs = [dash(0, upm * 0.5 - 2 * sb, xh * 0.48)]; break
    case 'emdash': cs = [dash(0, upm - 2 * sb * 0.5, xh * 0.48)]; sbL = sbR = sb * 0.5; break
    case 'underscore': cs = [rect(0, desc * 0.42 - hbar, upm * 0.5, desc * 0.42)]; sbL = sbR = 0; break
    case 'parenleft': case 'parenright': {
      const dep = xh * 0.3
      /* a blackletter's parenthesis is two straight strokes meeting at a point */
      cs = black ? expandStroke({ closed: false, knots: [kn(dep, top, 'corner'), kn(0, (top + bot) / 2, 'corner'), kn(dep, bot, 'corner')] }, () => T2)
        : stroke([kn(dep, top, 'open', T), kn(0, (top + bot) / 2, 'g4', S * 0.9), kn(dep, bot, 'open_end', T)])
      if (name === 'parenright') cs = flipX(cs, dep / 2)
      break
    }
    case 'bracketleft': case 'bracketright': {
      const arm = xh * 0.28, v = S * 0.8
      const at = serif ? Math.max(T, 1) : hbar
      cs = [rect(0, bot, v, top), rect(v, top - at, v + arm, top), rect(v, bot, v + arm, bot + at)]
      if (name === 'bracketright') cs = flipX(cs, (v + arm) / 2)
      sbL = sbR = sbS
      break
    }
    case 'braceleft': case 'braceright': {
      const w = xh * 0.42, h = top - bot, m = (top + bot) / 2
      cs = stroke([kn(w, top, 'open', T), kn(w * 0.5, top - h * 0.1), kn(w * 0.5, m + h * 0.12), kn(0, m, 'corner', T), kn(w * 0.5, m - h * 0.12), kn(w * 0.5, bot + h * 0.1), kn(w, bot, 'open_end', T)])
      if (name === 'braceright') cs = flipX(cs, w / 2)
      break
    }
    case 'slash': case 'backslash': {
      const w = xh * 0.62
      cs = [poly([[0, bot], [T2 * 1.12, bot], [w + T2 * 1.12, top], [w, top]])]
      if (name === 'backslash') cs = flipX(cs, (w + T2 * 1.12) / 2)
      sbL = sbR = sb * 0.4
      break
    }
    case 'bar': cs = [rect(0, desc, S * 0.8, asc)]; sbL = sbR = sbS; break
    case 'bullet': { const r = xh * 0.2; cs = [ellipse(r, xh / 2, r, r)]; break }
    case 'periodcentered': cs = [dot(0, xh / 2 - dh / 2)]; break
    case 'asterisk': {
      const r = xh * 0.27, cy = cap - r, w = T2
      cs = [0, 60, 120].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return poly([[-r, -w / 2], [r, -w / 2], [r, w / 2], [-r, w / 2]].map(([x, y]) => [x * c - y * s, cy + x * s + y * c])) })
      break
    }
    case 'plus': { const r = xh * 0.48; cs = [rect(-r, mid - hbar / 2, r, mid + hbar / 2), rect(-hbar / 2, mid - r, hbar / 2, mid + r)]; break }
    case 'minus': { const r = xh * 0.48; cs = [rect(-r, mid - hbar / 2, r, mid + hbar / 2)]; break }
    case 'equal': { const r = xh * 0.48, g = Math.max(hbar * 1.3, xh * 0.16); cs = [rect(-r, mid + g / 2, r, mid + g / 2 + hbar), rect(-r, mid - g / 2 - hbar, r, mid - g / 2)]; break }
    case 'multiply': { const r = xh * 0.42, w = hbar; cs = [45, 135].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return poly([[-r * 1.2, -w / 2], [r * 1.2, -w / 2], [r * 1.2, w / 2], [-r * 1.2, w / 2]].map(([x, y]) => [x * c - y * s, mid + x * s + y * c])) }); break }
    case 'divide': { const r = xh * 0.48, k = 0.8; cs = [rect(-r, mid - hbar / 2, r, mid + hbar / 2), dot(0, mid + hbar / 2 + gap * 0.9 + 0, k), dot(0, mid - hbar / 2 - gap * 0.9 - dh * k, k)]; break }
    case 'less': case 'greater': {
      const r = xh * 0.46
      cs = expandStroke({ closed: false, knots: [kn(r, mid + r * 0.85, 'corner'), kn(-r, mid, 'corner'), kn(r, mid - r * 0.85, 'corner')] }, () => hbar)
      if (name === 'greater') cs = flipX(cs, 0)
      break
    }
    case 'acute': case 'grave': {
      const w = ah * 0.62 + S * 0.5
      cs = [poly([[0, ay0], [T * 0.9, ay0], [w, ay1], [w - S * 1.05, ay1]])]
      if (name === 'grave') cs = flipX(cs, w / 2)
      break
    }
    case 'circumflex': cs = chevron(0, ay0, xh * 0.62, ay1, aT2); break
    case 'caron': cs = chevron(0, ay1, xh * 0.62, ay0, aT2); break
    case 'dieresis': cs = [dot(0, ay0, 0.9), dot(Math.max(dw * 1.7, xh * 0.42), ay0, 0.9)]; break
    case 'dotaccent': cs = [dot(0, ay0)]; break
    case 'macron': cs = [rect(0, ay0 + (ah - hbar) * 0.3, xh * 0.56, ay0 + (ah - hbar) * 0.3 + hbar)]; break
    case 'tilde': { const w = xh * 0.72; cs = stroke([kn(0, ay0 + ah * 0.25, 'open', aT), kn(w * 0.27, ay0 + ah * 0.75, 'g4', aS), kn(w * 0.73, ay0 + ah * 0.25, 'g4', aS), kn(w, ay0 + ah * 0.75, 'open_end', aT)]); break }
    case 'ring': { const r = Math.max(ah * 0.5, T2 * 1.6), w = Math.min(T2 * 0.9, r * 0.45); cs = nib ? expandStroke({ closed: true, knots: [0, 90, 180, 270].map((a) => kn(r + (r - w / 2) * Math.cos((a * Math.PI) / 180), ay0 + r + (r - w / 2) * Math.sin((a * Math.PI) / 180))) }, () => w) : [ellipse(r, ay0 + r, r, r), inner(ellipse(r, ay0 + r, r - w, r - w))]; break }
    case 'breve': { const w = xh * 0.56; cs = stroke([kn(0, ay1, 'open', aT), kn(w / 2, ay0 + aT2 / 2, 'g4', aT2), kn(w, ay1, 'open_end', aT)]); break }
    case 'cedilla': { const h = -desc * 0.72, w = xh * 0.3; cs = stroke([kn(w * 0.35, 0, 'open', T), kn(w * 0.85, -h * 0.45, 'g4', T2), kn(0, -h, 'open_end', T)]); break }
    case 'ogonek': { const h = -desc * 0.72, w = xh * 0.3; cs = stroke([kn(w * 0.7, 0, 'open', T2), kn(0, -h * 0.55, 'g4', T2), kn(w, -h, 'open_end', T)]); break }
    default: return null
  }
  if (nib) cs = uniteNib(cs)
  /* accents stand ON their line whatever their stroke's thickness: the ones above sit on the gap over the x-height,
   * the ones below hang from the baseline */
  const grp = MARKS.find((m) => m[0] === name)[3]
  if (grp === 'Marks') { const b = extent(cs); cs = name === 'cedilla' || name === 'ogonek' ? move(cs, 0, -b.y1) : move(cs, 0, ay0 - b.y0) }
  /* an upright design's marks are upright; a slanted one's lean with it */
  if (d.slant) { const k = Math.tan((d.slant * Math.PI) / 180); cs = cs.map((c) => c.map((n) => ({ ...n, x: n.x + n.y * k, ...(n.hin && { hin: { x: n.hin.x + n.hin.y * k, y: n.hin.y } }), ...(n.hout && { hout: { x: n.hout.x + n.hout.y * k, y: n.hout.y } }) }))) }
  /* place the ink at the left side-bearing, whole units */
  const e = extent(cs)
  const r = (v) => Math.round(v)
  const placed = move(cs, sbL - e.x0, 0).map((c) => c.map((n) => ({ x: r(n.x), y: r(n.y), ...(n.smooth && { smooth: true }), ...(n.hin && { hin: { x: r(n.hin.x), y: r(n.hin.y) } }), ...(n.hout && { hout: { x: r(n.hout.x), y: r(n.hout.y) } }) })))
  const entry = MARKS.find((m) => m[0] === name)
  return { name, char: entry[1], from: entry[2], group: entry[3], base, contours: placed, advance: r(sbL + (e.x1 - e.x0) + sbR) }
}

export const buildMarks = (d, upm = 1000, base = d.base || 'sans') => MARKS.map(([name]) => buildMark(name, d, upm, base))

/* node src/lab/marks.js [file.glyphs ...]: every mark builds for the engine's letters and for each file, inside its band */
if (globalThis.process?.argv[1]?.endsWith('marks.js')) {
  const { analyse } = await import('./analyse.js')
  const { buildGlyph, DRAWABLE } = await import('./engine/index.js')
  const { defaults } = await import('./params.js')
  const fs = await import('node:fs'); const path = await import('node:path')
  const { readGlyphsText, readGlyphsPackage } = await import('./glyphsFile.js')
  const sets = []
  const p = defaults()
  sets.push(['engine letters', Object.fromEntries(DRAWABLE().map((c) => { const g = buildGlyph(c, p); return [c, { contours: g.contours, advance: g.advance }] })), p, 1000])
  for (const f of globalThis.process.argv.slice(2)) {
    const font = f.endsWith('.glyphspackage')
      ? readGlyphsPackage(fs.readFileSync(path.join(f, 'fontinfo.plist'), 'utf8'), fs.readdirSync(path.join(f, 'glyphs')).filter((x) => x.endsWith('.glyph')).map((x) => fs.readFileSync(path.join(f, 'glyphs', x), 'utf8')))
      : readGlyphsText(fs.readFileSync(f, 'utf8'))
    sets.push([path.basename(f), Object.fromEntries(font.glyphs.filter((g) => g.char && g.contours.length).map((g) => [g.char, g])), font.master.metrics, font.upm])
  }
  let failed = 0
  for (const [label, glyphs, metrics, upm] of sets) {
    const d = analyse(glyphs, metrics)
    for (const base of ['sans', 'serif', 'blackletter']) {
      const bad = []
      const built = {}
      for (const [name] of MARKS) {
        try {
          const m = buildMark(name, d, upm, base)
          built[name] = m
          const e = extent(m.contours)
          const nums = m.contours.flatMap((c) => c.flatMap((n) => [n.x, n.y, n.hin?.x, n.hin?.y, n.hout?.x, n.hout?.y].filter((v) => v !== undefined)))
          if (!m.contours.length || m.contours.some((c) => c.length < 3)) throw new Error('no outline')
          if (!nums.every(Number.isFinite)) throw new Error('a coordinate is not a number')
          if (!(m.advance > 0)) throw new Error('no advance')
          if (name === 'period' && !(e.y1 <= Math.max(d.dot.h, d.dot.w) * 1.15 + 1 && e.y0 >= -1)) throw new Error(`period spans ${e.y0} to ${e.y1}`)
          if (m.group === 'Marks' && name !== 'cedilla' && name !== 'ogonek' && !(e.y0 >= metrics.xHeight)) throw new Error(`sits at ${e.y0}, under the x-height ${metrics.xHeight}`)
          if ((name === 'cedilla' || name === 'ogonek') && !(e.y1 <= 1 + d.thin)) throw new Error(`reaches up to ${e.y1}`)
          if (/^(paren|bracket|brace)/.test(name) && !(e.y1 - e.y0 >= metrics.capHeight)) throw new Error(`spans ${e.y1 - e.y0}, less than the cap height`)
          if (/dash|hyphen|minus/.test(name) && !(e.y1 - e.y0 >= d.thin - 1)) throw new Error('thinner than the horizontal stroke')
        } catch (err) { bad.push(`${name}: ${err.message}`) }
      }
      /* the bases' own rules (plan 15, 2.2 and 2.3) */
      try {
        const pe = extent(built.period.contours), hy = built.hyphen.contours[0]
        if (base === 'serif') {
          const ball = extent([built.comma.contours[0]])
          if (Math.abs((ball.x1 - ball.x0) - (pe.x1 - pe.x0)) > (pe.x1 - pe.x0) * 0.05 + 1) throw new Error('serif: the comma\'s ball is not the period\'s width')
          const he = extent([hy]); if (Math.abs((he.y1 - he.y0) - Math.max(d.thin, 1)) > 1) throw new Error(`serif: the hyphen is ${he.y1 - he.y0} thick, the thin stroke is ${d.thin}`)
        }
        if (base === 'blackletter') {
          const p0 = built.period.contours[0]
          if (p0.length !== 4 || p0.some((n) => n.hin || n.hout)) throw new Error('blackletter: the period is not 4 corners')
          if (Math.abs((pe.x1 - pe.x0) - (pe.y1 - pe.y0)) > 2) throw new Error('blackletter: the period is not as wide as it is tall')
          const left = hy.reduce((a, n) => (n.x < a.x ? n : a)), right = hy.reduce((a, n) => (n.x > a.x ? n : a))
          const ly = Math.min(...hy.filter((n) => Math.abs(n.x - left.x) < 2).map((n) => n.y)), ry = Math.min(...hy.filter((n) => Math.abs(n.x - right.x) < 2).map((n) => n.y))
          if (!(ry > ly)) throw new Error('blackletter: the hyphen does not rise to the right')
        }
      } catch (err) { bad.push(err.message) }
      failed += bad.length
      console.log(`${label}, ${base}${base === d.base ? ' (read)' : ''}: ${MARKS.length - bad.length} of ${MARKS.length} marks build${bad.length ? '; ' + bad.join('; ') : ''}`)
    }
    /* round ends: a round design's open strokes gain two contours each, a flat one's none (plan 15, 1.1) */
    const flatD = { ...d, terminal: 'flat' }, roundD = { ...d, terminal: 'round' }
    for (const name of ['parenleft', 'question', 'tilde', 'breve', 'cedilla', 'ogonek']) {
      const extra = buildMark(name, roundD, upm, 'sans').contours.length - buildMark(name, flatD, upm, 'sans').contours.length
      if (extra !== 2) { failed++; console.log(`${label}: ${name} gains ${extra} contours when round, not 2`) }
    }
  }
  console.log(failed ? `${failed} failed` : 'marks ok')
  if (failed) globalThis.process.exit(1)
}
