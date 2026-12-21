// Morfx's field engine (plan 118 1.1): run with `node src/morfx/engine.check.mjs`.
// The loop closes (t=0 draws what t=1 draws), a letter under the point sits at weight max, one outside the reach at weight min.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/^@kolkrabbi\//] } })
try {
  const { frameSvg, layout } = await vite.ssrLoadModule('/src/morfx/engine.js')
  const { START } = await vite.ssrLoadModule('/src/morfx/settings.js')
  const font = { family: 'TG Rot', axes: [{ tag: 'wdth', min: 64, max: 172, def: 100 }, { tag: 'wght', min: 100, max: 900, def: 400 }] }
  /* a stand-in advance: wider with wdth and wght, as a real face is */
  const measure = (ch, vf, size) => size * 0.55 * ((vf.wdth ?? 100) / 100) * (0.8 + (vf.wght ?? 400) / 2000)
  const box = { w: 1080, h: 1350, measure }

  /* 1. the loop closes, on every path */
  for (const path of ['diagonal', 'across', 'circle']) {
    const m = { ...START(), path }
    assert.equal(frameSvg(m, font, 1, box), frameSvg(m, font, 0, box), `${path}: t=0 and t=1 draw the same`)
  }

  /* 2. at t=0.25 the 'across' point is at the frame's centre: the centred letter sits under it, the far one is out of reach */
  const m = { ...START(), path: 'across', text: 'H          H', size: 200, reach: 0.05, random: 0, pull: 0, weightMin: 120, weightMax: 880 }
  const solo = layout({ ...m, text: 'H' }, font, 0.25, box).glyphs[0]
  assert.equal(Math.round(solo.vf.wght), 880, 'a letter under the point is at weight max')
  const pair = layout(m, font, 0.25, box).glyphs.filter((g) => g.ch === 'H')
  assert.equal(Math.round(pair[0].vf.wght), 120, 'a letter outside the reach is at weight min')
  assert.equal(Math.round(pair[1].vf.wght), 120, 'and the other side too')

  /* 3. a font with no axes still moves, by stretch */
  const bare = { family: 'X', axes: [] }
  const g = layout({ ...m, text: 'H', stretch: 0.5 }, bare, 0.25, box).glyphs[0]
  assert.deepEqual(g.vf, {}, 'no axes set on a font without them')
  assert.match(frameSvg({ ...m, text: 'H', stretch: 0.5 }, bare, 0.25, box), /scale\(1 1\.500\)/, 'stretch still moves it')
  console.log('morfx engine: ok')
} finally { await vite.close() }
