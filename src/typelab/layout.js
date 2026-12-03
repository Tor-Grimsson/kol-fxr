/* Lay a typed string out in font units: lines stack down from y = 0,
 * each item knows its character index in the string. */

import { buildGlyph, canDraw, boxAdvance, spaceAdvance } from './engine/index.js'

export const lineHeight = (p) => Math.round(p.ascender - p.descender + 240)

/* Parameters a character draws with: a lock freezes them; the letter's own values (plan 87 3.2: its side-bearings
 * `sbL` and `sbR`, and any Shape value it holds apart from the font's) go over either. */
export const paramsFor = (ch, params, locks, own = {}) => (own[ch] ? { ...(locks[ch] || params), ...own[ch] } : locks[ch] || params)

export function layoutText(text, params, locks = {}, overrides = {}, own = {}) {
  const lh = lineHeight(params)
  const lines = [{ y: 0, items: [], start: 0 }]
  let x = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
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
      item = { kind: 'glyph', glyph, advance: glyph.advance, params: p }
    } else item = { kind: 'box', advance: boxAdvance(params) }
    line.items.push({ ...item, i, ch, x, y: line.y })
    x += item.advance
  }
  lines[lines.length - 1].end = text.length
  lines.forEach((l) => { l.width = l.items.reduce((a, it) => a + it.advance, 0) })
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
