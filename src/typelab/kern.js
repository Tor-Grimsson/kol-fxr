/* KERNING (plan 105 2.2): the project's `kern`, a pair of characters to the units between them ({ 'AV': -40 }), over the
   letters' own side-bearings; the string's layout, the SVG, the Glyphs file and the OTF read it. A pair at 0 is no pair. */
export const pairKey = (a, b) => a + b
export const pairOf = (k) => [...k]
export function setKern(project, a, b, v) {
  const kern = { ...(project.kern || {}) }
  const n = Math.max(-500, Math.min(500, Math.round(Number(v) || 0)))
  if (n) kern[pairKey(a, b)] = n; else delete kern[pairKey(a, b)]
  return { ...project, kern }
}
/* the two pairs the item at index `i` stands in, as drawn: [left neighbour, it], [it, right neighbour] */
export function pairsAt(layout, i) {
  for (const l of layout.lines) {
    const at = l.items.findIndex((x) => x.i === i)
    if (at < 0) continue
    const ch = l.items[at].ch, prev = l.items[at - 1]?.ch, next = l.items[at + 1]?.ch
    return [prev && [prev, ch], next && [ch, next]].filter(Boolean)
  }
  return []
}
