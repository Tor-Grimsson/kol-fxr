/* node src/editor/shell/properties/paintOrder.check.mjs
   A dragged fill or stroke row changes the order in the layer (plan 120, 2.2): the own row is the bottom of the list,
   `fills` and `strokes` the rows above it, and a drag can move a row into or out of the own place. */
import assert from 'node:assert/strict'
import { movedSlots, orderPatch, slotsOf } from './paintOrder.js'

const layer = {
  id: 'a', color: '#111111', fillOpacity: 0.5, fillHidden: true, fill: null, fillStyle: 's1',
  fills: [{ color: '#222222', opacity: 1 }, { color: '#333333', opacity: 0.25, hidden: true, paint: { type: 'gradient' }, style: 's3' }],
  stroke: '#aaaaaa', strokeOpacity: 1, strokeWidth: 4,
  strokes: [{ color: '#bbbbbb', opacity: 0.4 }],
}

/* the slots, bottom first */
assert.deepEqual(slotsOf(layer, 'fills'), ['fill', 'fills:0', 'fills:1'])
assert.deepEqual(slotsOf(layer, 'strokes'), ['stroke', 'strokes:0'])
assert.deepEqual(slotsOf({ color: null, fills: [] }, 'fills'), [])

/* the top fill dragged to the bottom: it becomes the own fill with everything it carried, the others move up one */
const down = orderPatch(layer, 'fills', movedSlots(slotsOf(layer, 'fills'), 2, 0))
assert.deepEqual(down, {
  color: '#333333', fillOpacity: 0.25, fillHidden: true, fill: { type: 'gradient', hidden: true, opacity: 0.25 }, fillStyle: 's3',
  fills: [{ color: '#111111', opacity: 0.5, hidden: true, style: 's1' }, { color: '#222222', opacity: 1 }],
})
/* and back: the layer's fields are as they were */
const back = orderPatch({ ...layer, ...down }, 'fills', movedSlots(['fill', 'fills:0', 'fills:1'], 0, 2))
assert.equal(back.color, '#111111'); assert.equal(back.fillOpacity, 0.5); assert.equal(back.fillHidden, true); assert.equal(back.fillStyle, 's1')
assert.deepEqual(back.fills.map((r) => r.color), ['#222222', '#333333'])
assert.deepEqual(back.fills[1].paint, { type: 'gradient', hidden: true }); assert.equal(back.fills[1].hidden, true)
/* plan 126 1.2: a paint at the bottom keeps its opacity on itself; back in a row it is the row's again */
assert.equal(back.fills[1].opacity, 0.25)

/* two rows above the own row swapped: the own fill is not written */
const swap = orderPatch(layer, 'fills', movedSlots(slotsOf(layer, 'fills'), 1, 2))
assert.deepEqual(Object.keys(swap), ['fills'])
assert.deepEqual(swap.fills.map((r) => r.color), ['#333333', '#222222'])

/* a stroke: the weight is the layer's and stays */
const st = orderPatch(layer, 'strokes', movedSlots(slotsOf(layer, 'strokes'), 0, 1))
assert.deepEqual(st, { stroke: '#bbbbbb', strokeOpacity: 0.4, strokeHidden: false, strokePaint: null, strokeStyle: undefined, strokes: [{ color: '#aaaaaa', opacity: 1 }] })
assert.equal('strokeWidth' in st, false)

/* nothing moved, or a list that does not name every row: no patch */
assert.equal(orderPatch(layer, 'fills', slotsOf(layer, 'fills')), null)
assert.equal(orderPatch(layer, 'fills', ['fill', 'fills:0']), null)
assert.equal(orderPatch(layer, 'fills', ['fill', 'fills:0', 'fills:7']), null)

console.log('paintOrder: ok')
