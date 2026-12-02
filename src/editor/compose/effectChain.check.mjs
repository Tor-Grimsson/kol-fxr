// The effect chain's rules (plan 77 W1): run with `node src/editor/compose/effectChain.check.mjs`.
// A binding inside a Layer Effects row resolves; the chain keeps its render tiers in order; the Camera drag switch
// drives an orbit effect; the one effectHost rule reads the vehicle that carries the chain (a picture fill takes GL).
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/^@kolkrabbi\//] } })
try {
  const { resolveLayer, layerTracks } = await vite.ssrLoadModule('/src/editor/params/resolve.js')
  const { inTierOrder, cameraDragOn } = await vite.ssrLoadModule('/src/editor/compose/filterChain.js')
  const { effectHost } = await vite.ssrLoadModule('/src/editor/compose/inspectors/effectCategories.js')

  /* 1. a keyframed param in layer.effects[i].params resolves to its value at t */
  const track = { bind: 'track', keys: [{ t: 0, v: 0, easing: 'linear' }, { t: 1, v: 10, easing: 'linear' }] }
  const fx = resolveLayer({ id: 'a', effects: [{ id: 'drop-shadow', key: 'e1', params: { blur: track } }] }, { t: 0.5 })
  assert.equal(fx.effects[0].params.blur, 5, 'a Layer Effects binding resolves')

  /* 2. tiers: canvas, pixi, engine; any other order refused */
  const k = (s) => s
  assert.equal(inTierOrder([undefined, undefined, 'pixi', 'engine'], k), true)
  assert.equal(inTierOrder(['pixi', undefined], k), false, 'a canvas stage after a pixi stage')
  assert.equal(inTierOrder(['engine', 'pixi'], k), false, 'anything after the engine')

  /* 3. Camera drag: the tool, or the switch; never with orbit: false or a def without orbit */
  const orbit = { orbit: true }
  assert.equal(cameraDragOn(orbit, {}, { cameraDrag: true }, false), true, 'the switch alone turns it on')
  assert.equal(cameraDragOn(orbit, {}, {}, false), false)
  assert.equal(cameraDragOn(orbit, {}, {}, true), true, 'the Orbit tool alone')
  assert.equal(cameraDragOn(orbit, { orbit: false }, { cameraDrag: true }, true), false)
  assert.equal(cameraDragOn({}, {}, { cameraDrag: true }, true), false)

  /* 4. effectHost: a picture in model 3 (a rect with an image fill) takes GL; a plain rect does not; an engine loop
     takes the canvas and pixi tiers */
  const box = { id: 'p', x: 0, y: 0, w: 100, h: 100, type: 'shape', kind: 'rect' }
  assert.deepEqual(effectHost({ ...box, fill: { type: 'image', src: 'x.png', mode: 'fill' } }), { effectable: true, engineHost: true, engineLoop: false })
  assert.deepEqual(effectHost({ ...box, color: '#fff' }), { effectable: true, engineHost: false, engineLoop: false })
  assert.deepEqual(effectHost({ ...box, type: 'loop', loopId: 'iridescent' }), { effectable: true, engineHost: false, engineLoop: true })
  assert.deepEqual(effectHost({ ...box, type: 'photo', src: 'x.png' }), { effectable: true, engineHost: true, engineLoop: false })
  /* 5. the dock's tracks (plan 77 1.30): the layer's own, an effect's setting, a Layer Effects setting; each patch
     writes its keys back in place and leaves the rest */
  const keyed = { id: 'k', rotation: track, filters: [{ id: 'filter-blur', params: { blurRadius: track, other: 1 } }], effects: [{ id: 'drop-shadow', params: { blur: track } }] }
  const trs = layerTracks(keyed)
  assert.deepEqual(trs.map((t) => t.key), ['rotation', 'blurRadius', 'blur'])
  const moved = [{ t: 0.25, v: 3, easing: 'linear' }]
  assert.deepEqual(trs[0].patch(moved), { rotation: { bind: 'track', keys: moved } })
  const f = trs[1].patch(moved).filters
  assert.deepEqual(f[0].params, { blurRadius: { bind: 'track', keys: moved }, other: 1 })
  assert.deepEqual(trs[2].patch(moved).effects[0].params.blur.keys, moved)
  assert.equal(layerTracks({ id: 'n', filters: [{ id: 'x', params: { a: 1 } }] }).length, 0)
  console.log('effect chain: 5 of 5 rules hold')
} finally {
  await vite.close()
}
