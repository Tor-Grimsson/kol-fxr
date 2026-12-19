/* Lay a typed string out in font units: lines stack down from y = 0,
 * each item knows its character index in the string. */

import { buildGlyph, canDraw, boxAdvance, spaceAdvance } from './engine/index.js'

export const lineHeight = (p) => Math.round(p.ascender - p.descender + 240)

/* Parameters a character draws with: a lock freezes them; the letter's own values (plan 87 3.2: its side-bearings
 * `sbL` and `sbR`, and any Shape value it holds apart from the font's) go over either. */
export const paramsFor = (ch, params, locks, own = {}) => (own[ch] ? { ...(locks[ch] || params), ...own[ch] } : locks[ch] || params)

export function layoutText(text, params, locks = {}, overrides = {}, own = {}, kern = {}) {
  const lh = lineHeight(params)
  const lines = [{ y: 0, items: [], start: 0 }]
  let x = 0
  /* by code point (plan 91 12.13: a character past U+FFFF is two code units and laid out as two boxes); `i` stays the
     code unit index, so the caret and the string's slices hold */
  for (let i = 0; i < text.length; i += text.codePointAt(i) > 0xffff ? 2 : 1) {
    const ch = String.fromCodePoint(text.codePointAt(i))
    const line = lines[lines.length - 1]
    if (ch === '\n') {
      line.end = i
      lines.push({ y: -lines.length * lh, items: [], start: i + 1 })
      x = 0
      continue
    }
    const p = paramsFor(ch, params, locks, own)
    let item
    if (ch === ' ') item = { kind: 'space', advance: spaceAdvance(params) }
    else if (canDraw(ch) || overrides[ch]) {
      const glyph = buildGlyph(ch, p, overrides[ch])
      /* a glyph emptied of its shape shows its empty box (plan 91 12.13) */
      item = glyph.empty ? { kind: 'box', advance: glyph.advance } : { kind: 'glyph', glyph, advance: glyph.advance, params: p }
    } else item = { kind: 'box', advance: boxAdvance(params) }
    /* the pair's kerning (plan 105 2.2) moves this one, and all after it */
    const prev = line.items.at(-1)
    if (prev) x += kern[prev.ch + ch] ?? 0
    line.items.push({ ...item, i, ch, x, y: line.y })
    x += item.advance
  }
  lines[lines.length - 1].end = text.length
  lines.forEach((l) => { const it = l.items.at(-1); l.width = it ? it.x + it.advance : 0 })
  return { lines, lh }
}

/* Font-unit position of the caret before character index `ci`. */
export function caretAt(layout, ci) {
  for (const line of layout.lines) {
    if (ci < line.start || ci > line.end) continue
    const it = line.items.find((t) => t.i === ci)
    return { x: it ? it.x : line.width, y: line.y }
  }
  const last = layout.lines[layout.lines.length - 1]
  return { x: last.width, y: last.y }
}

export const findItem = (layout, ci) => {
  for (const l of layout.lines) for (const it of l.items) if (it.i === ci) return it
  return null
}

/* U+0068 for h */
export const unicode = (ch) => (ch ? `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}` : '—')
