/* A letter's recipe as text (plan 06, 4.2): regenerated from the engine.
 * Placeholder — shown and editable, not parsed yet (4.3 is TALK). */

const r = (v) => Math.round(v)
/* what a knot keeps of its own (plan 71: its nib, end and join), written after its type; nothing when it has none */
const own = (k) => {
  const o = [k.nib && `nib: { w: ${r(k.nib.w)}, h: ${r(k.nib.h)}, a: ${r(k.nib.a)}${k.nib.id ? `, id: "${k.nib.id}"` : ''} }`, k.end && `end: "${k.end}"`, k.join && `join: "${k.join}"`].filter(Boolean)
  return o.length ? `, { ${o.join(', ')} }` : ''
}

export function recipeFor(ch, p, g) {
  const L = [`glyph("${ch}", {`, '  units: 1000,', `  advance: ${g.advance},`, `  sidebearings: [${g.lsb}, ${g.rsb}],`, '  metrics: {',
    `    ascender: ${p.ascender},`, `    capHeight: ${p.capHeight},`, `    xHeight: ${p.xHeight},`, `    descender: ${p.descender},`, `    overshoot: ${p.overshoot}`, '  },', '']
  if (g.strokes) {
    L.push('  skeleton: [')
    g.strokes.forEach((st, s) => {
      L.push(`    spiro${st.closed ? '.closed' : ''}([`)
      st.knots.forEach((k, j) => L.push(`      [${r(k.x)}, ${r(k.y)}, "${k.type || 'g4'}"${own(k)}]${j < st.knots.length - 1 ? ',' : ''}`))
      L.push(`    ])${s < g.strokes.length - 1 ? ',' : ''}`)
    })
    L.push('  ],', '', p.nib ? `  nib: { w: ${r(p.nibW)}, h: ${r(p.nibH)}, a: ${r(p.nibA)} },` : `  pen: { weight: ${r(p.weight)}, contrast: ${+p.contrast.toFixed(2)} },`)
  } else {
    L.push(`  outline: ${g.contours.length} contours, ${g.contours.flat().length} nodes,  // drawn by hand`)
  }
  L.push(`  width: ${p.width.toFixed(2)},`, `  slant: ${p.slant}`, '});')
  return L.join('\n')
}
