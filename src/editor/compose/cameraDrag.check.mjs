// Camera drag reaches the engine (plan 77 1.34, the walk's fix in 1.10): run with `node src/editor/compose/cameraDrag.check.mjs`.
// The switch rides with the chain to the picture a picture-filled shape draws, and the engine canvases swallow the
// press as it bubbles (in React's capture phase the press never reached the canvas's orbit controls).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const src = readFileSync(new URL('./LayerRenderer.jsx', import.meta.url), 'utf8')
assert.equal((src.match(/onPointerDownCapture=\{camDrag/g) ?? []).length, 0, 'an engine canvas swallows the press in the capture phase')
assert.equal((src.match(/onPointerDown=\{camDrag \? \(e\) => e\.stopPropagation\(\)/g) ?? []).length, 3, 'the three engine canvases swallow it as it bubbles')

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/^@kolkrabbi\//] } })
try {
  const { expandLayer } = await vite.ssrLoadModule('/src/editor/compose/layerModel.js')
  const shape = { id: 's', type: 'shape', kind: 'rect', x: 0, y: 0, w: 100, h: 100, visible: true, cameraDrag: true,
    fill: { type: 'image', src: 'x.png', mode: 'fill' }, filters: [{ id: 'gl-scan', key: 'f1', params: {} }] }
  const first = expandLayer(shape)[0]
  assert.equal(first.cameraDrag, true, 'the switch reaches the vehicle that draws the chain')
  assert.ok(Array.isArray(first.filters) && first.filters.length === 1)
  console.log('camera drag: 3 of 3 hold')
} finally {
  await vite.close()
}
