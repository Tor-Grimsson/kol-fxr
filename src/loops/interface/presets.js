import { boardFrom, boardOf, DEFAULT_BOARD, emptyCells, pixelsOf, rectOf } from './board.js'
import { DIM, frac, INK, lettered, pixelBoard } from './pixels.js'
import { OTHER, runsLeft, scriptById, SCRIPT_OPTIONS } from './scripts.js'
import { widgetById, widgetParams } from './widgets.js'

// Interface: a board of small moving instruments, after the pixel screens of kol-lofi-ani. One loop holds the whole board:
// its grid, its slots and their widgets are the layer's own `board` (board.js), so it saves, opens in the Editor and
// exports as any loop does. A slot may carry `name`, the name typed for it, and `named: false`, which hides its name alone;
// a slot with neither draws its widget's name, as every board did before them.
const params = [
  { key: 'bg', label: 'Ground', type: 'color', role: 'bg', default: '#0b0907', section: 'Color' },
  { key: 'fg', label: 'Ink', type: 'color', role: 'fg', default: '#e5dfcf', section: 'Color' },
  { key: 'dim', label: 'Dim', type: 'color', role: 'dim', default: '#4a3e34', section: 'Color' },
  { key: 'cells', label: 'Grid', type: 'select', numeric: true, noRandom: true, options: [2, 3, 4, 5, 6, 8].map((n) => ({ value: n, label: `${n} across` })), default: 4, tab: 'generate' },
  { key: 'gap', label: 'Gap', type: 'range', min: 0, max: 16, step: 1, default: 5, animatable: false, tab: 'generate' },
  { key: 'size', label: 'Pixels', type: 'range', min: 100, max: 400, step: 10, default: 200, animatable: false, noRandom: true, tab: 'generate' },
  { key: 'names', label: 'Names', type: 'toggle', default: true, noRandom: true, tab: 'generate' },
  { key: 'script', label: 'Script', type: 'select', options: SCRIPT_OPTIONS, default: 'latin', noRandom: true, tab: 'generate' },
  { key: 'corners', label: 'Corners', type: 'toggle', default: true, noRandom: true, tab: 'generate' },
]

function corners(g, w, h) {
  for (let i = 0; i < 3; i++) for (const [x, y] of [[i, 0], [0, i], [w - 1 - i, 0], [w - 1, i], [i, h - 1], [0, h - 1 - i], [w - 1 - i, h - 1], [w - 1, h - 1 - i]]) g.dot(x, y, DIM)
}

const board = {
  id: 'interface-board',
  label: 'Interface',
  group: 'interface',
  kind: '2d',
  duration: 8,
  params,
  defaults: { ...Object.fromEntries(params.map((p) => [p.key, p.default])), board: DEFAULT_BOARD },
  draw(ctx, t, w, h, p) {
    const u = frac(t), { W, H } = pixelsOf(p, w, h), script = scriptById(p.script), g = pixelBoard(W, H, script), b = boardOf(p, w, h)
    ctx.fillStyle = p.bg
    ctx.fillRect(0, 0, w, h)
    b.slots.forEach((s) => {
      if (s.c < 0) return
      const r = rectOf(s, b, W, H, p.gap), widget = widgetById(s.widget)
      g.within(r)
      if (p.corners) corners(g, r.w, r.h)
      /* a typed name is drawn as typed: in the pixel letters where they hold it, else from the machine's font. The
         widget's own name is the script's word for it */
      const typed = typeof s.name === 'string' && s.name.trim() ? s.name.trim() : null
      const by = typed ? (lettered(typed) ? null : script ?? OTHER) : script
      const high = Math.max(g.high, by?.cell ?? 5)
      const edge = p.corners ? 3 : 0, room = r.w - edge * 2, head = p.names && s.named !== false && r.h > (high + 2) * (high > 5 ? 2 : 3) ? high + 2 : 0
      if (head) {
        const no = g.count(s.id.slice(1).padStart(2, '0')), full = typed ?? by?.names[widget.id] ?? widget.label
        const name = typed || by || g.wide(full, null) <= room ? full : full.split(' ')[0]
        /* a name that runs right to left stands at the right, its number at the left */
        const wide = g.wide(name, by), left = runsLeft(name)
        g.text(name, left ? r.w - edge - wide : edge, edge, INK, by)
        if (wide + g.wide(no) + 4 <= room) g.text(no, left ? edge : r.w - edge - g.wide(no), edge, DIM)
      }
      const box = { x: r.x + edge, y: r.y + edge + head, w: r.w - edge * 2, h: r.h - edge * 2 - head }
      if (box.w < 3 || box.h < 3) return
      g.within(box)
      widget.draw(g, box.w, box.h, u, widgetParams(s.widget, s.params), s.seed)
    })
    if (p.corners) for (const at of emptyCells(b)) { const r = rectOf(at, b, W, H, p.gap); g.within(r); corners(g, r.w, r.h) }
    g.flush(ctx, w, h, { [INK]: p.fg, [DIM]: p.dim })
  },
}

export const INTERFACE_LOOPS = [board]

const P = (id, label, params) => ({ id, label, loop: 'interface-board', params })
export const INTERFACE_PRESETS = [
  P('interface-synth', 'Synth deck', {}),
  P('interface-radar', 'Radar room', {
    bg: '#150a09', fg: '#e7d9c9', dim: '#5a3025',
    board: boardFrom(['aaab', 'aaac', 'aaad', 'eeee', 'eeee'], { a: ['radar', { rings: 4, blips: 10 }], b: ['gauge'], c: ['gauge', { speed: 2 }], d: ['levels', { rows: 5, segments: 8 }], e: ['map'] }),
  }),
  P('interface-tape', 'Tape machine', {
    bg: '#d2c6b2', fg: '#1a1612', dim: '#8f8170',
    board: boardFrom(['aaaa', 'aaaa', 'bbcc', 'ddcc', 'eeee'], { a: ['reel'], b: ['levels', { rows: 2, segments: 24 }], c: ['spectrum'], d: ['waveform'], e: ['sequencer', { steps: 32 }] }),
  }),
  P('interface-meters', 'Meters', {
    bg: '#0a1015', fg: '#d6e3ee', dim: '#2f4050',
    board: boardFrom(['abcd', 'eeff', 'eeff', 'gghh', 'iiii'], {
      a: ['gauge'], b: ['gauge', { speed: 2 }], c: ['gauge'], d: ['gauge', { speed: 3 }], e: ['spectrum', { bars: 12 }], f: ['levels', { rows: 8 }], g: ['waveform'], h: ['map', { mark: false }], i: ['sequencer', { steps: 32 }],
    }),
  }),
  P('interface-bio', 'Bio lab', {
    bg: '#0a0a0a', fg: '#f2f2f2', dim: '#3a3a3a',
    board: boardFrom(['abbc', 'abbc', 'abbd', 'eeff', 'gggg'], {
      a: ['matrix', { cell: 5, speed: 2 }], b: ['helix', { turns: 2, dots: 72, rungs: 5 }], c: ['spectrum', { bars: 7 }], d: ['bitmap', { style: 'eye', arms: 9 }],
      e: ['code', { signs: 'dna' }], f: ['matrix', { cell: 4, fill: 0.2 }], g: ['levels', { rows: 3, segments: 32 }],
    }),
  }),
  P('interface-creature', 'Creature deck', {
    bg: '#0a1015', fg: '#d6e3ee', dim: '#2f4050',
    board: boardFrom(['aaaa', 'aaaa', 'aaaa', 'bbcc', 'ddde'], {
      a: ['creature', { body: 'manta', points: 40, beat: 5, swing: 0.55 }], b: ['creature', { body: 'core', heart: true, tumble: true }], c: ['creature', { body: 'squid', beat: 7, swing: 0.7 }],
      d: ['code', { signs: 'hex', group: 4 }], e: ['gauge'],
    }),
  }),
  P('interface-codes', 'Code stream', {
    bg: '#150a09', fg: '#e7d9c9', dim: '#5a3025',
    board: boardFrom(['aaaa', 'aaaa', 'bbbb', 'ccdd', 'ccdd'], {
      a: ['code', { group: 3 }], b: ['progress', { rows: 2 }], c: ['bitmap', { style: 'spiral', arms: 5 }], d: ['counter', { digits: 4 }],
    }),
  }),
  P('interface-timers', 'Twin timers', {
    bg: '#d2c6b2', fg: '#1a1612', dim: '#a59782',
    board: boardFrom(['aaaa', 'bbbb', 'cccc', 'ddee', 'ddee'], {
      a: ['counter', { digits: 6, clock: true }], b: ['counter', { digits: 6, clock: true, down: true, speed: 2 }], c: ['waveform', { waves: 3 }], d: ['code', { signs: 'hex' }], e: ['progress', { rows: 5 }],
    }),
  }),
]
