/* Ten figures estimated from a read design (plan 15, 3.1): lining height (the cap height), one tabular width,
 * drawn as skeleton strokes with the read pen: the stem on a vertical, the horizontal stroke on a level, the way
 * the lab's letters are drawn. Estimates to correct in the Editor, not a designed set. */

import { expandStroke, signedArea, reverseContour } from './engine/stroke.js'
import { uniteNib } from './engine/index.js'

const outer = (c) => (signedArea(c) >= 0 ? c : reverseContour(c))
const rectShape = (x0, y0, x1, y1) => outer([{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }])
const polyShape = (pts) => outer(pts.map(([x, y]) => ({ x, y })))
const kn = (x, y, type = 'g4', w) => ({ x, y, type, ...(w !== undefined && { w }) })

/* WITH THE LETTER'S NIB (plan 71, `d.nib`, as letters draw with it): a straight part is the nib's stroke down its long
 * middle, end to end, in place of the drawn box; without one, the box as before. Shared with marks.js */
const nibLine = (a, b, nib) => expandStroke({ closed: false, knots: [kn(a[0], a[1], 'corner'), kn(b[0], b[1], 'corner')] }, () => 0, nib)[0]
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
const span = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
export const rectOf = (nib) => (nib
  ? (x0, y0, x1, y1) => (Math.abs(x1 - x0) >= Math.abs(y1 - y0)
    ? nibLine([Math.min(x0, x1), (y0 + y1) / 2], [Math.max(x0, x1), (y0 + y1) / 2], nib)
    : nibLine([(x0 + x1) / 2, Math.min(y0, y1)], [(x0 + x1) / 2, Math.max(y0, y1)], nib))
  : rectShape)
/* a four-sided part: from the middle of one short side to the middle of the other */
export const polyOf = (nib) => (nib
  ? (pts) => (pts.length !== 4 ? polyShape(pts)
    : span(pts[0], pts[1]) + span(pts[2], pts[3]) <= span(pts[1], pts[2]) + span(pts[3], pts[0])
      ? nibLine(mid(pts[0], pts[1]), mid(pts[2], pts[3]), nib) : nibLine(mid(pts[1], pts[2]), mid(pts[3], pts[0]), nib))
  : polyShape)
export { nibLine }

export const FIGURES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

export function buildFigure(name, d) {
  const H = d.metrics.capHeight, S = d.capStem || d.stem, T = d.thin, o = d.overshoot
  const T2 = T + (S - T) * 0.5
  const W = H * 0.56 + S * 0.6 /* the ink of the 0; every figure is set on it */
  const pen = ([, ty]) => T + (S - T) * Math.abs(ty)
  const L = S / 2, R = W - S / 2, B = T / 2 - o, Tp = H - T / 2 + o, cx = W / 2
  const nib = d.nib ?? null
  const rect = rectOf(nib), poly = polyOf(nib)
  const open = (knots) => expandStroke({ closed: false, knots }, pen, nib)
  const closed = (knots) => expandStroke({ closed: true, knots }, pen, nib)
  const bar = Math.max(T, S * 0.5)
  let cs
  switch (name) {
    case 'zero': cs = closed([kn(cx, Tp), kn(L, H / 2), kn(cx, B), kn(R, H / 2)]); break
    case 'one': cs = [rect(W * 0.5, 0, W * 0.5 + S, H), poly([[W * 0.12, H * 0.72], [W * 0.5, H - T2 * 1.1], [W * 0.5, H], [W * 0.12 + T2 * 0.4, H * 0.72 + T2 * 0.9]])]; break
    case 'two': cs = [...open([kn(L, H * 0.73, 'open'), kn(cx, Tp), kn(R, H * 0.71), kn(W * 0.56, H * 0.37), kn(S * 0.55, bar * 0.9, 'open_end', T2)]), rect(0, 0, W, bar)]; break
    case 'three': cs = [...open([kn(L, H * 0.78, 'open'), kn(cx, Tp), kn(R - W * 0.03, H * 0.76), kn(W * 0.4, H * 0.535, 'open_end', T)]), ...open([kn(W * 0.4, H * 0.535, 'open', T), kn(R, H * 0.27), kn(cx, B), kn(L, H * 0.2, 'open_end')])]; break
    case 'four': { const sx = W * 0.62, by = H * 0.24; cs = [rect(sx, 0, sx + S, H), rect(0, by, W, by + bar), poly([[0, by + bar], [T2 * 1.25, by + bar], [sx + S, H], [sx + S - T2 * 1.35, H]])]; break }
    case 'five': cs = [rect(W * 0.14, H - bar, W * 0.94, H), rect(W * 0.14, H * 0.52, W * 0.14 + T2, H), ...open([kn(W * 0.14 + T2 * 0.5, H * 0.55, 'open', T), kn(cx * 1.04, H * 0.635), kn(R, H * 0.33), kn(cx, B), kn(L, H * 0.2, 'open_end')])]; break
    case 'six': case 'nine': {
      const ry = H * 0.31
      cs = [...closed([kn(cx, 2 * ry - T / 2), kn(L, ry), kn(cx, B), kn(R, ry)]), ...open([kn(R - W * 0.06, H * 0.82, 'open'), kn(cx * 1.04, Tp), kn(L, H * 0.5, 'left'), kn(L, ry, 'open_end')])]
      /* the 9 is the 6 turned half round */
      if (name === 'nine') cs = cs.map((c) => c.map((n) => ({ x: W - n.x, y: H - n.y, ...(n.hin && { hin: { x: W - n.hin.x, y: H - n.hin.y } }), ...(n.hout && { hout: { x: W - n.hout.x, y: H - n.hout.y } }) })))
      break
    }
    case 'seven': cs = [rect(0, H - bar, W, H), poly([[W * 0.26, 0], [W * 0.26 + S * 1.08, 0], [W, H - bar], [W - T2 * 1.3, H - bar]])]; break
    case 'eight': { const uy = H * 0.74, ly = H * 0.29; cs = [...closed([kn(cx, Tp), kn(L + W * 0.07, uy), kn(cx, H * 0.535), kn(R - W * 0.07, uy)]), ...closed([kn(cx, H * 0.535), kn(L, ly), kn(cx, B), kn(R, ly)])]; break }
    default: return null
  }
  if (nib) cs = uniteNib(cs)
  const r = (v) => Math.round(v)
  const sb = Math.max(d.sbRound, S * 0.3)
  const k = d.slant ? Math.tan((d.slant * Math.PI) / 180) : 0
  const pt = (q) => q && { x: r(q.x + sb + q.y * k), y: r(q.y) }
  const i = FIGURES.indexOf(name)
  return {
    name, char: String(i), from: 'o', group: 'Figures', advance: r(W + 2 * sb),
    contours: cs.map((c) => c.map((n) => ({ ...pt(n), ...(n.hin && { hin: pt(n.hin) }), ...(n.hout && { hout: pt(n.hout) }) }))),
  }
}

export const buildFigures = (d) => FIGURES.map((n) => buildFigure(n, d))

/* node src/lab/figures.js [file.glyphs ...] */
if (globalThis.process?.argv[1]?.endsWith('figures.js')) {
  const { analyse } = await import('./analyse.js')
  const { buildGlyph, DRAWABLE } = await import('./engine/index.js')
  const { defaults } = await import('./params.js')
  const fs = await import('node:fs'); const path = await import('node:path')
  const { readGlyphsText, readGlyphsPackage } = await import('./glyphsFile.js')
  const p = defaults()
  const sets = [['engine letters', Object.fromEntries(DRAWABLE().map((c) => { const g = buildGlyph(c, p); return [c, { contours: g.contours, advance: g.advance }] })), p]]
  for (const f of globalThis.process.argv.slice(2)) {
    const font = f.endsWith('.glyphspackage')
      ? readGlyphsPackage(fs.readFileSync(path.join(f, 'fontinfo.plist'), 'utf8'), fs.readdirSync(path.join(f, 'glyphs')).filter((x) => x.endsWith('.glyph')).map((x) => fs.readFileSync(path.join(f, 'glyphs', x), 'utf8')))
      : readGlyphsText(fs.readFileSync(f, 'utf8'))
    sets.push([path.basename(f), Object.fromEntries(font.glyphs.filter((g) => g.char && g.contours.length).map((g) => [g.char, g])), font.master.metrics])
  }
  let failed = 0
  for (const [label, glyphs, metrics] of sets) {
    const d = analyse(glyphs, metrics)
    const figs = buildFigures(d)
    const bad = []
    const slack = d.overshoot + d.stem * 0.15 + 2
    for (const f of figs) {
      const ys = f.contours.flatMap((c) => c.map((n) => n.y)), nums = f.contours.flatMap((c) => c.flatMap((n) => [n.x, n.y, n.hin?.x, n.hin?.y, n.hout?.x, n.hout?.y].filter((v) => v !== undefined)))
      if (!f.contours.length || !nums.every(Number.isFinite)) bad.push(`${f.name}: no outline`)
      else if (Math.max(...ys) > metrics.capHeight + slack || Math.min(...ys) < -slack) bad.push(`${f.name}: spans ${Math.min(...ys)} to ${Math.max(...ys)}`)
    }
    if (new Set(figs.map((f) => f.advance)).size !== 1) bad.push('the advances differ')
    failed += bad.length
    console.log(`${label}: ${10 - bad.filter((b) => b.includes(':')).length} of 10 figures build, advance ${figs[0].advance}${bad.length ? '; ' + bad.join('; ') : ''}`)
  }
  console.log(failed ? `${failed} failed` : 'figures ok')
  if (failed) globalThis.process.exit(1)
}
