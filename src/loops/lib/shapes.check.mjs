// node src/loops/lib/shapes.check.mjs: the one shape library, and Shape on every loop (plan 120 1.1, 1.2).
// One module lists the shapes; the three old lists are gone; every id one of them could have written into a saved file
// still opens and gives a path back; and every loop but the four named carries a Shape section, off until picked.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const bad = []
const ok = (cond, msg) => { if (!cond) bad.push(msg) }

/* 1.1: one module, and the old lists gone */
for (const f of ['src/loops/penrose/shapes.js', 'src/loops/pattern/shapes.js', 'src/editor/modes/pattern/shapes.js']) ok(!existsSync(f), `${f} is still in the tree`)
const sources = readdirSync('src', { recursive: true }).filter((f) => /\.(js|jsx)$/.test(f)).map((f) => join('src', f))
for (const f of sources) {
  const text = readFileSync(f, 'utf8')
  for (const name of ['SHAPE_SOURCES', 'SOURCE_OPTIONS', 'TILE_SHAPE_OPTIONS']) ok(!text.includes(name), `${f} still names ${name}`)
  ok(!/from '[^']*(penrose\/shapes|pattern\/shapes)(\.js)?'/.test(text), `${f} still imports an old shape list`)
}
const S = await load('./shapes.js')
ok(Array.isArray(S.SHAPES) && S.SHAPES.length > 10, 'the module exports no shapes')
ok(new Set(S.SHAPES.map((s) => s.id)).size === S.SHAPES.length, 'a shape id is listed twice')
for (const s of S.SHAPES) ok(s.id && s.label && s.group, `shape ${s.id} lacks an id, a label or a group`)
ok(typeof S.shapeOptions === 'function' && S.shapeOptions().every((o) => o.divider || (o.value && o.label)), 'shapeOptions gives no options')

/* every id the three old lists could write */
const SVG = '<svg viewBox="0 0 10 10"><path d="M0 0H10V10H0Z"/></svg>'
const OLD = {
  penrose: ['none', 'glyph', 'custom', 'circle', 'triangle', 'square', 'hexagon', 'star', 'blob', 'ring'],
  pattern: ['glyph', 'prim:circle', 'prim:square', 'prim:triangle', 'prim:diamond', 'prim:hexagon', 'prim:plus', 'prim:bar', 'prim:star', 'abstract:abstract-01', 'abstract:abstract-02', 'abstract:abstract-03', 'abstract:abstract-06', 'custom'],
  editor: ['abstract:abstract-01', 'abstract:abstract-02', 'abstract:abstract-03', 'abstract:abstract-06', 'custom'],
  source: ['circle', 'triangle', 'square', 'hexagon', 'star', 'blob', 'ring', 'custom', 'image'],
}
const OWN = { none: 'none', glyph: 'glyph', image: 'image' }   /* no outline of their own: the frame, a letter, a picture */
let opened = 0
for (const [list, ids] of Object.entries(OLD)) for (const id of ids) {
  const now = S.shapeId(id)
  ok(S.shapeKnown(now), `${list}: ${id} maps to ${now}, which is no shape`)
  if (OWN[id]) { ok(S.shapeKind(id) === OWN[id], `${list}: ${id} is not kind ${OWN[id]}`); opened++; continue }
  const path = S.shapePath(id, SVG)
  ok(path && path.paths.length > 0 && path.viewBox.length === 4 && path.viewBox.every(Number.isFinite), `${list}: ${id} gives no path`)
  ok(S.shapeSvg(id, SVG).includes('<svg'), `${list}: ${id} gives no SVG`)
  opened++
}
/* an old pattern shape that had another outline than its namesake keeps its own */
ok(S.shapePath('prim:circle').paths[0] === 'M2 12 A10 10 0 1 1 22 12 A10 10 0 1 1 2 12 Z', 'prim:circle lost its outline')
ok(S.shapeId('prim:circle') === 'circle' && S.shapeId('prim:diamond') === 'diamond', 'an old pattern id does not map to its new one')
/* a library mark and a bucket file are values that carry what they are */
ok(S.shapeKind('mark:flow-01') === 'svg' && S.shapeKind('svg:https://x.test/a.svg') === 'svg', 'a library mark or a bucket file is not an SVG shape')
ok(S.shapeUrlOf('svg:https://x.test/a.svg') === 'https://x.test/a.svg', 'a bucket shape does not carry its address')
const rows = [{ key: 'marks/a b.svg' }, { key: 'marks/x.png' }, { key: 'kol-3d/m.glb' }, { key: 'UP.SVG' }]
const fromBucket = S.bucketShapes(rows, (r) => `https://x.test/${r.key}`)
ok(fromBucket.length === 2 && fromBucket[0].id === 'svg:https://x.test/marks/a b.svg' && fromBucket[0].label === 'a b', 'the bucket rows are not read as shapes')

/* 1.2: Shape on every loop but the four named, and off to start with */
const R = await load('../registry.js')
const loops = [...new Set([...R.PRESETS.map((p) => p.loop)])].map((id) => R.loopById(id))
const OUT = (d) => d.group === 'interface' || d.group === 'paratype' || d.group === 'lineswell' || d.group === 'shader'
const without = [], wrongly = [], on = []
for (const d of loops) {
  const rail = (d.params ?? []).filter((p) => p.rail === 'Shape')
  if (OUT(d)) { if (rail.length) wrongly.push(d.id); continue }
  if (!rail.length) { without.push(d.id); continue }
  const pick = rail.find((p) => p.picker === 'shape')
  if (!pick) { without.push(`${d.id} (no picker)`); continue }
  /* a loop that is drawn from its shape (a pattern's tile, a field read from a shape) starts with one; any other starts with none */
  if (!d.shapeOwn && pick.default !== 'none') on.push(d.id)
}
ok(!without.length, `no Shape on: ${without.join(', ')}`)
ok(!wrongly.length, `Shape on a loop that is left out: ${wrongly.join(', ')}`)
ok(!on.length, `Shape is on to start with: ${on.join(', ')}`)

await vite.close()
if (bad.length) { console.error(`shapes: ${bad.length} failed\n  ${bad.slice(0, 40).join('\n  ')}`); process.exit(1) }
console.log(`shapes: ${S.SHAPES.length} shapes in one module, ${opened} old ids open, Shape on ${loops.filter((d) => !OUT(d)).length} loops of ${loops.length}`)
