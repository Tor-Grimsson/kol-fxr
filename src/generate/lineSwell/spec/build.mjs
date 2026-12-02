/* LINE SWELL'S SPEC (plan 76 W4.2, W4.3): every form's panel, read out of his reorganized canvas's boards.
 *
 *   node src/generate/lineSwell/spec/build.mjs [project]
 *
 * [project], when given, is the reorganized canvas's `project/` folder (kol-branding
 * `docs/documentation/05-logo-shapes/_files/canvas-organized/project`): its boards' `data-props`, titles and calls are
 * read into `../../lineSwell.organized.fixture/boards.json`. Without it that fixture is read. Writes `../spec.json`.
 *
 * The base is the first canvas's spec, the 9 forms and 8 loops fxr shipped on 2026-11-19
 * (`../../lineSwell.first.fixture/spec.json`): their names stay, so a saved file opens on them unchanged. Where the
 * reorganized board is the same board (blinds, the seven line effects, Band, Capsules), its defaults, ranges and
 * options come from there, under fxr's names where the canvas renamed a control (`RENAMED`), and its new controls are
 * added (the library on warp, radial and moire). The new forms (the 12 gen effects past Blinds and Swell, the three
 * image effects, the gradient) are its boards, with the ticket's two recommendations taken:
 *   - direct values: the five boards that took offsets from a hidden preset (telescope, taper, dash, piano-shape-half,
 *     piano-shape) take the value drawn, defaulting to the preset's own (the engine's MASTER), and every shared control
 *     has one range on every effect (`SHARED`); `density` is `count` there;
 *   - one colour model: `palette` (preset, the six, custom) then ink and ground, on every effect.
 * Left behind, as the ticket says: the switches that were buttons (newSlot, removeSlot are buttons here), the Randomise
 * on the five (the Randomiser rolls them), the drag handles' switch, "view original", and the sheet's tile resolved
 * inside the engine: `variant` is a Sheet control the panel loads (`../tiles.js`). */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as LS from '../engine/index.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const fixture = path.resolve(here, '../../lineSwell.organized.fixture')
const first = JSON.parse(fs.readFileSync(path.resolve(here, '../../lineSwell.first.fixture/spec.json'), 'utf8'))
const clone = (o) => JSON.parse(JSON.stringify(o))

/* fxr's form or loop → the reorganized board it is, and the new forms' boards */
const SHARED_BOARDS = {
  blinds: 'swell-02-blinds', warp: 'fx-01-warp', radial: 'fx-02-radial', moire: 'fx-03-moire', pinch: 'fx-04-pinch',
  flow: 'fx-05-flow', rotor: 'fx-06-rotor', vortex: 'fx-07-vortex',
}
const SHARED_LOOPS = { band: 'shape-03-band', capsules: 'shape-05-capsules' }
const NEW_FORMS = [
  ['swell-sun', 'Main', 'Sun', 'Gen'], ['swell-steps', 'swell-03-steps', 'Steps', 'Gen'], ['swell-keys', 'swell-04-keys', 'Keys', 'Gen'],
  ['swell-hex', 'swell-05-hex', 'Hex', 'Gen'], ['swell-ridge', 'swell-06-ridge', 'Ridge', 'Gen'], ['swell-glyph', 'swell-07-glyph', 'Glyph', 'Gen'],
  ['swell-pulse', 'swell-08-pulse', 'Pulse', 'Gen'], ['swell-telescope', 'swell-09-telescope', 'Telescope', 'Gen'],
  ['swell-taper', 'swell-10-taper', 'Taper', 'Gen'], ['swell-dash', 'swell-11-dash', 'Dash', 'Gen'],
  ['piano-shape-half', 'piano-01-shape-half', 'Piano shape half', 'Gen'], ['piano-shape', 'piano-02-shape', 'Piano shape', 'Gen'],
  ['image-upload', 'image-01-upload', 'Upload', 'Image'], ['image-relief', 'image-02-relief', 'Relief', 'Image'],
  ['image-inverted', 'image-03-inverted', 'Inverted', 'Image'], ['gradient', 'gradient-master', 'Gradient', 'Gradient'],
]
/* the boards the checks draw against (dropped from his canvas, kept for the comparison) and the export frame */
const OTHER = ['swell-00-master', 'motion-01-wave', 'motion-02-keys', 'wave-ref-01-spikes', 'wave-ref-02-ribbon', 'wave-ref-03-center', 'landing-01-wave', 'export-frame']
/* the canvas renamed these on its boards; the engine and fxr's saved files read the first names */
const RENAMED = { pitchRatio: 'ratio', wellDepth: 'depth', planeShape: 'frame', planeX: 'x', planeY: 'y', bodyLength: 'length', bodyWidth: 'width', footSize: 'foot' }
const DROPPED = new Set(['newSlot', 'removeSlot', 'saveButton', 'handles', 'view', 'slot'])
/* one range per shared control, on every swell, image and gradient effect */
const SHARED = {
  size: { editor: 'range', min: 0.3, max: 1.5, step: 0.01 }, depth: { editor: 'range', min: 0, max: 1, step: 0.01 },
  breakUp: { editor: 'range', min: 0, max: 0.8, step: 0.01 }, pattern: { editor: 'int', min: 1, max: 99 },
  levels: { editor: 'int', min: 0, max: 8 }, count: { editor: 'int', min: 2, max: 120 },
  angle: { editor: 'range', min: 0, max: 175, step: 5, unit: '°' }, thin: { editor: 'range', min: 0, max: 1, step: 0.01 },
  thick: { editor: 'range', min: 0, max: 1, step: 0.01 }, taper: { editor: 'range', min: -1, max: 1, step: 0.01 },
  dash: { editor: 'int', min: 0, max: 120, unit: 'px' }, overhang: { editor: 'int', min: 0, max: 120, unit: 'px' },
  transition: { editor: 'range', min: 0, max: 240, step: 1, unit: 'px' }, shift: { editor: 'range', min: -1.5, max: 1.5, step: 0.05 },
  solid: { editor: 'range', min: 0, max: 1, step: 0.01 }, solidGap: { editor: 'int', min: 0, max: 120, unit: 'px' },
  keys: { editor: 'range', min: 0, max: 1, step: 0.01 },
}
const PALETTE = { name: 'palette', editor: 'enum', options: ['preset', ...Object.keys(LS.PALETTES), 'custom'], default: 'preset' }
/* vortex has a Sheet section of its own (the plane): its tiles' section says so */
const SHEET = (sections) => ({ title: sections.some((s) => s.title === 'Sheet') ? 'Sheet tiles' : 'Sheet', controls: [
  { name: 'variant', editor: 'int', min: 0, max: 99, default: 0 },
  { name: 'newSlot', editor: 'button', text: 'Save', default: false },
  { name: 'removeSlot', editor: 'button', text: 'Remove', default: false },
] })

/* ── the boards ─────────────────────────────────────────────────────────────────────────────────────────────────── */
const unq = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'")
function readBoard(dir, file) {
  const html = fs.readFileSync(path.join(dir, `${file}.dc.html`), 'utf8')
  const m = html.match(/data-props='([^']*)'/) ?? html.match(/data-props="([^"]*)"/)
  const props = JSON.parse(unq(m[1]))
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? file
  const rv = html.slice(html.indexOf('renderVals()'))
  const call = rv.match(/(LineSwell|WaveOrganism)\.(\w+)\(([^)]*)\)/)
  const name = call?.[3].match(/'(\w+)'/)?.[1] ?? null
  const preset = rv.match(/\{ preset: '(\w+)' \}/)?.[1] ?? null
  return { title, props, call: call ? { fn: call[2], ...(name ? { name } : {}), ...(preset ? { preset } : {}) } : null }
}
let boards
if (process.argv[2]) {
  const dir = path.resolve(process.argv[2])
  boards = Object.fromEntries([...Object.values(SHARED_BOARDS), ...Object.values(SHARED_LOOPS), ...NEW_FORMS.map((f) => f[1]), ...OTHER].map((b) => [b, readBoard(dir, b)]))
  fs.writeFileSync(path.join(fixture, 'boards.json'), JSON.stringify({ source: dir.replace(/^.*kol-branding/, 'kol-branding'), boards }, null, 1) + '\n')
} else boards = JSON.parse(fs.readFileSync(path.join(fixture, 'boards.json'), 'utf8')).boards
const controlsOf = (b) => Object.entries(boards[b].props).filter(([k]) => !k.startsWith('$')).map(([k, c]) => ({ name: RENAMED[k] ?? k, ...c }))

/* ── the shared forms: fxr's names and order, the reorganized board's values ─────────────────────────────────────── */
const defaultsOfForm = (f) => Object.fromEntries(f.sections.flatMap((s) => s.controls.filter((c) => c.editor !== 'button').map((c) => [c.name, c.default])))

const spec = clone(first)
spec.source = 'https://claude.ai/artifact/A7rTvoHJNvi9DrCEevJeBt'
const strip = ({ section: _s, ...c }) => c
const sameOptions = (mine, theirs) => (mine && theirs ? [...theirs, ...mine.filter((o) => !theirs.includes(o))] : theirs ?? mine)
function update(c, b) {
  const t = b.find((x) => x.name === c.name)
  if (!t) return c
  const { section: _s, options, ...r } = t
  return { ...c, ...r, ...(options || c.options ? { options: sameOptions(c.options, options) } : {}) }
}
function addMissing(sections, b, skip) {
  const have = new Set(sections.flatMap((s) => s.controls.map((c) => c.name)))
  for (const c of b) {
    if (have.has(c.name) || skip.has(c.name) || DROPPED.has(c.name) || c.name === 'variant') continue
    let s = sections.find((x) => x.title === c.section)
    if (!s) {
      /* a new section goes after the section before it on the board */
      const order = [...new Set(b.map((x) => x.section))], before = order.slice(0, order.indexOf(c.section)).reverse().find((t) => sections.some((x) => x.title === t))
      s = { title: c.section, controls: [] }
      sections.splice(before ? sections.findIndex((x) => x.title === before) + 1 : 0, 0, s)
    }
    s.controls.push(strip(c))
  }
}
const sharedRanges = (sections) => sections.forEach((s) => { s.controls = s.controls.map((c) => (SHARED[c.name] && (c.editor === 'range' || c.editor === 'int') ? { ...c, ...SHARED[c.name], default: c.default } : c)) })
for (const [id, board] of Object.entries(SHARED_BOARDS)) {
  const f = spec.forms[id], b = controlsOf(board)
  f.board = board
  f.sections = f.sections.map((s) => ({ ...s, controls: s.controls.map((c) => update(c, b)) }))
  if (f.motion) f.motion.controls = f.motion.controls.map((c) => update(c, b))
  f.left = f.left.map((c) => update(c, b))
  addMissing(f.sections, b, new Set([...(f.motion?.controls ?? []).map((c) => c.name), ...f.left.map((c) => c.name)]))
  f.sections.unshift(SHEET(f.sections))
  if (id === 'blinds') {
    f.sections.find((s) => s.title === 'Color').controls.unshift(PALETTE)
    sharedRanges(f.sections)
    /* his Blinds board sits on tile 5 of its sheet: that tile is the form's settings, its sheet made from the board's own */
    const vn = boards[board].props.variant.default, raw = defaultsOfForm(f), q = LS.presetVariant('blinds', vn, LS.ext(LS.PRESETS.Blinds, raw))
    f.base = raw
    f.sections.forEach((s) => s.controls.forEach((c) => { if (c.name === 'variant') c.default = vn; else if (c.name in q) c.default = q[c.name] }))
  }
}
for (const [id, board] of Object.entries(SHARED_LOOPS)) {
  const l = spec.loops[id], b = controlsOf(board)
  l.board = board
  l.sections = l.sections.map((s) => ({ ...s, controls: s.controls.map((c) => update(c, b)) }))
}

/* ── the new forms ──────────────────────────────────────────────────────────────────────────────────────────────── */
function directControl(c, base) {
  /* an offset from the preset becomes the value drawn, at the preset's own */
  const name = c.name === 'density' ? 'count' : c.name
  const at = base[name] ?? (['taper', 'dash', 'solid', 'solidTurn', 'solidGap', 'keys'].includes(name) ? 0 : undefined)
  if (name === 'levels') return { name, ...SHARED.levels, default: base.levels }
  if (c.options?.includes('preset') && name !== 'palette') return { name, editor: c.editor, options: c.options.filter((o) => o !== 'preset'), default: base[name] ?? (name === 'keysFrom' ? 'start' : c.options[1]) }
  if (SHARED[name]) return { name, ...SHARED[name], default: at }
  if (name === 'solidTurn') return { ...strip(c), default: at }
  if (name === 'motion') return { ...strip(c), options: c.options.map((o) => (o === 'density' ? 'count' : o)) }
  return strip(c)
}
function sectionsFrom(board, map) {
  const sections = []
  let motion = null
  for (const c0 of controlsOf(board)) {
    if (DROPPED.has(c0.name) || c0.name === 'variant' || c0.section === 'Randomise') continue
    const c = map(c0)
    if (!c) continue
    if (c0.section === 'Motion') { (motion ??= { at: sections.length, controls: [] }).controls.push(c); continue }
    let s = sections.find((x) => x.title === c0.section)
    if (!s) sections.push(s = { title: c0.section, controls: [] })
    s.controls.push(c)
  }
  const color = sections.find((s) => s.title === 'Color')
  if (color && !color.controls.some((c) => c.name === 'palette')) color.controls.unshift(PALETTE)
  if (!color) sections.push({ title: 'Color', controls: [PALETTE, { name: 'ink', editor: 'color', default: LS.INK, options: ['#111111', '#ffffff', '#0a1fff', '#e5303f'] }, { name: 'ground', editor: 'color', default: LS.GROUND, options: ['#f4f4f4', '#000000', '#0a1fff', '#111111'] }] })
  sections.forEach((s) => { const p = s.controls.find((c) => c.name === 'palette'); if (p) Object.assign(p, PALETTE) })
  sharedRanges(sections)
  sections.unshift(SHEET(sections))
  return { sections, ...(motion ? { motion } : {}) }
}
for (const [id, board, label, page] of NEW_FORMS) {
  const b = boards[board]
  let f
  if (b.call.fn === 'master') {
    const kind = b.call.preset, base = LS.MASTER[kind]
    f = { call: { fn: 'swell', kind }, ...sectionsFrom(board, (c) => directControl(c, base)) }
  } else if (b.call.fn === 'vals') {
    const image = b.call.name === 'Image' || b.call.name === 'Relief' || b.call.name === 'Inverted'
    f = { call: { fn: 'vals', name: b.call.name }, ...(image ? { kind: 'image' } : {}), ...sectionsFrom(board, (c) => (c.name === 'library' ? { ...strip(c), options: c.options.filter((o) => !/^(ice|ref)-/.test(o)), default: 'none' } : strip(c))) }
  } else {
    /* the gradient: its source effect on direct values (blinds, tile 4 of its sheet, as the board had it), then the ramp */
    const bl = spec.forms.blinds.base, q = LS.presetVariant('blinds', 4, LS.ext(LS.PRESETS.Blinds, bl))
    const at = { ...bl, ...q }
    f = { call: { fn: 'gradient' }, ...sectionsFrom(board, (c) => (c.name === 'preset' || ['gradientAngle', 'start', 'end'].includes(c.name) ? strip(c) : { ...directControl(c, at), ...(c.name === 'shape' ? { options: c.options.filter((o) => o !== 'preset') } : {}) })) }
  }
  spec.forms[id] = { board, title: b.title, label, page, ...f, left: [] }
}

/* a default a sheet tile set off its slider's grid (the gradient's shift, -0.21 from tile 4) gets the 0.01 step, so the
   slider holds it (params/schemas.check.mjs), as the first spec did for Ribbon's wavelength */
for (const f of Object.values(spec.forms)) for (const s of f.sections) for (const c of s.controls) {
  if (c.editor === 'range' && c.step && Math.abs((c.default - c.min) / c.step - Math.round((c.default - c.min) / c.step)) > 1e-6) c.step = 0.01
}

/* ── the picker: the first canvas's three groups, then a group per new page, each form at its defaults ────────────── */
spec.tiles = spec.tiles.filter((g) => !['Gen', 'Image', 'Gradient'].includes(g.group))
for (const page of ['Gen', 'Image', 'Gradient']) {
  spec.tiles.push({ group: page, items: NEW_FORMS.filter((f) => f[3] === page).map(([id, , label]) => ({ id, label, form: id, values: defaultsOfForm(spec.forms[id]) })) })
}

fs.writeFileSync(path.join(here, '../spec.json'), JSON.stringify(spec, null, 1) + '\n')
console.log(`spec: ${Object.keys(spec.forms).length} forms (${NEW_FORMS.length} new), ${Object.keys(spec.loops).length} loops, ${spec.tiles.reduce((n, g) => n + g.items.length, 0)} tiles`)
