/* node src/loops/interface/widgets.check.mjs: every widget of the interface board closes on itself, draws the same twice,
   and has ink at every size a slot can have; one with a choice (Bitmap's styles, Creature's bodies) is read for each.
   Then the names (a typed one is drawn and saved, one slot's hidden leaves the others, a board without them is as it
   was) and the scripts: each has a word for every widget in its own signs, and every widget closes in it too. Node has
   no font, so the scripts are set here on a stand-in for the canvas; the machine's font is read in a browser. */
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', ssr: { noExternal: [/^@kolkrabbi\//] }, optimizeDeps: { noDiscovery: true, include: [] } })
const load = (p) => vite.ssrLoadModule(new URL(p, import.meta.url).pathname)
const { WIDGETS, widgetParams } = await load('./widgets.js')
const { pixelBoard } = await load('./pixels.js')
const { INTERFACE_PRESETS, INTERFACE_LOOPS } = await load('./presets.js')
const { DEFAULT_BOARD, setSlot, rectOf } = await load('./board.js')
const { SCRIPTS, SCRIPT_OPTIONS, setPaper } = await load('./scripts.js')
await vite.close()

const bad = []
const shot = (widget, w, h, u, params, seed, script) => {
  const g = pixelBoard(w, h, script), out = []
  widget.draw(g, w, h, u, params, seed)
  g.flush({ fillRect: (...a) => out.push(a.join()), set fillStyle(v) { out.push(v) } }, w, h, { 1: 'ink', 2: 'dim' })
  return out.join(' ')
}
const inked = (s) => /ink \d/.test(s)
let read = 0
for (const widget of WIDGETS) {
  const choices = widget.params.filter((p) => p.type === 'select').flatMap((p) => p.options.map((o) => ({ [p.key]: o.value })))
  const flips = widget.params.filter((p) => p.type === 'toggle').map((p) => ({ [p.key]: !p.default }))
  for (const own of [{}, ...choices, ...flips]) for (const speed of [1, 3]) {
    const params = widgetParams(widget.id, { ...own, speed }), name = `${widget.id} ${JSON.stringify(own)} speed ${speed}`
    read++
    for (const [w, h] of [[90, 70], [12, 12], [200, 60], [40, 160]]) {
      try {
        const start = shot(widget, w, h, 0, params, 3)
        if (start !== shot(widget, w, h, 1, params, 3)) bad.push(`${name} at ${w} by ${h}: 1 is not 0`)
        const mid = shot(widget, w, h, 0.37, params, 3)
        if (mid !== shot(widget, w, h, 0.37, params, 3)) bad.push(`${name} at ${w} by ${h}: two draws differ`)
        if (![0, 0.2, 0.37, 0.8].some((u) => inked(shot(widget, w, h, u, params, 3)))) bad.push(`${name} at ${w} by ${h}: no ink`)
        if (w === 90 && mid === start && speed === 3) bad.push(`${name}: stands still`)
      } catch (e) { bad.push(`${name} at ${w} by ${h}: ${e.message}`) }
    }
  }
}
const used = new Set([DEFAULT_BOARD, ...INTERFACE_PRESETS.map((p) => p.params.board).filter(Boolean)].flatMap((b) => b.slots.map((s) => s.widget)))
for (const w of WIDGETS) if (!used.has(w.id)) bad.push(`${w.id} stands in no preset`)

/* THE BOARD, drawn whole into a grid of its own pixels: 0 the ground, else the colour */
const loop = INTERFACE_LOOPS[0], SIDE = 160, TALL = 200
const drawn = (params, u = 0.37) => {
  const grid = new Array(SIDE * TALL).fill(0), ctx = { fillStyle: '', fillRect(x, y, w, h) { if (w === SIDE && h === TALL) return; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j * SIDE + i] = this.fillStyle } }
  loop.draw(ctx, u, SIDE, TALL, { ...loop.defaults, size: SIDE, ...params })
  return grid
}
const same = (a, b, keep = () => true) => a.every((v, i) => !keep(i % SIDE, Math.floor(i / SIDE)) || v === b[i])
const one = DEFAULT_BOARD.slots[0], spot = rectOf(one, DEFAULT_BOARD, SIDE, TALL, loop.defaults.gap)
const inSpot = (x, y) => x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h

/* NAMES */
const plain = drawn({})
if (!same(plain, drawn({ script: 'latin', board: setSlot(DEFAULT_BOARD, one.id, { name: '', named: true }) }))) bad.push('names: a board without them is not as it was')
const typed = { board: setSlot(DEFAULT_BOARD, one.id, { name: 'MY SCOPE 7' }) }
if (same(plain, drawn(typed))) bad.push('names: a typed name is not drawn')
if (!same(plain, drawn(typed), (x, y) => !inSpot(x, y))) bad.push('names: a typed name reaches another slot')
const saved = JSON.parse(JSON.stringify(typed))
if (saved.board.slots[0].name !== 'MY SCOPE 7' || !same(drawn(typed), drawn(saved))) bad.push('names: a typed name is not saved with the file')
const hidden = drawn({ board: setSlot(DEFAULT_BOARD, one.id, { named: false }) })
if (same(plain, hidden)) bad.push('names: hiding one slot changes nothing')
if (!same(plain, hidden, (x, y) => !inSpot(x, y))) bad.push('names: hiding one slot touches the others')
if (same(drawn({ names: false }), hidden)) bad.push('names: the board switch and one slot are the same')

/* SCRIPTS. The stand-in for the canvas: a block for each sign, its pattern from the sign, so a text has a width, ink
   and an order that can be read back */
setPaper((script, text, cell) => {
  const signs = [...text], w = signs.length * cell, bits = new Uint8Array(w * cell)
  signs.forEach((c, i) => { for (let y = 0; y < cell; y++) for (let x = 0; x < cell - 1; x++) bits[y * w + i * cell + x] = y === 0 || x === 0 || ((c.codePointAt(0) >> ((x + y * 3) % 16)) & 1) })
  return { w, h: cell, bits }
})
if (SCRIPT_OPTIONS.map((o) => o.label).join() !== 'Latin,Katakana,Hiragana,Chinese,Hangul,Devanagari,Thai,Arabic') bad.push(`scripts: the list is ${SCRIPT_OPTIONS.map((o) => o.label)}`)
let scriptReadings = 0
for (const script of SCRIPTS) {
  for (const widget of WIDGETS) {
    const name = script.names[widget.id]
    if (!name) bad.push(`${script.id}: no name for ${widget.id}`)
    else if (!script.block.test(name)) bad.push(`${script.id}: the name for ${widget.id} has a sign of another script`)
  }
  if (new Set(Object.values(script.names)).size !== WIDGETS.length) bad.push(`${script.id}: two widgets share a name`)
  if (!script.block.test(script.letters.join('')) || new Set(script.letters).size !== script.letters.length || script.letters.length < 12) bad.push(`${script.id}: its letters`)
  if (new Set(script.digits).size !== 10) bad.push(`${script.id}: its digits are not ten`)
  if (new Set(script.signs.dna).size !== 4) bad.push(`${script.id}: its four bases`)
  if (script.count('07:45') === '07:45' || [...script.count('07:45')].length !== 5) bad.push(`${script.id}: a number stays in Latin digits`)
  for (const widget of WIDGETS) {
    const choices = widget.params.filter((p) => p.type === 'select').flatMap((p) => p.options.map((o) => ({ [p.key]: o.value })))
    const flips = widget.params.filter((p) => p.type === 'toggle').map((p) => ({ [p.key]: !p.default }))
    for (const own of [{}, ...choices, ...flips]) {
      const params = widgetParams(widget.id, { ...own, speed: 3 }), name = `${script.id} ${widget.id} ${JSON.stringify(own)}`
      scriptReadings++
      for (const [w, h] of [[90, 70], [12, 12], [200, 60], [40, 160]]) {
        try {
          if (shot(widget, w, h, 0, params, 3, script) !== shot(widget, w, h, 1, params, 3, script)) bad.push(`${name} at ${w} by ${h}: 1 is not 0`)
          const mid = shot(widget, w, h, 0.37, params, 3, script)
          if (mid !== shot(widget, w, h, 0.37, params, 3, script)) bad.push(`${name} at ${w} by ${h}: two draws differ`)
          if (![0, 0.2, 0.37, 0.8].some((u) => inked(shot(widget, w, h, u, params, 3, script)))) bad.push(`${name} at ${w} by ${h}: no ink`)
        } catch (e) { bad.push(`${name} at ${w} by ${h}: ${e.message}`) }
      }
    }
  }
  /* the text widgets are not the Latin ones, and the whole board closes and holds still in the script */
  for (const id of ['code', 'counter', 'gauge']) {
    const widget = WIDGETS.find((w) => w.id === id), params = widgetParams(id)
    if (shot(widget, 90, 70, 0.37, params, 3, script) === shot(widget, 90, 70, 0.37, params, 3)) bad.push(`${script.id}: ${id} is drawn in Latin`)
  }
  const board = drawn({ script: script.id })
  if (same(plain, board)) bad.push(`${script.id}: the board is drawn in Latin`)
  if (!same(board, drawn({ script: script.id }))) bad.push(`${script.id}: two draws of the board differ`)
  if (!same(drawn({ script: script.id }, 0), drawn({ script: script.id }, 1))) bad.push(`${script.id}: the board does not close`)
  /* where a name starts: one slot, no corners, so the ink of its head is the name and the dim its number */
  const head = drawn({ script: script.id, corners: false, board: { cols: 1, rows: 1, slots: [{ ...one, c: 0, r: 0, cs: 1, rs: 1 }] } })
  const gap = loop.defaults.gap, end = SIDE - gap - 1
  const row = (colour) => { let from = SIDE, to = -1; for (let y = gap; y < gap + script.cell; y++) for (let x = 0; x < SIDE; x++) if (head[y * SIDE + x] === colour) { from = Math.min(from, x); to = Math.max(to, x) } return [from, to] }
  const [nameFrom, nameTo] = row(loop.defaults.fg), [noFrom, noTo] = row(loop.defaults.dim)
  if (nameTo < 0 || noTo < 0) bad.push(`${script.id}: a name or its number is not drawn`)
  else if (script.rtl ? !(nameTo >= end - 1 && noFrom === gap) : !(nameFrom === gap && noTo >= end - 1)) bad.push(`${script.id}: its name stands at the wrong side (name ${nameFrom} to ${nameTo}, number ${noFrom} to ${noTo})`)
}
/* Arabic runs right to left: Code's first sign of a line stands at the right. The same seed draws the same signs in
   another script of the same cell and count, so the two pictures mirror by places */
const arabic = SCRIPTS.find((s) => s.rtl), codeW = WIDGETS.find((w) => w.id === 'code')
const firstInk = (script) => {
  const g = pixelBoard(60, script.cell + 2, script), xs = []
  codeW.draw(g, 60, script.cell + 2, 0, widgetParams('code', { group: 8, scroll: false }), 3)
  g.flush({ fillRect: (x) => xs.push(x), set fillStyle(v) {} }, 60, script.cell + 2, { 1: 'ink', 2: 'dim' })
  return [Math.min(...xs), Math.max(...xs)]
}
const [arFrom] = firstInk(arabic), [deFrom] = firstInk(SCRIPTS.find((s) => s.id === 'devanagari'))
if (!(deFrom === 0 && arFrom > 0)) bad.push(`arabic: Code's lines start at ${arFrom}, a script that runs left to right at ${deFrom}`)
setPaper(null)
if (bad.length) console.log([...new Set(bad)].slice(0, 40).join('\n'))
console.log(`widgets: ${WIDGETS.length} widgets, ${read} readings, ${SCRIPTS.length} scripts with ${scriptReadings} readings, ${INTERFACE_PRESETS.length} presets, ${bad.length} faults`)
process.exit(bad.length ? 1 : 0)
