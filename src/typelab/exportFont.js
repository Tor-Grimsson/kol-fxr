/* A FONT FILE (plan 105 2.1): the project's glyphs as an OpenType font with PostScript outlines (.otf), built by
   opentype.js; the kerning (its writer has none) as a GPOS table written here and packed in with the rest.
   Loaded only when asked (TypeScreen.jsx), so opentype.js's writer is not in the screen's load. */
import opentype from 'opentype.js'
import { isOpen } from './glyph.js'
import { pairOf } from './kern.js'

const r = Math.round
function pathOf(contours) {
  const path = new opentype.Path()
  for (const c of contours) {
    if (isOpen(c) || c.length < 2) continue
    path.moveTo(r(c[0].x), r(c[0].y))
    c.forEach((a, i) => {
      const b = c[(i + 1) % c.length], last = i === c.length - 1
      if (a.hout || b.hin) { const p = a.hout || a, q = b.hin || b; path.curveTo(r(p.x), r(p.y), r(q.x), r(q.y), r(b.x), r(b.y)) } else if (!last) path.lineTo(r(b.x), r(b.y))
    })
    path.close()
  }
  return path
}
const boxPath = (w, h) => pathOf([[{ x: 50, y: 0 }, { x: w - 50, y: 0 }, { x: w - 50, y: h }, { x: 50, y: h }], [{ x: 90, y: 40 }, { x: 90, y: h - 40 }, { x: w - 90, y: h - 40 }, { x: w - 90, y: 40 }]])
/* a PostScript name: ASCII, no space and none of its brackets, 63 at most with the style */
export const psName = (s) => (s.normalize('NFKD').replace(/[^\x21-\x7e]|[[\](){}<>/%]/g, '').slice(0, 50) || 'Untitled')

/* GPOS: one feature, `kern`, one lookup of pairs by glyph (PairPos format 1), for every script */
export function gposTable(pairs) {
  const byFirst = new Map()
  for (const [a, b, v] of pairs) byFirst.set(a, [...(byFirst.get(a) || []), [b, v]])
  const firsts = [...byFirst.keys()].sort((x, y) => x - y)
  const out = []
  const u16 = (...vs) => vs.forEach((v) => out.push((v >> 8) & 255, v & 255))
  const tag = (s) => out.push(...[...s].map((c) => c.charCodeAt(0)))
  u16(1, 0, 10, 42, 56)                                                   // header: scripts at 10, features at 42, lookups at 56
  u16(2); tag('DFLT'); u16(14); tag('latn'); u16(14)                      // 10: both scripts share one table (at 24)
  u16(4, 0)                                                               // 24: its default language system at 28
  u16(0, 0xffff, 1, 0); u16(0, 0, 0)                                      // 28: feature 0, then padding to 42
  u16(1); tag('kern'); u16(8); u16(0, 1, 0)                               // 42: the kern feature, lookup 0
  u16(1, 4)                                                               // 56: one lookup at 60
  u16(2, 0, 1, 8)                                                         // 60: pair adjustment, its subtable at 68
  const sets = firsts.map((f) => byFirst.get(f).sort((x, y) => x[0] - y[0]))
  const cover = 10 + firsts.length * 2
  let at = cover + 4 + firsts.length * 2
  u16(1, cover, 4, 0, firsts.length)                                      // XAdvance of the first glyph only
  for (const s of sets) { u16(at); at += 2 + s.length * 4 }
  if (at > 0xffff) throw new Error('Too many kerning pairs for one font')
  u16(1, firsts.length, ...firsts)
  for (const s of sets) { u16(s.length); for (const [b, v] of s) u16(b, v) }
  return Uint8Array.from(out)
}

/* a font file with one more table: every table laid out again, its checksums with it */
export function withTable(buffer, name, data) {
  const src = new DataView(buffer), n = src.getUint16(4)
  const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0)) >>> 0)) >>> 0; return s }
  const tables = Array.from({ length: n }, (_, i) => {
    const at = 12 + i * 16
    return [String.fromCharCode(...new Uint8Array(buffer, at, 4)), new Uint8Array(buffer.slice(src.getUint32(at + 8), src.getUint32(at + 8) + src.getUint32(at + 12)))]
  }).concat([[name, data]]).sort((a, b) => (a[0] < b[0] ? -1 : 1))
  const size = 12 + tables.length * 16 + tables.reduce((s, [, b]) => s + ((b.length + 3) & ~3), 0)
  const out = new Uint8Array(size), dv = new DataView(out.buffer)
  const pow = Math.floor(Math.log2(tables.length))
  dv.setUint32(0, src.getUint32(0)); dv.setUint16(4, tables.length); dv.setUint16(6, 16 << pow); dv.setUint16(8, pow); dv.setUint16(10, tables.length * 16 - (16 << pow))
  let at = 12 + tables.length * 16, head = 0
  tables.forEach(([t, b], i) => {
    if (t === 'head') { b.fill(0, 8, 12); head = at }
    out.set([...t].map((c) => c.charCodeAt(0)), 12 + i * 16)
    dv.setUint32(16 + i * 16, sum(b)); dv.setUint32(20 + i * 16, at); dv.setUint32(24 + i * 16, b.length)
    out.set(b, at); at += (b.length + 3) & ~3
  })
  dv.setUint32(head + 8, (0xb1b0afba - sum(out)) >>> 0)
  return out.buffer
}

/* glyphs: [{ name, char, advance, contours }]; kern: the project's pairs; returns the .otf's bytes */
export function fontToOTF({ family, metrics, glyphs, space, kern = {} }) {
  const name = family.trim() || 'Untitled'
  const list = glyphs.filter((g) => g.char && g.char !== ' ')
  const seen = new Set(['.notdef', 'space'])
  const unique = (g) => { let s = g.name || `uni${g.char.codePointAt(0).toString(16)}`; while (seen.has(s)) s += '.1'; seen.add(s); return s }
  const font = new opentype.Font({
    familyName: name, styleName: 'Regular', postScriptName: `${psName(name)}-Regular`, fullName: name, version: 'Version 1.000',
    unitsPerEm: 1000, ascender: r(metrics.ascender), descender: r(metrics.descender), weightClass: 400,
    glyphs: [
      new opentype.Glyph({ name: '.notdef', advanceWidth: 600, path: boxPath(600, r(metrics.capHeight)) }),
      new opentype.Glyph({ name: 'space', unicode: 32, advanceWidth: r(space), path: new opentype.Path() }),
      ...list.map((g) => new opentype.Glyph({ name: unique(g), unicode: g.char.codePointAt(0), advanceWidth: Math.max(0, r(g.advance)), path: pathOf(g.contours) })),
    ],
  })
  const id = new Map([[' ', 1], ...list.map((g, i) => [g.char, i + 2])])
  const pairs = Object.entries(kern).map(([k, v]) => { const [a, b] = pairOf(k); return [id.get(a), id.get(b), v] }).filter(([a, b, v]) => a && b && v)
  const bytes = font.toArrayBuffer()
  return pairs.length ? withTable(bytes, 'GPOS', gposTable(pairs)) : bytes
}
