// layer model 3's migration (plan 60 1.3): run with `node src/editor/compose/layerModel.check.mjs`
// layerModel imports without file extensions (Vite's way), so it is loaded through Vite's own module loader.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] } })
const { toModel, filledRect, expandLayer, healShapesDeep } = await vite.ssrLoadModule('/src/editor/compose/layerModel.js')
const { DEFAULT_SHAPE_ID } = await vite.ssrLoadModule('/src/loops/lib/shapes.js')

const box = { id: 'a', x: 10, y: 20, w: 100, h: 50, visible: true, opacity: 1, blend: 'normal' }

/* a photo, a clip, a pattern and a generator layer become the drawn object's fill */
const img = toModel({ ...box, type: 'photo', src: 'data:x', srcType: 'image', fit: 'cover', imgW: 200 })
assert.equal(img.type, 'shape')
assert.deepEqual(img.fill, { src: 'data:x', srcType: 'image', fit: 'cover', imgW: 200, type: 'image', mode: 'crop' })
assert.equal(toModel({ ...box, type: 'photo', src: 'blob:y', srcType: 'video', fit: 'contain' }).fill.type, 'video')
assert.equal(toModel({ ...box, type: 'photo', src: 'blob:y', srcType: 'video', fit: 'contain' }).fill.mode, 'fit')
const pat = toModel({ ...box, type: 'pattern', cols: 3, color: '#fff' })
assert.deepEqual(pat.fill, { type: 'pattern', source: 'pattern', params: { cols: 3, color: '#fff' } })
assert.equal(pat.content, undefined)
assert.equal(toModel({ ...box, type: 'loop', presetId: 'p' }).fill.source, 'loop')
/* kinetic type and Generate stay rows */
assert.equal(toModel({ ...box, type: 'kinetic', comp: {} }).content[0].type, 'kinetic')

/* a model-2 host whose only row was the old layer: the row becomes the fill, a hidden row a hidden fill */
const host = { ...box, type: 'shape', kind: 'rect', color: null, stroke: null, strokeWidth: 0 }
const m2 = toModel({ ...host, content: [{ key: 'k', type: 'loop', enabled: false, params: { presetId: 'p' } }] })
assert.deepEqual(m2.fill, { type: 'pattern', source: 'loop', params: { presetId: 'p' }, hidden: true })
assert.deepEqual(m2.content, [])
/* a pattern row over the layer's own colour is an effect the user added: kept */
const fx = { ...host, color: '#f00', content: [{ key: 'k', type: 'pattern', enabled: true, params: {} }] }
assert.equal(toModel(fx), fx)
/* a clip in an image paint and the tiled pattern paint, in every place a paint sits */
const old = toModel({ ...host, fill: { type: 'image', src: 'blob:z', srcType: 'video' }, strokePaint: { type: 'pattern', tile: 32, bg: '#000' }, fills: [{ paint: { type: 'pattern' } }] })
assert.equal(old.fill.type, 'video')
assert.deepEqual([old.strokePaint.source, old.strokePaint.params.scale, old.strokePaint.params.bgOn], ['pattern', 32, true])
assert.equal(old.fills[0].paint.params.bgOn, false)
/* already model 3: the same object back */
assert.equal(toModel(img), img)

/* Insert: the drawn rectangle with the picker's paint */
const ins = filledRect('photo', { x: 0, y: 0, w: 1080, h: 1350, src: null, fit: 'cover' }, { src: 'data:x', srcType: 'image', name: 'N' })
assert.deepEqual(ins, { x: 0, y: 0, w: 1080, h: 1350, name: 'N', kind: 'rect', color: '#d9d9d9', fillOpacity: 0.2, fill: { src: 'data:x', fit: 'cover', srcType: 'image', type: 'image', mode: 'fill' } })

/* one renderer: a picture on a fill row draws as the photo layer, as the own fill does */
const rows = expandLayer({ ...host, color: '#fff', fills: [{ paint: { type: 'image', src: 'data:x', srcType: 'image', mode: 'fill' } }] })
assert.ok(rows.some((v) => v.type === 'photo' && v.src === 'data:x'))
assert.ok(!rows.some((v) => v.fill?.type === 'image'))

/* a pattern shape id the catalog no longer holds heals to the default, wherever the pattern sits; a known one stays */
assert.equal(toModel({ ...box, type: 'pattern', shapeId: 'gone' }).fill.params.shapeId, DEFAULT_SHAPE_ID)
/* `circle` is a shape again since the lists became one (plan 120 1.1), so a file that names it draws a circle */
assert.equal(toModel({ ...box, type: 'pattern', shapeId: 'circle' }).fill.params.shapeId, 'circle')
const m3 = [{ ...host, fill: { type: 'pattern', source: 'pattern', params: { shapeId: 'gone' } }, children: [{ ...host, content: [{ key: 'r', type: 'pattern', params: { shapeId: 'gone' } }] }] }]
const h = healShapesDeep(m3)
assert.equal(h[0].fill.params.shapeId, DEFAULT_SHAPE_ID)
assert.equal(h[0].children[0].content[0].params.shapeId, DEFAULT_SHAPE_ID)
const ok3 = [{ ...host, fill: { type: 'pattern', source: 'pattern', params: { shapeId: DEFAULT_SHAPE_ID } } }]
assert.equal(healShapesDeep(ok3), ok3)

await vite.close()
console.log('layerModel.check: ok')
