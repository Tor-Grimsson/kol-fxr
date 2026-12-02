/* node src/generate/lineSwell.engine.check.mjs — Line Swell's engine against his reorganized canvas (plan 76 W4.2, W4.3).
 *
 * The reference is the canvas's own `line-swell.js` and `wave-organism.js` (`lineSwell.organized.fixture/`, copied from
 * kol-branding `05-logo-shapes/_files/canvas-organized/project`), run here as the boards run it, with one thing swapped:
 * the board drew its source on a browser canvas and read the pixels back, which node has not got, so its `getField` is
 * the port's (`engine/core.js`, the first port's pure scan). Everything else is his code, workarounds and all. Each
 * board's settings are its own `data-props` defaults (`boards.json`); a letter is the pixel font on both sides.
 *   4.2  every board both canvases share draws, at its defaults, the reorganized engine's path, transform and colours,
 *        string for string; the 17 loops fxr had still load (their ids, every control name they had), and a file saved
 *        on the first engine draws as it did (the first port, `lineSwell.first.fixture/`, at the first spec's defaults).
 *   4.3  16 new loops in Labs and the Randomiser's group, each drawing at its defaults the reorganized board; a variant
 *        number loads its tile's values, all of them, and the tile draws what his board draws on that number; a slot
 *        kept in the values survives a save and a reopen (JSON) and loads back. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { SPEC, defaultsOf, drawForm } from './lineSwell/index.js'
import { LINE_SWELL_LOOPS, LINE_SWELL_LOOP_PRESETS, boardAt } from './lineSwell/labs.js'
import { tilesOf, tileAt, slotOf } from './lineSwell/tiles.js'
import * as E from './lineSwell/engine/index.js'
import * as FIRST from './lineSwell.first.fixture/source.js'
import { pixelRings } from './glyphs.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const dir = path.join(here, 'lineSwell.organized.fixture')
const { boards } = JSON.parse(fs.readFileSync(path.join(dir, 'boards.json'), 'utf8'))
const firstSpec = JSON.parse(fs.readFileSync(path.join(here, 'lineSwell.first.fixture/spec.json'), 'utf8'))

/* his engine, its getField the port's */
let src = fs.readFileSync(path.join(dir, 'line-swell.js'), 'utf8')
const at = src.indexOf('  function getField(s, img) {')
let depth = 0, end = at
for (; end < src.length; end++) { if (src[end] === '{') depth++; else if (src[end] === '}' && --depth === 0) break }
src = src.slice(0, at) + '  function getField(s, img) { return __field(s, img || __env); }' + src.slice(end + 1)
const win = {}
const ctx = { window: win, Math, isFinite, isNaN, console, __field: E.getField, __env: {} }
vm.runInNewContext(src + ';' + fs.readFileSync(path.join(dir, 'wave-organism.js'), 'utf8'), ctx)
const R = win.LineSwell, WO = win.WaveOrganism

const letterEnv = (ch) => (ch ? { rings: pixelRings([...String(ch)].pop()).map((r) => r.map(([x, y]) => [(x * 5) / 7, y])) } : {})
/* a board's defaults; an image board with its library mark off (a mark is drawn by the browser, which node has not
   got: the lit sphere stands in on both sides) and on no tile (his Upload and Inverted sit on a tile's library mark) */
const defaults = (b) => {
  const v = Object.fromEntries(Object.entries(boards[b].props).filter(([k]) => !k.startsWith('$')).map(([k, c]) => [k, c.default]))
  return boards[b].call?.name && ['Image', 'Relief', 'Inverted'].includes(boards[b].call.name) ? { ...v, variant: 0, library: 'none' } : v
}
/* every path a drawing gives (radial's rings come as `dh`, vortex's ball as `ball`) */
const ink = (v) => [v.d, v.d2, v.dh, v.d3, v.ball].filter(Boolean).join('|')
const same = (a, b) => ink(a) === ink(b) && a.rot === b.rot && a.ink === b.ink && a.ground === b.ground
/* his board's call at these settings */
function board(b, p, env = {}) {
  ctx.__env = env
  const c = boards[b].call
  if (c.fn === 'vals') return R.vals(p, c.name, env)
  if (c.fn === 'master') return R.master({ preset: c.preset, ...p }, env)
  return R[c.fn](p, env)
}
const letterOf = (v) => (v.shape === 'letter' || v.letter ? v.letter || 'R' : '')

/* ── 4.2: the shared boards ─────────────────────────────────────────────────────────────────────────────────────── */
const SHARED = { blinds: 'swell-02-blinds', warp: 'fx-01-warp', radial: 'fx-02-radial', moire: 'fx-03-moire', pinch: 'fx-04-pinch', flow: 'fx-05-flow', rotor: 'fx-06-rotor', vortex: 'fx-07-vortex' }
let shared = 0
for (const [form, b] of Object.entries(SHARED)) {
  const v = defaultsOf(form), env = form === 'blinds' ? letterEnv(letterOf(v)) : {}
  const mine = drawForm(form, v, env), his = board(b, defaults(b), env)
  assert.ok(ink(mine).length > 8, `${form} draws at its defaults`)
  assert.ok(same(mine, his), `${form} draws his reorganized board at its defaults (d ${ink(mine).length} / ${ink(his).length}, ${mine.rot} / ${his.rot}, ${mine.ink} ${mine.ground} / ${his.ink} ${his.ground})`)
  shared++
}
for (const [id, b] of [['band', 'shape-03-band'], ['capsules', 'shape-05-capsules']]) {
  const spec = SPEC.loops[id], v = Object.fromEntries(spec.sections.flatMap((s) => s.controls.map((c) => [c.name, c.default])))
  for (const t of [0, 0.3, 0.7]) assert.equal(boardAt(spec, v, t).d, WO[boards[b].call.fn](defaults(b), t).d, `${id} draws his reorganized board at t ${t}`)
  shared++
}

/* the 17 loops fxr had: their ids, and every control name they had, so a saved file finds its values */
const ids = new Set(LINE_SWELL_LOOPS.map((l) => l.id))
const old = [...Object.keys(firstSpec.forms).map((f) => `lineswell-${f}`), ...Object.keys(firstSpec.loops).map((l) => `lineswell-${l}`)]
assert.equal(old.length, 17)
for (const id of old) assert.ok(ids.has(id), `${id} still loads`)
const names = (f) => [...f.sections, ...(f.motion ? [{ controls: f.motion.controls }] : [])].flatMap((s) => s.controls.map((c) => c.name))
for (const [id, f] of [...Object.entries(firstSpec.forms), ...Object.entries(firstSpec.loops)]) {
  const now = new Set(names(SPEC.forms[id] ?? SPEC.loops[id]))
  for (const n of names(f)) assert.ok(now.has(n), `${id}.${n} is still a control`)
}
/* a file saved on the first engine: each of its forms at the first spec's defaults (the values a saved row carries),
   and every preset he had, through the first port and through this engine */
const firstDefaults = (f) => Object.fromEntries([...f.left.map((c) => [c.name, undefined]), ...f.sections.flatMap((s) => s.controls.map((c) => [c.name, c.default]))])
const firstDraw = (f, v, env) => (f.call.fn === 'vals' ? FIRST.vals(v, f.call.name, env) : FIRST[f.call.fn](v, env))
let saved = 0, savedSame = 0
for (const [id, f] of Object.entries(firstSpec.forms)) {
  const cases = [firstDefaults(f), ...(firstSpec.presets[id] ?? []).map((p) => p.values)]
  for (const v of cases) {
    const env = letterEnv(id === 'master' ? v.letter : letterOf(v)), a = firstDraw(f, v, env), b = drawForm(id, v, env)
    saved++
    if (ink(a) === ink(b) && a.rot === b.rot && a.ink === b.ink) savedSame++
  }
}
assert.equal(savedSame, saved, 'a file saved on the first engine draws as it did')

/* ── 4.3: the new forms ─────────────────────────────────────────────────────────────────────────────────────────── */
const firstIds = new Set(Object.keys(firstSpec.forms))
const added = Object.keys(SPEC.forms).filter((f) => !firstIds.has(f))
assert.equal(added.length, 16, '16 new forms')
const loops = added.map((f) => `lineswell-${f}`)
for (const id of loops) assert.ok(ids.has(id), `${id} is a Labs loop`)
const inGroup = new Set(LINE_SWELL_LOOP_PRESETS.map((p) => p.loop))
for (const id of loops) assert.ok(inGroup.has(id), `${id} is in the lineswell group the Randomiser rolls`)
const picker = new Set(SPEC.tiles.flatMap((g) => g.items.map((t) => t.form)))
for (const f of added) assert.ok(picker.has(f), `${f} is in the Effects picker (a layer effect)`)
let drawn = 0
for (const form of added) {
  const b = SPEC.forms[form].board, v = defaultsOf(form), env = letterEnv(letterOf(v))
  const mine = drawForm(form, v, env), his = board(b, defaults(b), env)
  assert.ok(ink(mine).length > 8, `${form} draws at its defaults`)
  assert.ok(same(mine, his), `${form} draws his board at its defaults (d ${ink(mine).length} / ${ink(his).length}, ${mine.rot} / ${his.rot}, ${mine.ink} ${mine.ground} / ${his.ink} ${his.ground})`)
  drawn++
}

/* a variant number loads its tile: every control set, and the drawing his board makes on that number */
const HIS_SHEET = { 'swell-telescope': 1, 'swell-taper': 1, 'swell-dash': 1, 'piano-shape-half': 1, 'piano-shape': 1 }
let tiles = 0, tilesHis = 0, tilesAsked = 0
for (const form of Object.keys(SPEC.forms).filter((f) => tilesOf(f).length)) {
  const controls = Object.keys(defaultsOf(form)), all = tilesOf(form)
  for (let n = 0; n < all.length; n++) {
    const t = tileAt(form, n, {})
    for (const k of controls) assert.ok(t.values[k] !== undefined, `${form} tile ${n} sets ${k}`)
    assert.equal(t.values.variant, n)
    tiles++
    /* his board on the same number: the gen and image boards (vals and master resolve it inside), the gradient's sheet */
    const f = SPEC.forms[form], b = f.board
    if (n === 0 || !(f.call.fn === 'vals' || HIS_SHEET[form] || form === 'gradient')) continue
    const v = { ...t.values, library: 'none' }, env = letterEnv(letterOf(v))
    let his
    if (form === 'gradient') {
      const stops = [[20, 60], [35, 65], [50, 90]], dirs = [0, 45, 90, 135, 180, 225, 270, 315]
      ctx.__env = env
      his = n === 1 ? R.gradient(defaults(b)) : R.gradient({ preset: E.GRAD_TILES[(n - 2) % 13], variant: 0, gradientAngle: dirs[(n - 2) % 8], start: stops[(n - 2) % 3][0], end: stops[(n - 2) % 3][1] })
    } else his = board(b, { ...defaults(b), variant: n, library: 'none' }, env)
    const mine = drawForm(form, v, env)
    tilesAsked++
    if (same(mine, his)) tilesHis++
    else assert.fail(`${form} tile ${n} draws his board's variant ${n} (d ${ink(mine).length} / ${ink(his).length}, ${mine.rot} / ${his.rot})`)
  }
}
/* a saved slot: Save keeps the settings in the values, a save and a reopen keep it, its number loads it back */
const form = 'swell-telescope', mine = { ...defaultsOf(form), count: 21, thick: 0.4 }
const kept = JSON.parse(JSON.stringify({ ...mine, slots: [slotOf(mine)] }))
const n = tilesOf(form, kept).length - 1, back = tileAt(form, n, kept)
assert.equal(back.slot, 0)
assert.deepEqual(slotOf(back.values), slotOf(mine), 'the slot loads back the settings it saved')

console.log(`line swell engine: ${shared} shared boards draw his reorganized engine at their defaults; 17 loops load, ${saved} first-engine drawings unchanged (${savedSame}); ${drawn} of 16 new forms draw his boards, as Labs loops and layer effects; ${tiles} tiles load every value, ${tilesHis} of ${tilesAsked} draw his board's number; a slot survives a reopen`)
