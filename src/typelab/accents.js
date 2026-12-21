/* Accented letters (plan 15, 4.1): a letter's outline and an estimated mark placed on it. A mark above is centred
 * on the letter's ink and stands the read gap over the letter's top (the x-height for a lowercase, the cap height
 * for a capital, the ascender for a tall one); the cedilla and the ogonek hang under it. í, ì, î and ï use the i
 * without its dot. Only letters the font has are composed. */

const COMBINING = { '́': 'acute', '̀': 'grave', '̂': 'circumflex', '̈': 'dieresis', '̃': 'tilde', '̊': 'ring', '̄': 'macron', '̆': 'breve', '̌': 'caron', '̇': 'dotaccent', '̧': 'cedilla', '̨': 'ogonek' }
const LOWER = 'áàâäãåāăéèêëēěíìîïīóòôöõōúùûüūůýÿćčçńñňśšźžżęą'
export const ACCENTED = [...LOWER, ...[...LOWER].map((c) => c.toUpperCase()).filter((c) => c.length === 1)]

const box = (cs) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; cs.forEach((c) => c.forEach((n) => { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y) })); return { x0, x1, y0, y1 } }
const move = (cs, dx, dy) => cs.map((c) => c.map((n) => ({ ...n, x: Math.round(n.x + dx), y: Math.round(n.y + dy), ...(n.hin && { hin: { x: Math.round(n.hin.x + dx), y: Math.round(n.hin.y + dy) } }), ...(n.hout && { hout: { x: Math.round(n.hout.x + dx), y: Math.round(n.hout.y + dy) } }) })))

/* the i (or j) without its dot: every contour that starts above nine tenths of the x-height goes */
export const dotless = (contours, xHeight) => contours.filter((c) => Math.min(...c.map((n) => n.y)) <= xHeight * 0.9)

/* what a composed character is made of: [base letter, mark name] */
export function parts(char) {
  const n = char.normalize('NFD')
  const mark = COMBINING[n[n.length - 1]]
  return mark && n.length === 2 ? [n[0], mark] : null
}

/* Compose one accented letter. glyphOf(c) gives the font's letter; markOf(name) the estimated mark; d the read design. */
export function buildAccented(char, glyphOf, markOf, d) {
  const pr = parts(char)
  if (!pr) return null
  const [letter, markName] = pr
  const g = glyphOf(letter), m = markOf(markName)
  if (!g || !m) return null
  const below = markName === 'cedilla' || markName === 'ogonek'
  const base = !below && (letter === 'i' || letter === 'j') ? dotless(g.contours, d.metrics.xHeight) : g.contours
  if (!base.length) return null
  const lb = box(base), mb = box(m.contours)
  const gap = Math.max(d.dot.gap, d.thin * 0.5)
  const dx = markName === 'ogonek' ? lb.x1 - mb.x1 : (lb.x0 + lb.x1) / 2 - (mb.x0 + mb.x1) / 2
  const dy = below ? Math.min(0, lb.y0 + d.overshoot) - mb.y1 : lb.y1 + gap - mb.y0
  const name = `${letter}${markName}`
  return { name, char, from: letter, group: 'Accented', base: letter, mark: markName, advance: g.advance, contours: [...base.map((c) => c.map((n) => ({ ...n }))), ...move(m.contours, dx, dy)] }
}

export const buildAccentedSet = (glyphOf, markOf, d) => ACCENTED.map((c) => buildAccented(c, glyphOf, markOf, d)).filter(Boolean)

/* node src/lab/accents.js [file.glyphs ...] */
if (globalThis.process?.argv[1]?.endsWith('accents.js')) {
  const { analyse } = await import('./analyse.js')
  const { buildMarks } = await import('./marks.js')
  const { buildGlyph, DRAWABLE } = await import('./engine/index.js')
  const { defaults } = await import('./params.js')
  const fs = await import('node:fs'); const path = await import('node:path')
  const { readGlyphsText, readGlyphsPackage } = await import('./glyphsFile.js')
  const p = defaults()
  const sets = [['engine letters', Object.fromEntries(DRAWABLE().map((c) => { const g = buildGlyph(c, p); return [c, { contours: g.contours, advance: g.advance }] })), p, 1000]]
  for (const f of globalThis.process.argv.slice(2)) {
    const font = f.endsWith('.glyphspackage')
      ? readGlyphsPackage(fs.readFileSync(path.join(f, 'fontinfo.plist'), 'utf8'), fs.readdirSync(path.join(f, 'glyphs')).filter((x) => x.endsWith('.glyph')).map((x) => fs.readFileSync(path.join(f, 'glyphs', x), 'utf8')))
      : readGlyphsText(fs.readFileSync(f, 'utf8'))
    sets.push([path.basename(f), Object.fromEntries(font.glyphs.filter((g) => g.char && g.contours.length).map((g) => [g.char, g])), font.master.metrics, font.upm])
  }
  let failed = 0
  for (const [label, glyphs, metrics, upm] of sets) {
    const d = analyse(glyphs, metrics)
    const marks = buildMarks(d, upm)
    const glyphOf = (c) => glyphs[c], markOf = (n) => marks.find((m) => m.name === n)
    const set = buildAccentedSet(glyphOf, markOf, d)
    const expected = ACCENTED.filter((c) => { const pr = parts(c); return pr && glyphs[pr[0]] }).length
    const bad = []
    if (set.length !== expected) bad.push(`${set.length} built of ${expected} that have a base`)
    const gap = Math.max(d.dot.gap, d.thin * 0.5)
    for (const a of set) {
      const baseCs = a.contours.slice(0, a.contours.length - markOf(a.mark).contours.length), markCs = a.contours.slice(baseCs.length)
      const lb = box(baseCs), mb = box(markCs)
      const below = a.mark === 'cedilla' || a.mark === 'ogonek'
      if (!below && !(mb.y0 - lb.y1 >= gap / 2 - 1)) bad.push(`${a.name}: the mark is ${mb.y0 - lb.y1} over the letter, the gap is ${gap}`)
      if (below && !(mb.y1 <= Math.max(1, lb.y0 + d.overshoot + 1))) bad.push(`${a.name}: the mark reaches ${mb.y1}`)
      if (a.mark !== 'ogonek' && Math.abs((mb.x0 + mb.x1) / 2 - (lb.x0 + lb.x1) / 2) > 2) bad.push(`${a.name}: the mark is off the middle by ${(mb.x0 + mb.x1) / 2 - (lb.x0 + lb.x1) / 2}`)
    }
    if (glyphs.i && glyphs.i.contours.length > 1) { const dl = dotless(glyphs.i.contours, metrics.xHeight); if (!(dl.length < glyphs.i.contours.length) || box(dl).y1 > metrics.xHeight + d.overshoot + 2) bad.push('the dotless i still has its dot') }
    failed += bad.length
    console.log(`${label}: ${set.length} accented letters${bad.length ? '; ' + bad.slice(0, 6).join('; ') : ''}`)
  }
  console.log(failed ? `${failed} failed` : 'accents ok')
  if (failed) globalThis.process.exit(1)
}
