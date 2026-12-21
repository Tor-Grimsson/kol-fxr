/* Read a design from its key letters (plan 14, 5.1). Given the glyphs a font has ({ char: { contours, advance } })
 * and its metrics, measure what the marks need: the vertical stem, the horizontal stroke, contrast, the round
 * stroke and overshoot, side-bearings, the stress angle, the terminal, the dot of the i, serifs, slant.
 * Everything is measured by cutting the outline with straight lines; nothing is guessed from names.
 * A letter that is missing falls back to the next best one, and `from` records which letter gave each value. */

const flat = (contours, steps = 16) => contours.map((c) => {
  const pts = []
  for (let i = 0; i < c.length; i++) {
    const p = c[i], q = c[(i + 1) % c.length]
    if (p.hout || q.hin) {
      const a = p.hout || p, b = q.hin || q
      for (let s = 0; s < steps; s++) {
        const t = s / steps, u = 1 - t
        pts.push({ x: u * u * u * p.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * q.x, y: u * u * u * p.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * q.y })
      }
    } else pts.push({ x: p.x, y: p.y })
  }
  return pts
})

/* where the outline crosses the line y = Y (or x = X): sorted positions; ink runs are the pairs */
function crossings(polys, at, axis) {
  const o = axis === 'y' ? 'x' : 'y'
  const out = []
  for (const pts of polys) for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    if ((a[axis] <= at && b[axis] > at) || (b[axis] <= at && a[axis] > at)) out.push(a[o] + ((at - a[axis]) / (b[axis] - a[axis])) * (b[o] - a[o]))
  }
  return out.sort((p, q) => p - q)
}
const runs = (polys, at, axis) => { const c = crossings(polys, at, axis); const out = []; for (let i = 0; i + 1 < c.length; i += 2) out.push([c[i], c[i + 1]]); return out }
const box = (polys) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; polys.forEach((p) => p.forEach((q) => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y) })); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 } }
const median = (a) => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : undefined }
const round = (v, d = 0) => (v === undefined ? undefined : Math.round(v * 10 ** d) / 10 ** d)

export function analyse(glyphs, metrics) {
  const has = (c) => glyphs[c]?.contours?.length > 0
  const poly = (c) => flat(glyphs[c].contours)
  const first = (list) => list.find(has)
  const from = {}
  const xh = metrics.xHeight, cap = metrics.capHeight

  /* the vertical stem: the narrowest run across a straight letter, cut at several heights */
  /* fxr (plan 109 9.1): the main stem, not the narrowest run: at high contrast an h's or n's leg thins into its arch, so
     the cut takes the first run (the last for a d), the stem the letter stands on */
  const stemOf = (c, top) => median([0.3, 0.4, 0.5, 0.6].map((f) => { const r = runs(poly(c), top * f, 'y'); const s = c === 'd' ? r[r.length - 1] : r[0]; return s ? s[1] - s[0] : NaN }).filter(Number.isFinite))
  const lc = first(['l', 'i', 'h', 'n', 'b', 'd', 'k'])
  const uc = first(['I', 'H', 'L', 'E', 'T'])
  let stem = lc ? stemOf(lc, xh) : uc ? stemOf(uc, cap) : undefined
  from.stem = lc || uc
  const capStem = uc ? stemOf(uc, cap) : stem

  /* the horizontal stroke: H's bar, else the top of the o, else the e's bar or the top of the n's arch */
  let thin
  if (has('H')) { const b = box(poly('H')); const r = runs(poly('H'), (b.x0 + b.x1) / 2, 'x'); if (r.length) { thin = Math.min(...r.map(([a, c]) => c - a)); from.thin = 'H' } }
  if (thin === undefined) for (const c of ['o', 'e', 'n', 'O']) {
    if (!has(c)) continue
    const b = box(poly(c)); const r = runs(poly(c), (b.x0 + b.x1) / 2, 'x')
    if (r.length) { thin = Math.min(...r.map(([a, d]) => d - a)); from.thin = c; break }
  }
  if (stem === undefined && thin !== undefined) stem = thin
  if (thin === undefined) thin = stem
  if (stem === undefined) { stem = 90; thin = 60; from.stem = 'default' }

  /* the round letter: its vertical stroke, its overshoot, its side-bearings */
  const o = first(['o', 'O'])
  let roundStem = stem, overshoot = 0, sbRound
  if (o) {
    const b = box(poly(o)); const top = o === 'o' ? xh : cap
    const r = runs(poly(o), (b.y0 + b.y1) / 2, 'y')
    if (r.length) roundStem = r[0][1] - r[0][0]
    overshoot = Math.max(0, ((b.y1 - top) + (0 - b.y0)) / 2)
    sbRound = (b.x0 + (glyphs[o].advance - b.x1)) / 2
    from.round = o
  }
  const sbStraight = lc ? (() => { const b = box(poly(lc)); return lc === 'l' || lc === 'i' ? (b.x0 + (glyphs[lc].advance - b.x1)) / 2 : b.x0 })() : uc ? box(poly(uc)).x0 : stem * 0.6

  /* the stress: the direction in which the o's stroke is thinnest, by rays from its middle (0 = thin at top) */
  let stress = 0
  if (o && glyphs[o].contours.length >= 2) {
    const polys = poly(o), b = box(polys), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2
    const reach = (ang) => {
      const dx = Math.cos(ang), dy = Math.sin(ang); const hits = []
      for (const pts of polys) for (let i = 0; i < pts.length; i++) {
        const a = pts[i], c = pts[(i + 1) % pts.length]
        const ex = c.x - a.x, ey = c.y - a.y, den = dx * ey - dy * ex
        if (Math.abs(den) < 1e-9) continue
        const t = ((a.x - cx) * ey - (a.y - cy) * ex) / den, u = ((a.x - cx) * dy - (a.y - cy) * dx) / den
        if (t > 0 && u >= 0 && u <= 1) hits.push(t)
      }
      hits.sort((p, q) => p - q)
      return hits.length >= 2 ? hits[hits.length - 1] - hits[0] : Infinity
    }
    let best = Infinity, at = 90
    for (let d = 30; d <= 150; d += 5) { const w = reach((d * Math.PI) / 180); if (w < best - 0.5) { best = w; at = d } }
    stress = at - 90 /* degrees the thin point leans left of the top */
    from.stress = o
  }

  /* the dot of the i (or j): the contour that sits above the x-height */
  let dot
  for (const c of ['i', 'j']) {
    if (!has(c)) continue
    const parts = glyphs[c].contours.map((k) => ({ k, b: box(flat([k])) })).filter((p) => p.b.y0 > xh * 0.9)
    if (!parts.length) continue
    const { k, b } = parts[0]
    dot = { w: b.w, h: b.h, y: b.y0, round: k.some((n) => n.hin || n.hout), gap: b.y0 - xh }
    from.dot = c
    break
  }
  /* a period the font already has is the truth for its own dot */
  if (!dot && has('.')) { const b = box(poly('.')); dot = { w: b.w, h: b.h, y: xh + stem * 0.6, round: glyphs['.'].contours[0].some((n) => n.hin || n.hout), gap: stem * 0.6 }; from.dot = '.' }

  /* the terminal: flat when a straight letter's top is a level edge */
  let terminal = 'flat'
  if (lc) {
    const k = glyphs[lc].contours[0], top = Math.max(...k.map((n) => n.y))
    const level = k.filter((n) => n.y > top - 2).length
    terminal = level >= 2 ? 'flat' : 'round'
    from.terminal = lc
  }
  if (!dot) { const d = stem * 1.15; dot = { w: d, h: d, y: xh + stem * 0.7, round: terminal === 'round', gap: stem * 0.7 }; from.dot = 'stem' }

  /* serifs: a straight letter is much wider at its foot than at its middle */
  let serif = null
  const sl = first(['l', 'i', 'I', 'H', 'h', 'n'])
  if (sl) {
    const polys = poly(sl), b = box(polys)
    const mid = runs(polys, b.y0 + b.h * 0.5, 'y')[0], foot = runs(polys, b.y0 + Math.max(2, b.h * 0.01), 'y')[0]
    if (mid && foot && (foot[1] - foot[0]) > (mid[1] - mid[0]) * 1.5) {
      let hgt = 0
      for (let y = b.y0 + 2; y < b.y0 + b.h * 0.4; y += 2) { const r = runs(polys, y, 'y')[0]; if (!r || (r[1] - r[0]) < (mid[1] - mid[0]) * 1.25) { hgt = y - b.y0; break } }
      serif = { length: ((foot[1] - foot[0]) - (mid[1] - mid[0])) / 2, thickness: hgt }
      from.serif = sl
    }
  }

  /* slant: how far a straight letter's stem leans between a low and a high cut */
  let slant = 0
  const st = first(['l', 'I', 'h', 'H'])
  if (st) {
    const polys = poly(st), b = box(polys)
    const lo = runs(polys, b.y0 + b.h * 0.25, 'y')[0], hi = runs(polys, b.y0 + b.h * 0.75, 'y')[0]
    if (lo && hi) slant = (Math.atan2((hi[0] + hi[1]) / 2 - (lo[0] + lo[1]) / 2, b.h * 0.5) * 180) / Math.PI
  }

  /* the base the marks are built in (plan 15, 2.1): serif when there are serifs; blackletter when a straight
   * letter's stem is broken (its left edge wanders more than a tenth of the stem between cuts) and the contrast is
   * high; else sans */
  let broken = false
  const bl = first(['l', 'i', 'I', 'h', 'n', 'H'])
  if (bl) {
    const polys = poly(bl), b = box(polys)
    const lefts = [0.2, 0.35, 0.5, 0.65, 0.8].map((f) => runs(polys, b.y0 + b.h * f * (bl === 'i' ? 0.6 : 1), 'y')[0]?.[0]).filter((v) => v !== undefined)
    broken = lefts.length >= 3 && Math.max(...lefts) - Math.min(...lefts) > stem * 0.1 && Math.abs(slant) < 3
  }
  const base = serif ? 'serif' : broken && 1 - thin / stem > 0.6 ? 'blackletter' : 'sans'

  return {
    base, stem: round(stem), capStem: round(capStem), thin: round(thin), contrast: round(1 - thin / stem, 2), roundStem: round(roundStem), overshoot: round(overshoot),
    sbStraight: round(sbStraight), sbRound: round(sbRound ?? sbStraight * 0.6), stress: round(stress), terminal, slant: round(Math.abs(slant) < 0.5 ? 0 : slant, 1),
    dot: { w: round(dot.w), h: round(dot.h), y: round(dot.y), gap: round(dot.gap), round: dot.round }, serif: serif && { length: round(serif.length), thickness: round(serif.thickness) },
    metrics: { ascender: metrics.ascender, capHeight: cap, xHeight: xh, descender: metrics.descender }, from,
  }
}

/* node src/lab/analyse.js [file.glyphs ...]: checks the engine's own letters, then prints a table for each file */
if (globalThis.process?.argv[1]?.endsWith('analyse.js')) {
  const { buildGlyph, DRAWABLE } = await import('./engine/index.js')
  const { defaults } = await import('./params.js')
  const p = { ...defaults(), weight: 90, contrast: 0.3 }
  const glyphs = Object.fromEntries(DRAWABLE().map((c) => { const g = buildGlyph(c, p); return [c, { contours: g.contours, advance: g.advance }] }))
  const d = analyse(glyphs, p)
  if (Math.abs(d.stem - 90) > 2) throw new Error(`stem ${d.stem} is not 90`)
  if (Math.abs(d.contrast - 0.3) > 0.05) throw new Error(`contrast ${d.contrast} is not 0.3`)
  /* the base: slab feet read serif; a stem whose edge wanders, with a hairline bar, reads blackletter */
  const R = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]
  const m = { ascender: 800, capHeight: 700, xHeight: 500, descender: -200 }
  const slab = analyse({ l: { advance: 300, contours: [[{ x: 20, y: 0 }, { x: 280, y: 0 }, { x: 280, y: 40 }, { x: 195, y: 40 }, { x: 195, y: 800 }, { x: 105, y: 800 }, { x: 105, y: 40 }, { x: 20, y: 40 }]] } }, m)
  if (slab.base !== 'serif') throw new Error(`slab feet read ${slab.base}`)
  const broken = analyse({
    l: { advance: 300, contours: [[{ x: 100, y: 0 }, { x: 200, y: 60 }, { x: 180, y: 400 }, { x: 220, y: 740 }, { x: 120, y: 800 }, { x: 80, y: 740 }, { x: 100, y: 400 }, { x: 60, y: 60 }]] },
    H: { advance: 600, contours: [R(60, 0, 160, 700), R(440, 0, 540, 700), R(160, 340, 440, 360)] },
  }, m)
  if (broken.base !== 'blackletter') throw new Error(`a broken stem read ${broken.base}`)
  if (d.base !== 'sans') throw new Error(`the engine's letters read ${d.base}`)
  console.log('engine letters:', JSON.stringify({ stem: d.stem, thin: d.thin, contrast: d.contrast, dot: d.dot, terminal: d.terminal, serif: d.serif }))
  const fs = await import('node:fs'); const path = await import('node:path')
  const { readGlyphsText, readGlyphsPackage } = await import('./glyphsFile.js')
  for (const f of globalThis.process.argv.slice(2)) {
    const font = f.endsWith('.glyphspackage')
      ? readGlyphsPackage(fs.readFileSync(path.join(f, 'fontinfo.plist'), 'utf8'), fs.readdirSync(path.join(f, 'glyphs')).filter((x) => x.endsWith('.glyph')).map((x) => fs.readFileSync(path.join(f, 'glyphs', x), 'utf8')))
      : readGlyphsText(fs.readFileSync(f, 'utf8'))
    const gs = Object.fromEntries(font.glyphs.filter((g) => g.char && g.contours.length).map((g) => [g.char, g]))
    const a = analyse(gs, font.master.metrics)
    console.log(`${path.basename(f)} (${font.upm} upm): stem ${a.stem} (${a.from.stem}), thin ${a.thin} (${a.from.thin}), contrast ${a.contrast}, round ${a.roundStem}, overshoot ${a.overshoot}, stress ${a.stress}, terminal ${a.terminal}, slant ${a.slant}, base ${a.base}, dot ${JSON.stringify(a.dot)} (${a.from.dot}), serif ${JSON.stringify(a.serif)}`)
  }
  console.log('analyse ok')
}
