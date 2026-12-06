// auto layout's checks (plan 59 4.3 and plan 60 4.1, their acceptance lines): run with `node src/editor/compose/autoLayout.check.mjs`
// autoLayout imports without file extensions (Vite's way), so it is loaded through Vite's own module loader.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const { layoutStack, reflowAutoLayout, inferStack, AUTO_LAYOUT } = await vite.ssrLoadModule('/src/editor/compose/autoLayout.js')

const pad20 = { top: 20, right: 20, bottom: 20, left: 20 }
const three = [{ w: 100, h: 100 }, { w: 100, h: 100 }, { w: 100, h: 100 }]
const xs = (r) => r.kids.map((k) => k.x)

// three 100-wide children, gap 10, padding 20: x 20, 130, 240, the frame hugs to 360
let r = layoutStack({ w: 0, h: 0 }, { ...AUTO_LAYOUT, gap: 10, padding: pad20 }, three)
assert.deepEqual(xs(r), [20, 130, 240]); assert.equal(r.w, 360); assert.equal(r.h, 140)
// gap 20: 20, 140, 260
r = layoutStack({ w: 0, h: 0 }, { ...AUTO_LAYOUT, gap: 20, padding: pad20 }, three)
assert.deepEqual(xs(r), [20, 140, 260]); assert.equal(r.w, 380)
// a fill child in a 500 fixed frame takes the leftover: 500 - 40 - 200 - 20 = 240
r = layoutStack({ w: 500, h: 140 }, { ...AUTO_LAYOUT, gap: 10, padding: pad20, sizeW: 'fixed' }, [three[0], { ...three[1], layoutW: 'fill' }, three[2]])
assert.deepEqual(r.kids.map((k) => k.w), [100, 240, 100]); assert.deepEqual(xs(r), [20, 130, 380]); assert.equal(r.w, 500)
// vertical, centred on the cross axis in a fixed 300 wide frame
r = layoutStack({ w: 300, h: 0 }, { ...AUTO_LAYOUT, direction: 'vertical', gap: 10, padding: pad20, sizeW: 'fixed', alignX: 0.5 }, three)
assert.deepEqual(r.kids.map((k) => k.y), [20, 130, 240]); assert.deepEqual(xs(r), [100, 100, 100]); assert.equal(r.h, 360)
// the nine-dot grid: bottom right of a fixed 500 by 200
r = layoutStack({ w: 500, h: 200 }, { ...AUTO_LAYOUT, gap: 10, padding: pad20, sizeW: 'fixed', sizeH: 'fixed', alignX: 1, alignY: 1 }, three)
assert.deepEqual(xs(r), [160, 270, 380]); assert.deepEqual(r.kids.map((k) => k.y), [80, 80, 80])
// wrap: 260 wide holds two of them per line
r = layoutStack({ w: 260, h: 0 }, { ...AUTO_LAYOUT, direction: 'wrap', gap: 10, padding: pad20, sizeW: 'fixed' }, three)
assert.deepEqual(r.kids.map((k) => [k.x, k.y]), [[20, 20], [130, 20], [20, 130]]); assert.equal(r.h, 250)

// the reflow over a flat page list: frame at 100,50 and its members
// plan 95 1.7. Auto gap: three 100s in a fixed 500 with 20 padding spread, the leftover 160 as two gaps of 80
r = layoutStack({ w: 500, h: 140 }, { ...AUTO_LAYOUT, gap: 10, gapMode: 'auto', padding: pad20, sizeW: 'fixed' }, three)
assert.deepEqual(r.kids.map((k) => k.x), [20, 200, 380])
// a hugging width has no leftover: Auto keeps the gap
r = layoutStack({ w: 0, h: 0 }, { ...AUTO_LAYOUT, gap: 10, gapMode: 'auto', padding: pad20 }, three)
assert.deepEqual(r.kids.map((k) => k.x), [20, 130, 240])
// Grid: three 100s in two columns hug to 20 + 100 + 10 + 100 + 20 by two rows
r = layoutStack({ w: 0, h: 0 }, { ...AUTO_LAYOUT, direction: 'grid', cols: 2, gap: 10, padding: pad20 }, three)
assert.deepEqual([r.w, r.h], [250, 250]); assert.deepEqual(r.kids.map((k) => [k.x, k.y]), [[20, 20], [130, 20], [20, 130]])
// a fixed grid shares its room: 500 wide, two columns of 225; centred members sit in their cells
r = layoutStack({ w: 500, h: 250 }, { ...AUTO_LAYOUT, direction: 'grid', cols: 2, gap: 10, padding: pad20, sizeW: 'fixed', alignX: 0.5 }, three)
assert.deepEqual(r.kids.map((k) => k.x), [20 + 62.5, 255 + 62.5, 20 + 62.5])

const frame = { id: 'f', type: 'frame', x: 100, y: 50, w: 1, h: 1, autoLayout: { ...AUTO_LAYOUT, gap: 10, padding: pad20 } }
const kid = (id) => ({ id, type: 'shape', frameId: 'f', x: 0, y: 0, w: 100, h: 100 })
let page = reflowAutoLayout([], [frame, kid('a'), kid('b'), kid('c')])
const rel = (list) => list.filter((l) => l.frameId).map((l) => [l.id, l.x - 100])
assert.deepEqual(rel(page), [['a', 20], ['b', 130], ['c', 240]]); assert.equal(page[0].w, 360)
assert.equal(reflowAutoLayout(page, page), page, 'nothing to move: the same array')
// deleting one closes the gap
let next = reflowAutoLayout(page, page.filter((l) => l.id !== 'b'))
assert.deepEqual(rel(next), [['a', 20], ['c', 130]]); assert.equal(next[0].w, 250)
// dragging the third before the first reorders the list
next = reflowAutoLayout(page, page.map((l) => (l.id === 'c' ? { ...l, x: 100 } : l)))
assert.deepEqual(rel(next), [['c', 20], ['a', 130], ['b', 240]])
// live (a drag under way): the carried member keeps the pointer's box, the others make room; the commit settles it
const held = reflowAutoLayout(page, page.map((l) => (l.id === 'c' ? { ...l, x: 105 } : l)), { live: true })
assert.deepEqual(rel(held), [['c', 5], ['a', 130], ['b', 240]])
assert.deepEqual(rel(reflowAutoLayout(held, held)), [['c', 20], ['a', 130], ['b', 240]])
// live, its centre outside the frame: the others close up (the drop then takes it out of the frame)
const out = reflowAutoLayout(page, page.map((l) => (l.id === 'c' ? { ...l, y: 400 } : l)), { live: true })
assert.deepEqual(rel(out), [['a', 20], ['b', 130], ['c', 240]]); assert.equal(out[0].w, 250)
// a member set to fill in a hugging frame turns the frame fixed on that axis
assert.equal(reflowAutoLayout(page, page.map((l) => (l.id === 'b' ? { ...l, layoutW: 'fill' } : l)))[0].autoLayout.sizeW, 'fixed')
// a hand resize of the hugging frame turns it fixed; a hand resize of a filling member turns it fixed
next = reflowAutoLayout(page, page.map((l) => (l.id === 'f' ? { ...l, w: 500 } : l)))
assert.equal(next[0].autoLayout.sizeW, 'fixed'); assert.equal(next[0].w, 500)
const filled = reflowAutoLayout(next, next.map((l) => (l.id === 'b' ? { ...l, layoutW: 'fill' } : l)))
assert.equal(filled.find((l) => l.id === 'b').w, 240)
const hand = reflowAutoLayout(filled, filled.map((l) => (l.id === 'b' ? { ...l, w: 50 } : l)))
assert.equal(hand.find((l) => l.id === 'b').layoutW, 'fixed'); assert.equal(hand.find((l) => l.id === 'b').w, 50)
// Shift+A reads the stack off the layers: horizontal, the mean gap
const inf = inferStack([{ x: 300, y: 0, w: 100, h: 100 }, { x: 0, y: 10, w: 100, h: 100 }, { x: 140, y: 5, w: 100, h: 100 }])
assert.equal(inf.autoLayout.direction, 'horizontal'); assert.equal(inf.autoLayout.gap, 50); assert.deepEqual(inf.order.map((l) => l.x), [0, 140, 300])

// plan 60 4.1 — a group is a container too, its type kept: its children (relative to it) at 20, 130, 240, it hugs to 360
const grp = { id: 'g', type: 'group', x: 300, y: 300, w: 1, h: 1, autoLayout: { ...AUTO_LAYOUT, gap: 10, padding: pad20 }, children: ['p', 'q', 'r'].map((id) => ({ id, type: 'shape', x: 0, y: 0, w: 100, h: 100 })) }
const gPage = reflowAutoLayout([], [grp])
assert.equal(gPage[0].type, 'group'); assert.deepEqual(gPage[0].children.map((c) => c.x), [20, 130, 240]); assert.equal(gPage[0].w, 360)
// a group nested in an auto layout group is laid too, and the outer one hugs it
const nest = reflowAutoLayout([], [{ ...grp, children: [{ ...grp, id: 'g2', x: 0, y: 0 }, { id: 's', type: 'shape', x: 0, y: 0, w: 100, h: 100 }] }])
assert.deepEqual(nest[0].children.map((c) => c.x), [20, 390]); assert.equal(nest[0].w, 510)
// wrap's own line gap: gap 10 along the line, 30 between lines; the second line 30 below the first (y 20 + 100 + 30)
r = layoutStack({ w: 260, h: 0 }, { ...AUTO_LAYOUT, direction: 'wrap', gap: 10, lineGap: 30, padding: pad20, sizeW: 'fixed' }, three)
assert.deepEqual(r.kids.map((k) => [k.x, k.y]), [[20, 20], [130, 20], [20, 150]]); assert.equal(r.h, 270)
// a layer dropped into the stack between the first and second member joins there (index 1), not at the end
const d = { id: 'd', type: 'shape', x: 100 + 125 - 50, y: 80, w: 100, h: 100 }
const before = [...page, d]
const dropped = reflowAutoLayout(before, before.map((l) => (l.id === 'd' ? { ...l, frameId: 'f' } : l)))
assert.deepEqual(dropped.filter((l) => l.frameId === 'f').map((l) => l.id), ['a', 'd', 'b', 'c'])
assert.deepEqual(rel(dropped), [['a', 20], ['d', 130], ['b', 240], ['c', 350]])
// joining from outside the box (the layers list's drop) keeps its place in the order
const far = before.map((l) => (l.id === 'd' ? { ...l, x: 2000 } : l))
assert.deepEqual(reflowAutoLayout(far, far.map((l) => (l.id === 'd' ? { ...l, frameId: 'f' } : l))).filter((l) => l.frameId === 'f').map((l) => l.id), ['a', 'b', 'c', 'd'])
// a frame turned 30 degrees lays its members out in its own turned box: their centres on a line at 30 degrees, 110 apart
/* its members carry its turn, as turning a frame writes (frame.js turnMembers) */
const kid30 = (id) => ({ ...kid(id), rotation: 30 })
const turned = reflowAutoLayout([], [{ ...frame, rotation: 30 }, kid30('a'), kid30('b'), kid30('c')])
const cs = turned.filter((l) => l.frameId).map((l) => [l.x + l.w / 2, l.y + l.h / 2])
for (let i = 1; i < 3; i++) {
  const deg = (Math.atan2(cs[i][1] - cs[i - 1][1], cs[i][0] - cs[i - 1][0]) * 180) / Math.PI
  assert.ok(Math.abs(deg - 30) < 0.5, `centres at ${deg} degrees`); assert.ok(Math.abs(Math.hypot(cs[i][0] - cs[i - 1][0], cs[i][1] - cs[i - 1][1]) - 110) < 1e-6)
}
// its first member's centre, unturned about the frame's centre, is 20 + 50 in from the frame's left and top
const tf = turned[0], tcx = tf.x + tf.w / 2, tcy = tf.y + tf.h / 2, rad = (-30 * Math.PI) / 180
const ux = tcx + (cs[0][0] - tcx) * Math.cos(rad) - (cs[0][1] - tcy) * Math.sin(rad), uy = tcy + (cs[0][0] - tcx) * Math.sin(rad) + (cs[0][1] - tcy) * Math.cos(rad)
assert.ok(Math.abs(ux - (tf.x + 70)) < 1e-6 && Math.abs(uy - (tf.y + 70)) < 1e-6)
// a turned hugging frame grows from its own top left corner as it lies on the page
const corner = (f) => { const c = [f.x + f.w / 2, f.y + f.h / 2], a = ((f.rotation ?? 0) * Math.PI) / 180; return [c[0] - (f.w / 2) * Math.cos(a) + (f.h / 2) * Math.sin(a), c[1] - (f.w / 2) * Math.sin(a) - (f.h / 2) * Math.cos(a)] }
const t0 = { ...frame, w: 360, h: 140, rotation: 30 }
const grown = reflowAutoLayout([], [t0, kid30('a'), kid30('b'), kid30('c'), kid30('e')])
assert.equal(grown[0].w, 470); assert.ok(corner(grown[0]).every((v, i) => Math.abs(v - corner(t0)[i]) < 1e-6))
// a member turned against its frame (90 on a 100 by 50) stacks by its turned footprint, 50 wide, and keeps its own size
const stood = reflowAutoLayout([], [frame, kid('a'), { ...kid('b'), w: 100, h: 50, rotation: 90 }, kid('c')])
assert.deepEqual(rel(stood).map(([, x]) => x), [20, 130 + 25 - 50, 190]); assert.equal(stood[0].w, 310)
assert.deepEqual([stood[2].w, stood[2].h], [100, 50])

// Hug only where it means something: a rectangle member has fixed and fill, a text member fixed, hug and fill
const { sizingOptions } = await vite.ssrLoadModule('/src/editor/shell/properties/AutoLayout.jsx')
const rect = page.find((l) => l.id === 'a')
assert.deepEqual(sizingOptions(rect, page, 'w').map((o) => o.value), ['fixed', 'fill'])
assert.deepEqual(sizingOptions({ ...rect, type: 'text' }, page, 'h').map((o) => o.value), ['fixed', 'hug', 'fill'])
assert.deepEqual(sizingOptions(page[0], page, 'w').map((o) => o.value), ['fixed', 'hug'])
assert.deepEqual(sizingOptions(gPage[0].children[0], gPage, 'w').map((o) => o.value), ['fixed', 'fill'])

// First on top: the list's last member is laid first
const first = reflowAutoLayout([], [{ ...frame, autoLayout: { ...frame.autoLayout, stacking: 'first' } }, kid('a'), kid('b'), kid('c')])
assert.deepEqual(first.filter((l) => l.frameId).map((l) => l.x - 100), [240, 130, 20])

await vite.close()
console.log('autoLayout: all checks pass')
