/* the layer tree's helpers (plan 106 W2): node src/editor/compose/tree.check.mjs */
import assert from 'node:assert/strict'
import { besideOf, freeBeside, insideOf, localPoint, localStep, movedWith, outsideOf, pageBox, pickOf, refitGroups } from './tree.js'
const box = (id, x, y, o = {}) => ({ id, type: 'shape', x, y, w: 10, h: 10, ...o })
const inner = { id: 'G2', type: 'group', x: 20, y: 0, w: 30, h: 10, children: [box('c', 0, 0), box('d', 20, 0)] }
const list = [{ id: 'F', type: 'frame', x: 0, y: 0, w: 200, h: 200 }, box('a', 5, 5, { frameId: 'F' }), { id: 'G', type: 'group', x: 100, y: 50, w: 50, h: 10, frameId: 'F', children: [box('b', 0, 0), inner] }, box('e', 300, 0), box('l', 400, 0, { locked: true })]
const near = (a, b) => Object.keys(b).forEach((k) => assert.ok(Math.abs(a[k] - b[k]) < 1e-6, `${k}: ${a[k]} is not ${b[k]}`))

near(pageBox(list, 'd'), { x: 140, y: 50, w: 10, h: 10, rotation: 0 })
assert.deepEqual(insideOf(list, 'F'), ['a', 'G']); assert.deepEqual(insideOf(list, 'G'), ['b', 'G2']); assert.deepEqual(insideOf(list, 'a'), [])
assert.equal(outsideOf(list, 'd'), 'G2'); assert.equal(outsideOf(list, 'G2'), 'G'); assert.equal(outsideOf(list, 'G'), 'F'); assert.equal(outsideOf(list, 'e'), null)
assert.deepEqual(besideOf(list, 'c').map((l) => l.id), ['c', 'd']); assert.deepEqual(freeBeside(list), ['F', 'e'])
const chain = ['G', 'G2', 'd']
assert.equal(pickOf(chain, [], list), 'G'); assert.equal(pickOf(chain, ['G'], list), 'G'); assert.equal(pickOf(chain, ['b'], list), 'G2')
assert.equal(pickOf(chain, ['c'], list), 'd'); assert.equal(pickOf(chain, [], list, true), 'd')
assert.deepEqual(movedWith(list, ['F', 'G']).map((m) => m.id), ['F', 'G', 'a']); assert.deepEqual(movedWith(list, ['G', 'd', 'l']).map((m) => m.id), ['G'])

/* a turned and mirrored group: a step out and back, and a refit that moves nothing on the page */
const spun = (o, kids) => [{ id: 'G', type: 'group', x: 100, y: 50, w: 50, h: 10, ...o, children: kids }]
for (const o of [{}, { rotation: 90 }, { rotation: 30, flipX: true }, { flipY: true }]) {
  const was = spun(o, [box('b', 0, 0), box('c', 40, 0)]), moved = spun(o, [was[0].children[0], box('c', 90, 25)])
  const fit = refitGroups(was, moved)
  for (const id of ['b', 'c']) near(pageBox(fit, id), pageBox(moved, id))
  near(fit[0], { w: 100, h: 35 })
  const [dx, dy] = localStep([was[0]], 7, 3), p0 = pageBox(was, 'b'), p1 = pageBox(spun(o, [box('b', dx, dy)]), 'b')
  near({ x: p1.x - p0.x, y: p1.y - p0.y }, { x: 7, y: 3 })
  const [lx, ly] = localPoint([was[0]], p0.x + 5, p0.y + 5); near({ lx, ly }, { lx: 5, ly: 5 })
}
assert.equal(refitGroups(list, list), list)
const scaled = list.map((l) => (l.id === 'G' ? { ...l, w: 80 } : l)); assert.equal(refitGroups(list, scaled)[2].w, 80)
console.log('tree.check: ok')
