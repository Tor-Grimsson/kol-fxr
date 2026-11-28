// shape-math's arc checks (plan 59 W1.3): run with `node src/editor/compose/shapeMath.check.mjs`
// shape-math imports without file extensions (Vite's way), so it is loaded through Vite's own module loader.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] } })
const { shapeToPathNodes, starPoints } = await vite.ssrLoadModule('/src/editor/compose/shape-math.js')

/* the area inside a closed ring of cubic nodes, by dense flattening and the shoelace sum */
const ringArea = (nodes) => {
  const pts = []
  const n = nodes.length
  for (let i = 0; i < n; i++) {
    const a = nodes[i], b = nodes[(i + 1) % n], c1 = a.out ?? a, c2 = b.in ?? b
    for (let k = 0; k < 64; k++) {
      const t = k / 64, u = 1 - t
      pts.push({ x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y })
    }
  }
  let s = 0
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p.x * q.y - q.x * p.y }
  return s / 2
}
const area = (layer) => { const g = shapeToPathNodes(layer); return Math.abs(ringArea(g.nodes) + (g.holes ?? []).reduce((t, h) => t + ringArea(h), 0)) }

const base = { kind: 'ellipse', w: 200, h: 120 }
const full = Math.PI * 100 * 60
// the whole ellipse, a 270 sweep (75%), a ring at ratio 0.5 (75%), a 270 sweep with that hole (56.25%)
assert.ok(Math.abs(area(base) / full - 1) < 0.002)
assert.ok(Math.abs(area({ ...base, arcStart: 0, arcEnd: 270 }) / full - 0.75) < 0.002)
assert.ok(Math.abs(area({ ...base, arcStart: 90, arcEnd: 0 }) / full - 0.75) < 0.002)
assert.ok(Math.abs(area({ ...base, arcRatio: 0.5 }) / full - 0.75) < 0.002, `ring ${area({ ...base, arcRatio: 0.5 }) / full}`)
assert.ok(Math.abs(area({ ...base, arcEnd: 270, arcRatio: 0.5 }) / full - 0.5625) < 0.002)
// the ring's hole is half the width
const ring = shapeToPathNodes({ ...base, arcRatio: 0.5 })
const hx = ring.holes[0].map((p) => p.x)
assert.ok(Math.abs(Math.max(...hx) - Math.min(...hx) - 100) < 1e-6)
// the callers carry the ring's hole (plan 59, a converted ring was a solid disc): convert's re-origin keeps both rings
// and the area, a mask's outline and Tune's rings hold two subpaths
const { normalizePathRings } = await vite.ssrLoadModule('/src/editor/compose/path-math.js')
const { canvasOutline } = await vite.ssrLoadModule('/src/editor/compose/masks.js')
const { outlineRings } = await vite.ssrLoadModule('/src/editor/compose/tune.js')
const ringLayer = { type: 'shape', x: 10, y: 20, ...base, arcRatio: 0.5 }
const conv = normalizePathRings(ring.nodes, ring.holes, true)
assert.ok(Math.abs(Math.abs(ringArea(conv.nodes) + conv.holes.reduce((t, h) => t + ringArea(h), 0)) / full - 0.75) < 0.01)
assert.equal(canvasOutline(ringLayer).match(/M/g).length, 2)
assert.equal(outlineRings(ringLayer).length, 2)
// a 7-point star has 14 outline corners
assert.equal(starPoints(100, 100, 7, 0.4).split(' ').length, 14)

await vite.close()
console.log('shape-math checks pass')
