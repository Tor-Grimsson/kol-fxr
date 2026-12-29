// Morfx's melting engine (review 2026-12-29 P7): run with `node src/morfx/engine.check.mjs`, drawn with the real Rot file.
// The loop closes, a letter under the point melts into one shape with its holes closed, one out of reach is its own
// outline, neighbours do not touch, a frame moves on smoothly, and the handles move the settings they stand for.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, ssr: { noExternal: [/^@kolkrabbi\//] } })
try {
  const { frameSvg, letters, pointAt } = await vite.ssrLoadModule('/src/morfx/engine.js')
  const { shapeOf } = await vite.ssrLoadModule('/src/morfx/outline.js')
  const { handles, dragHandle, alongDiagonal, farCorner } = await vite.ssrLoadModule('/src/morfx/construction.js')
  const { START } = await vite.ssrLoadModule('/src/morfx/settings.js')
  const url = `data:font/ttf;base64,${readFileSync(new URL('../../public/fonts/TG/TGRotVF.ttf', import.meta.url)).toString('base64')}`
  const font = { url, axes: [{ tag: 'wdth', min: 64, max: 172, def: 100 }, { tag: 'wght', min: 100, max: 900, def: 400 }] }
  const shape = await shapeOf(font)
  const box = { w: 1080, h: 1350, shape }
  const area = (p) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1] } return a / 2 }
  const ink = (g) => Math.abs(g.loops.reduce((a, l) => a + area(l), 0))

  /* 1. the loop closes, on every path */
  for (const path of ['eight', 'diagonal', 'across', 'circle']) {
    const m = { ...START(), path }
    const a = letters(m, font, 0, box).glyphs, b = letters(m, font, 1, box).glyphs
    a.forEach((g, i) => assert.ok(Math.abs(ink(g) - ink(b[i])) < 1, `${path}: t=0 and t=1 draw the same`))
  }

  /* 2. 'across' at t=0.25 is the frame's centre. Alone there, each letter with a hole or two parts is one shape, no hole */
  const m = { ...START(), path: 'across' }
  for (const ch of 'oeiHBÖ8') {
    const rest = letters({ ...m, text: ch, intensity: 0 }, font, 0.25, box).glyphs[0]
    const under = letters({ ...m, text: ch }, font, 0.25, box).glyphs[0]
    assert.equal(under.loops.length, 1, `${ch} under the field is one shape`)
    assert.ok(ink(under) > 2 * ink(rest), `${ch} swells`)
  }
  assert.equal(letters({ ...m, text: 'o', intensity: 0 }, font, 0.25, box).glyphs[0].loops.length, 2, 'o at rest keeps its hole')

  /* 3. a letter out of reach is its own outline at weight min, point for point */
  const far = letters({ ...m, text: 'o          o', size: 200, reach: 0.3 }, font, 0.25, box).glyphs[0]
  const own = shape('o', { wght: 100, wdth: 100 })
  assert.equal(far.f, 0); assert.equal(Math.round(far.vf.wght), 100)
  const xs = (l) => l.filter((_, i) => i % 2 === 0)
  assert.ok(Math.abs((Math.max(...xs(far.loops[0])) - Math.min(...xs(far.loops[0]))) - 200 * (Math.max(...xs([...own.xy])) - Math.min(...xs([...own.xy])))) < 0.01, 'its width is the font\'s own')

  /* the last ink (side 1) or the first (side -1) on each row of ten: leaning letters nest, so they are held apart row by row */
  const rowsOf = (g, side) => {
    const out = new Map()
    for (const l of g.loops) for (let i = 0; i < l.length; i += 2) { const y = Math.round(l[i + 1] / 10), was = out.get(y); if (was == null || (l[i] - was) * side > 0) out.set(y, l[i]) }
    return out
  }
  /* 4. round the default loop: every letter is drawn, neighbours in a line keep apart, and a small step in time is a
     small step in ink: under 6 in a hundred for a tenth of a frame at 60 a second, the most being a hole that shuts */
  for (let i = 0; i < 240; i++) {
    const { glyphs } = letters(START(), font, i / 240, box), after = letters(START(), font, i / 240 + 1 / 2400, box).glyphs
    glyphs.forEach((g, k) => {
      const next = glyphs[k + 1]
      assert.ok(g.loops.length > 0 && g.loops.every((l) => l.every(Number.isFinite)), `frame ${i}: ${g.ch} is drawn`)
      if (next && next.line === g.line) for (const [y, x] of rowsOf(g, 1)) assert.ok(x < (rowsOf(next, -1).get(y) ?? Infinity), `frame ${i}: ${g.ch} and ${next.ch} keep apart`)
      const a = ink(g), b = ink(after[k])
      assert.ok(Math.abs(a - b) < 0.06 * a, `frame ${i}: ${g.ch} moves on smoothly (${a | 0} to ${b | 0})`)
    })
  }

  /* 5. a font with no axes still melts */
  const bare = { url, axes: [] }
  const plain = letters({ ...m, text: 'o' }, bare, 0.25, { ...box, shape: await shapeOf(bare) }).glyphs[0]
  assert.deepEqual(plain.vf, {}, 'no axes set on a font without them')
  assert.equal(plain.loops.length, 1, 'and its hole closes')

  /* 6. the handles: the curve's inner points and the reach, on the diagonal, each moving its own setting */
  const s = START()
  assert.deepEqual(handles(s).map((x) => Math.round(x.k * 100)), [25, 57, 100])
  const P = pointAt(s, 0.1, 1080, 1350), c = farCorner(P, 1080, 1350)
  assert.ok(Math.abs(alongDiagonal({ x: P.x + (c.x - P.x) * 0.4, y: P.y + (c.y - P.y) * 0.4 }, P, 1080, 1350) - 0.4) < 1e-9)
  const [near] = handles(s), moved = dragHandle(s, near.id, 0.4)
  assert.deepEqual(handles({ ...s, ...moved.patch }).map((x) => Math.round(x.k * 100)), [40, 57, 100], 'a curve point follows its handle')
  assert.equal(dragHandle(s, 'reach', 0.6).patch.reach, 0.6, 'the reach follows its handle')

  /* 7. the construction is the screen's: an export asks for none */
  assert.match(frameSvg(s, font, 0, { ...box, guides: true }), /data-morfx-handle/)
  assert.doesNotMatch(frameSvg(s, font, 0, box), /data-morfx|stroke|<text/, 'an export is paths alone')
  console.log('morfx engine: ok')
} finally { await vite.close() }
