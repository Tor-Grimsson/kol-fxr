// blend's checks (plan 60 W3.3): run with `node src/editor/compose/blend.check.mjs`
// blend.js imports without file extensions (Vite's way), so it is loaded through Vite's own module loader.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

/* blend reads state's colours, which pulls in the KOL packages' raw source: those are compiled by Vite too */
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/^@kolkrabbi\//] } })
const { blendLayers } = await vite.ssrLoadModule('/src/editor/compose/blend.js')

/* a closed ring of cubic nodes' area, by dense flattening and the shoelace sum */
const ringArea = (nodes) => {
  const pts = []
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i], b = nodes[(i + 1) % nodes.length], c1 = a.out ?? a, c2 = b.in ?? b
    for (let k = 0; k < 16; k++) {
      const t = k / 16, u = 1 - t
      pts.push({ x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y })
    }
  }
  let s = 0
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p.x * q.y - q.x * p.y }
  return Math.abs(s / 2)
}
const holeArea = (l) => (l.holes ?? []).reduce((t, h) => t + ringArea(h), 0)

// a ring (1 hole) to a disc (0 holes) in 5 steps: the hole's area strictly falls and the last step has none
const ring = { type: 'shape', kind: 'ellipse', x: 0, y: 0, w: 200, h: 200, arcRatio: 0.5, color: '#000000' }
const disc = { type: 'shape', kind: 'ellipse', x: 400, y: 100, w: 160, h: 160, color: '#000000' }
const down = blendLayers(ring, disc, 5, []).map(holeArea)
assert.equal(down.length, 5)
for (let i = 1; i < 5; i++) assert.ok(down[i] < down[i - 1], `falls ${down}`)
assert.equal(down[4], 0)
// the other way round it grows from nothing; each hole sits inside its step's outline
const up = blendLayers(disc, ring, 5, []).map(holeArea)
assert.equal(up[0], 0)
for (let i = 1; i < 5; i++) assert.ok(up[i] > up[i - 1], `grows ${up}`)
for (const l of blendLayers(ring, disc, 5, []).filter((l) => l.holes)) {
  const xs = l.holes[0].map((p) => p.x), ys = l.holes[0].map((p) => p.y)
  assert.ok(Math.min(...xs) > 0 && Math.max(...xs) < l.w && Math.min(...ys) > 0 && Math.max(...ys) < l.h, 'hole inside')
}
// two rings still blend hole to hole
assert.ok(blendLayers(ring, { ...ring, x: 300 }, 3, []).every((l) => l.holes?.length === 1))

await vite.close()
console.log(`blend checks pass (hole areas ${down.map((a) => Math.round(a)).join(', ')})`)
