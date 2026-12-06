/* node src/editor/compose/background.check.mjs: a background layer opens as a rectangle at its frame's box (plan 95 1.1) */
import assert from 'node:assert/strict'
import { plainBackgrounds } from './background.js'

const old = [{ id: 'b', type: 'background', color: '#123456', opacity: 0.5 }, { id: 's', type: 'shape', kind: 'rect', x: 1, y: 2, w: 3, h: 4 }]
const doc = plainBackgrounds([{ id: 'f', type: 'frame', x: 0, y: 0, w: 1080, h: 1350 }, ...old.map((l) => ({ ...l, frameId: 'f' }))])
const b = doc.find((l) => l.id === 'b')
assert.deepEqual({ type: b.type, kind: b.kind, x: b.x, y: b.y, w: b.w, h: b.h, color: b.color, opacity: b.opacity, name: b.name, frameId: b.frameId },
  { type: 'shape', kind: 'rect', x: 0, y: 0, w: 1080, h: 1350, color: '#123456', opacity: 0.5, name: 'Background', frameId: 'f' })
assert.equal(doc.find((l) => l.id === 's').x, 1)
/* nothing to convert: the same list; no frame for it: left alone */
const plain = [{ id: 'f', type: 'frame', x: 0, y: 0, w: 10, h: 10 }]
assert.equal(plainBackgrounds(plain), plain)
assert.equal(plainBackgrounds([{ id: 'b', type: 'background' }])[0].type, 'background')
console.log('background: ok')
