/* node src/generate/lineSwell.photoMark.check.mjs — a Line Swell mark exported from a photo (plan 77 5.3).
 * For each image form on a photo layer (a sampler standing in for the photo's brightness), the path the Export window
 * writes (`exportMark` over the row's drawing, editor/shell/export/lineSwellMarks.js) is mapped back through its own
 * transform and the layer's board placement, and matched point for point against what the canvas pushes for the same
 * row (LINE_SWELL_STYLE.draw): every point within 0.01 px. Walked once in the app too: 1122 of 1122 points, 0.0069 px. */
import assert from 'node:assert/strict'
import { SPEC, defaultsOf, rowDrawing, LINE_SWELL_STYLE } from './lineSwell/index.js'
import { exportMark } from './lineSwell/engine/export.js'

const photo = (u, v) => 0.5 + 0.5 * Math.sin(6 * u) * Math.cos(4 * v)
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]
const matrix = (str) => {
  let m = [1, 0, 0, 1, 0, 0]
  for (const [, fn, args] of str.matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)) {
    const n = args.split(/[\s,]+/).filter(Boolean).map(Number)
    if (fn === 'translate') m = mul(m, [1, 0, 0, 1, n[0], n[1] ?? 0])
    else if (fn === 'scale') m = mul(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0])
    else { const a = (n[0] * Math.PI) / 180; m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]) }
  }
  return m
}
const pts = (d) => [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((q) => [+q[1], +q[2]])

const forms = Object.keys(SPEC.forms).filter((f) => SPEC.forms[f].kind === 'image')
assert.ok(forms.length >= 3)
let worst = 0
for (const form of forms) for (const [w, h] of [[576, 720], [1200, 800]]) {
  const p = { lsForm: form, lsValues: { ...defaultsOf(form), motion: 'off' }, fKind: 'image' }
  const box = { x: 0, y: 0, w, h }, ctx = { image: photo }
  /* the canvas: the polygons the row pushes onto its layer */
  const m = { polys: [], compounds: [] }
  LINE_SWELL_STYLE.draw(m, p, box, ctx)
  const canvas = [...m.polys, ...m.compounds.flat()].flat()
  /* the export: the same drawing, framed */
  const o = rowDrawing(p, box, ctx)
  const f = exportMark({ d: [o.d, o.d2, o.dh, o.d3].filter(Boolean).join(''), rot: o.rot, ink: o.ink, ground: o.ground }, { ratio: '1:1', fit: 0.8 })
  assert.ok(f.ok, `${form}: framed`)
  const g = [...f.svg.matchAll(/<g transform="([^"]+)">/g)].map((q) => q[1])
  const t = matrix(g[g.length - 1]), k = Math.min(w, h) / 800
  const exported = [...f.svg.matchAll(/<path d="([^"]+)"/g)].flatMap((q) => pts(q[1])).map(([x, y]) => {
    const X = t[0] * x + t[2] * y + t[4], Y = t[1] * x + t[3] * y + t[5]
    return [w / 2 + (X - 600) * k, h / 2 + (Y - 400) * k]
  })
  assert.equal(exported.length, canvas.length, `${form} ${w}×${h}: point count`)
  assert.ok(canvas.length > 50, `${form}: drew`)
  for (let i = 0; i < canvas.length; i++) worst = Math.max(worst, Math.hypot(exported[i][0] - canvas[i][0], exported[i][1] - canvas[i][1]))
  assert.ok(worst <= 0.01, `${form} ${w}×${h}: ${worst} px off`)
}
console.log(`lineSwell photo mark: ${forms.length} image forms at 2 boxes, export on canvas point for point, worst ${worst.toFixed(4)} px`)
