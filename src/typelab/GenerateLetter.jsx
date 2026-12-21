/* GENERATE (plan 108 W2, plan 109 W5, W9 and W10): a sketchbook for letters. Tools › Generate… opens KOL's
 * `WindowGenerator` (wide: the sheet is the window's big part, its settings a column beside it; its edges size it) on the
 * letter in work, or on none. Five steps: Letters (any string, or a set at once; the link to the letter it came from; the
 * sheet as a string or a grid; the design read off the font), Skeleton, Weight (weight and contrast, or the nib),
 * Variation (a seed and a spread; motion between kept sheets) and Output (Paths or Forms; a sketch saved to the library,
 * or one opened back). Under each step's settings a part runs to the column's foot (5.2): the design as read on Letters,
 * the Modulation card of the setting last touched on the slider steps, the saved sketches on Output.
 *
 * The sheet draws every letter of the field; a press picks which ones Apply takes (all by default). Linked, Apply writes
 * the first picked into the letter it came from; unlinked, each picked letter into its own glyph, one undo step for the
 * lot (TypeScreen.jsx genWrite). A to z come from the skeleton; marks, figures and accented letters are the old lab's
 * estimates (W9: analyse.js, marks.js, figures.js, accents.js) built on what was read off the font, in the sheet's pen;
 * anything else the font draws comes as it is, and what it cannot draw shows its empty box and is left out.
 *
 * MODULATION (W10): every slider carries the Editor's bind dot; a bound setting is a binding value in the settings
 * (`{ bind: 'mod', source, transform }`, resolve.js), resolved once per letter with the letter's index, count, place on
 * the sheet and the seed, so Dice, Noise and Image vary across the sheet, and an LFO moves it in time. Spread is Dice on
 * every unlocked setting; a lock keeps a setting from any source. While anything moves the sheet draws every frame,
 * built letters cached by their settings. Play runs the sheet through the kept sheets (9.4).
 *
 * Under the sheet: the kept sheets and a proof line setting the sheet's letters among the font's own. Randomise is a
 * menu of what it rolls (10.5). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, ButtonBase, Input, OptionRow, WindowGenerator } from '@kolkrabbi/kol-component'
import KeepStrip from '../editor/ui/KeepStrip.jsx'
import { PARAMS, randomParams } from './params.js'
import { buildGlyph, canDraw, glyphName, DRAWABLE } from './engine/index.js'
import { contourToD } from './engine/stroke.js'
import { analyse } from './analyse.js'
import { MARKS, buildMark } from './marks.js'
import { FIGURES, buildFigure } from './figures.js'
import { ACCENTED, buildAccented } from './accents.js'
import { isBinding, resolveValue, RESPONSES, responseAt } from '../editor/params/resolve.js'
import { dice, getSource, getSources, onPictureLoad } from '../editor/params/sources.js'
import { BindDot, ModulationEditor } from '../editor/labs/Params.jsx'

const SKELETON = ['width', 'roundness', 'arch', 'aperture', 'slant']
const STROKE = ['weight', 'contrast']
const NIB = ['nibW', 'nibH', 'nibA']
const VARIED = [...SKELETON, ...STROKE, ...NIB]
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const slider = (k) => ({ id: k, name: cap(PARAMS[k].label), type: 'slider', bind: k, min: PARAMS[k].min, max: PARAMS[k].max, step: PARAMS[k].step ?? 1 })
export const PLACE = ['Paths', 'Forms']
const ENDS = [{ value: 'flat', label: 'Flat' }, { value: 'round', label: 'Round' }, { value: 'square', label: 'Square' }]
const MARK_OF = new Map(MARKS.map(([name, char]) => [char, name]))
const SETS = {
  az: 'abcdefghijklmnopqrstuvwxyz', AZ: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', figures: '0123456789',
  marks: MARKS.map(([, c]) => c).join(''), accented: ACCENTED.join(''),
}
SETS.all = SETS.az + SETS.AZ + SETS.figures
const PROOF = 'hamburgefonstiv'
const BASES = [{ value: 'read', label: 'As read' }, { value: 'sans', label: 'Sans' }, { value: 'serif', label: 'Serif' }, { value: 'blackletter', label: 'Black' }]
/* the letters the design is read from (analyse.js falls back through these) */
const KEY_LETTERS = 'lihnbdkIHLETooOeij.'
/* what Randomise rolls (10.5, the Editor's scoped rolls) */
const SCOPES = [{ value: 'all', label: 'Everything' }, { value: 'skeleton', label: 'Skeleton only' }, { value: 'weight', label: 'Weight only' }, { value: 'seed', label: 'Seed only' }]
/* the sources a press in the Modulation card binds (the bind dot's own list, less the pads) */
const MOVING = (b) => isBinding(b) && !(b.bind === 'mod' && (b.source === 'dice' || b.source === 'image'))

const STEPS = [
  { key: 'letters', label: 'Letters' },
  { key: 'skeleton', label: 'Skeleton' },
  { key: 'weight', label: 'Weight' },
  { key: 'variation', label: 'Variation' },
  { key: 'output', label: 'Output' },
]

/* the kept sheets stay while the app is open, whatever opens the window (5.8) */
let KEPT = []
/* built letters by character and settings: a sheet that moves builds each look once (10.1) */
const BUILT = new Map()
function built(c, p) {
  const k = `${c}|${JSON.stringify(p)}`
  let g = BUILT.get(k)
  if (g === undefined) {
    g = buildGlyph(c, p) ?? null
    if (BUILT.size > 4000) BUILT.delete(BUILT.keys().next().value)
    BUILT.set(k, g)
  }
  return g
}
/* the sheet's clock in seconds; a check can hold it (`globalThis.__kolGenTime`) */
const clock = () => globalThis.__kolGenTime ?? performance.now() / 1000

const rnd = (k, v) => { const d = PARAMS[k]; const c = Math.min(d.max, Math.max(d.min, v)); return d.step ? Math.round(c / d.step) * d.step : Math.round(c) }
const constOf = (st, k) => (isBinding(st[k]) ? st.held?.[k] ?? PARAMS[k].def : st[k])

/* MOTION BETWEEN KEPT SHEETS (9.4): the loop runs through the keeps in order, each step eased by the chosen response */
function motionAt(st, keeps, seconds) {
  if (!st.play || keeps.length < 2) return null
  const L = Math.max(0.5, st.length ?? 4), n = keeps.length
  const u = ((seconds % L) + L) % L / L * n
  const i = Math.floor(u) % n, f = u - Math.floor(u)
  const a = keeps[i].st, b = keeps[(i + 1) % n].st
  const e = responseAt(RESPONSES[st.ease ?? 'ease in-out'] ?? RESPONSES.linear, f)
  const out = {}
  VARIED.forEach((k) => { const va = constOf(a, k), vb = constOf(b, k); if (Number.isFinite(va) && Number.isFinite(vb)) out[k] = rnd(k, va + (vb - va) * e) })
  return out
}

/* the place of letter i on the sheet, 0 to 1 across and down (what the Image source reads) */
function placeOf(i, count, grid) {
  if (!grid) return { u: (i + 0.5) / Math.max(1, count), v: 0.5 }
  const cols = Math.max(1, Math.ceil(Math.sqrt(count * 1.6))), rows = Math.ceil(count / cols)
  return { u: ((i % cols) + 0.5) / cols, v: (Math.floor(i / cols) + 0.5) / rows }
}
const SMOOTH = []
/* the settings for letter i: bindings resolved for this letter, then Spread as Dice on each unlocked setting */
function settingsOf(st, i, count, locks, seconds, moved) {
  const p = { ...st }
  const ctx = { t: ((seconds % 1) + 1) % 1, seconds, index: i, count, seed: st.seed, place: placeOf(i, count, st.layout === 'Grid'), smoothState: (SMOOTH[i] ??= new WeakMap()) }
  for (const k of VARIED) {
    if (moved?.[k] !== undefined) p[k] = moved[k]
    else if (isBinding(st[k])) p[k] = locks[k] ? constOf(st, k) : rnd(k, resolveValue(st[k], ctx, p) ?? constOf(st, k))
  }
  if (st.spread) VARIED.forEach((k, n) => {
    if (locks[k] || isBinding(st[k]) || (!st.nib && NIB.includes(k)) || (st.nib && STROKE.includes(k))) return
    const d = PARAMS[k]
    p[k] = rnd(k, p[k] + (dice(st.seed, i, n + 1) * 2 - 1) * st.spread * (d.max - d.min) / 2)
  })
  return p
}

/* THE DESIGN READ OFF THE FONT (9.1): analyse.js over the font's key letters */
export function readDesign(fontGlyph, st) {
  const glyphs = {}
  for (const c of KEY_LETTERS) { const g = fontGlyph?.(c); if (g?.contours?.length) glyphs[c] = { contours: g.contours, advance: g.advance } }
  return analyse(glyphs, { ascender: st.ascender, capHeight: st.capHeight, xHeight: st.xHeight, descender: st.descender })
}
/* the estimates' design for one letter's settings: the read design in the letter's pen and metrics */
function designFor(read, p, base) {
  const stem = p.weight, thin = Math.max(1, Math.round(p.weight * (1 - p.contrast)))
  const k = stem / (read.stem || stem)
  return {
    ...read, base: base === 'read' ? read.base : base, stem, thin, contrast: p.contrast, capStem: Math.round((read.capStem ?? stem) * k), roundStem: Math.round((read.roundStem ?? stem) * k),
    dot: { ...read.dot, w: Math.round(read.dot.w * k), h: Math.round(read.dot.h * k) },
    metrics: { ascender: p.ascender, capHeight: p.capHeight, xHeight: p.xHeight, descender: p.descender },
  }
}
const SKELETAL = new Set(DRAWABLE())
const asGlyph = (e) => e && e.contours?.length ? { d: e.contours.map(contourToD).join(' '), contours: e.contours, advance: e.advance, from: e.from, estimate: true } : null
/* one cell's glyph: a to z from the skeleton; a mark, figure or accented letter estimated; the rest as the font draws it */
function glyphFor(c, p, read, base, fontGlyph) {
  if (SKELETAL.has(c)) return built(c, p)
  const d = designFor(read, p, base)
  if (MARK_OF.has(c)) return asGlyph(buildMark(MARK_OF.get(c), d, 1000, d.base))
  if (/^[0-9]$/.test(c)) return asGlyph(buildFigure(FIGURES[+c], d))
  if (ACCENTED.includes(c)) {
    const letter = (ch) => (SKELETAL.has(ch) ? built(ch, p) : fontGlyph?.(ch))
    return asGlyph(buildAccented(c, letter, (name) => { const e = MARKS.find(([n]) => n === name); return e ? buildMark(name, d, 1000, d.base) : null }, d))
  }
  return canDraw(c) ? built(c, p) : null
}
export function sheetOf(st, locks, { seconds = 0, keeps = [], read, fontGlyph } = {}) {
  const chars = [...(st.letters || '')]
  const moved = motionAt(st, keeps, seconds)
  const design = read ?? readDesign(fontGlyph, st)
  return chars.map((c, i) => {
    const p = settingsOf(st, i, chars.length, locks, seconds, moved)
    const g = glyphFor(c, p, design, st.base ?? 'read', fontGlyph)
    return { i, c, p, g: g?.d ? g : null }
  })
}

/* the sheet in font units: a string on one line, or a grid; each cell its glyph or its empty box. In the grid an
   estimate stands beside the letter it was read from, faint (9.3) */
function placeSheet(cells, st, grid, fontGlyph) {
  const top = st.ascender + 40, bottom = st.descender - 40, lh = top - bottom
  const src = (c) => (grid && c.g?.estimate && c.g.from ? fontGlyph?.(c.g.from) ?? null : null)
  const w = (c) => (c.g ? c.g.advance : Math.round(st.xHeight * 0.8)) + (src(c)?.advance ?? 0)
  if (!grid) {
    let x = 0
    const at = cells.map((c) => { const o = { c, x, y: 0, s: null }; x += w(c); return o })
    return { at, W: Math.max(x, 200), H: lh, top }
  }
  const cols = Math.max(1, Math.ceil(Math.sqrt(cells.length * 1.6)))
  const cw = Math.max(200, ...cells.map(w))
  const at = cells.map((c, k) => ({ c, s: src(c), x: (k % cols) * cw + (cw - w(c)) / 2, y: Math.floor(k / cols) * lh }))
  return { at, W: cols * cw, H: Math.ceil(cells.length / cols) * lh, top }
}

/* the sheet keeps its own clock while it moves, so only it draws every frame; the window around it reads a slower one */
function Sheet({ cells: still, cellsAt, moving, st, picked, onPick, fontGlyph }) {
  const [t, setT] = useState(null)
  useEffect(() => {
    if (!moving) { setT(null); return undefined }
    let raf = 0
    const tick = () => { setT(clock()); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [moving])
  const cells = useMemo(() => (moving && t != null ? cellsAt(t) : still), [moving, t, cellsAt, still])
  const { at, W, H, top } = placeSheet(cells, st, st.layout === 'Grid', fontGlyph)
  const on = (i) => !picked || picked.includes(i)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="size-full" data-generate-preview data-sheet={cells.length} preserveAspectRatio="xMidYMid meet">
      {at.map(({ c, x, y, s }) => {
        const gw = c.g ? c.g.advance : Math.round(st.xHeight * 0.8), sw = s?.advance ?? 0
        return (
          <g key={c.i} transform={`translate(${x} ${y + top})`} data-sheet-cell={c.c} data-settings={`${c.p.width},${c.p.weight},${c.p.contrast}`} data-picked={on(c.i) || undefined}
            onPointerDown={(e) => { e.stopPropagation(); onPick(c.i) }} className="cursor-pointer" opacity={on(c.i) ? 1 : 0.25}>
            <rect x={0} y={-top} width={gw + sw} height={st.ascender - st.descender + 80} fill="transparent" />
            <line x1={0} x2={gw + sw} y1={0} y2={0} stroke="currentColor" strokeOpacity={0.16} vectorEffect="non-scaling-stroke" />
            <line x1={0} x2={gw + sw} y1={-st.xHeight} y2={-st.xHeight} stroke="currentColor" strokeOpacity={0.16} vectorEffect="non-scaling-stroke" />
            {s?.d && <path d={s.d} transform="scale(1,-1)" fill="currentColor" fillOpacity={0.18} data-source-path={c.g.from} />}
            <g transform={`translate(${sw} 0)`}>
              {c.g
                ? <path d={c.g.d} transform="scale(1,-1)" fill="currentColor" fillRule="nonzero" data-cell-path />
                : <rect x={20} y={-st.xHeight} width={Math.round(st.xHeight * 0.8) - 40} height={st.xHeight} fill="none" stroke="currentColor" strokeOpacity={0.4} vectorEffect="non-scaling-stroke" data-empty-cell />}
            </g>
          </g>
        )
      })}
    </svg>
  )
}

/* the proof line: the sheet's letters among the font's own (5.10) */
function Proof({ text, onText, cells, fontGlyph, st }) {
  const drawn = new Map(cells.filter((c) => c.g).map((c) => [c.c, c.g]))
  let x = 0
  const items = [...text].map((c, k) => {
    const g = drawn.get(c) ?? fontGlyph?.(c)
    const it = { k, c, g, x, own: drawn.has(c) }
    x += g?.advance ?? Math.round(st.xHeight * 0.5)
    return it
  })
  const top = st.ascender + 20, h = st.ascender - st.descender + 40
  return (
    <div className="flex flex-col gap-2 pt-4" data-proof>
      <Input size="xs" prefix="Proof" aria-label="Proof line" value={text} onCommit={(v) => onText(v || PROOF)} />
      <svg viewBox={`0 0 ${Math.max(x, 200)} ${h}`} className="h-12 w-full" preserveAspectRatio="xMinYMid meet" data-proof-line={text}>
        {items.map((it) => (it.g?.d
          ? <path key={it.k} d={it.g.d} transform={`translate(${it.x} ${top}) scale(1,-1)`} fill="currentColor" data-proof-char={it.c} data-from={it.own ? 'sheet' : 'font'} />
          : it.c.trim() && <rect key={it.k} x={it.x + 10} y={top - st.xHeight} width={Math.max(20, (it.g?.advance ?? st.xHeight * 0.5) - 20)} height={st.xHeight} fill="none" stroke="currentColor" strokeOpacity={0.4} vectorEffect="non-scaling-stroke" data-proof-char={it.c} data-from="font" />))}
      </svg>
    </div>
  )
}

/* the kept sheets (5.8): the shared Keep strip, each kept sheet's first letters its picture */
const keptPicture = (k) => (
  <svg viewBox={k.thumb.box} className="size-full" preserveAspectRatio="xMidYMid meet">
    {k.thumb.items.map((it, j) => <path key={j} d={it.d} transform={`translate(${it.x} 0) scale(1,-1)`} fill="currentColor" />)}
  </svg>
)
const thumbOf = (cells, st) => {
  let x = 0
  const items = cells.filter((c) => c.g).slice(0, 3).map((c) => { const it = { d: c.g.d, x }; x += c.g.advance; return it })
  return { box: `0 ${-st.ascender} ${Math.max(x, 100)} ${st.ascender - st.descender}`, items }
}
/* a sheet as a 16:9 cover for the library card */
export function sketchCover(cells, st) {
  const { at, W, H, top } = placeSheet(cells, st, st.layout === 'Grid')
  const CW = Math.round(Math.max(W * 1.4, H * 1.4 * 16 / 9)), CH = Math.round(CW * 9 / 16)
  const ox = (CW - W) / 2, oy = (CH - H) / 2
  const paths = at.filter(({ c }) => c.g).map(({ c, x, y }) => `<path transform="translate(${Math.round(ox + x)} ${Math.round(oy + y + top)}) scale(1 -1)" d="${c.g.d}"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW} ${CH}"><rect width="${CW}" height="${CH}" fill="#ffffff"/><g fill="#262922">${paths.join('')}</g></svg>`
}

const HELP = 'text-[11px] leading-[15px] text-oq-64'
/* LETTERS' PART (9.1): what was read, each value with the letter it came from, and those letters drawn */
function ReadDesign({ read, fontGlyph, st }) {
  const rows = [
    ['Stem', read.stem, read.from.stem], ['Thin stroke', read.thin, read.from.thin], ['Contrast', read.contrast, read.from.thin], ['Round stem', read.roundStem, read.from.round],
    ['Overshoot', read.overshoot, read.from.round], ['Stress', `${read.stress}°`, read.from.stress], ['Terminal', read.terminal, read.from.terminal], ['Slant', `${read.slant}°`, read.from.stem],
    ['Serifs', read.serif ? `${read.serif.length} by ${read.serif.thickness}` : 'none', read.from.serif], ['Base', read.base, null],
  ]
  const from = [...new Set(Object.values(read.from).filter((c) => c && c.length === 1))]
  let x = 0
  const items = from.map((c) => { const g = fontGlyph?.(c); const it = { c, g, x }; x += g?.advance ?? 300; return it })
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3" data-read-design data-read-stem={read.stem} data-read-from={read.from.stem}>
      <h3 className="text-[length:var(--kol-kolbox-text)] font-[500] text-surface-on-primary">Read from the font</h3>
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 gap-y-1">
        {rows.map(([k, v, f]) => (
          <div key={k} className="contents" data-read={k}>
            <span className={HELP}>{k}</span><span className="text-[11px] leading-[15px] text-surface-on-primary">{String(v ?? '')}</span><span className={HELP}>{f && f.length === 1 ? `from ${f}` : ''}</span>
          </div>
        ))}
      </div>
      <svg viewBox={`0 ${-st.ascender} ${Math.max(x, 200)} ${st.ascender - st.descender}`} className="min-h-16 w-full flex-1" preserveAspectRatio="xMidYMid meet" data-read-letters={from.join('')}>
        {items.map((it) => it.g?.d && <path key={it.c} d={it.g.d} transform={`translate(${it.x} 0) scale(1,-1)`} fill="currentColor" fillOpacity={0.5} />)}
      </svg>
    </div>
  )
}

/* THE SLIDER STEPS' PART (10.1): the Modulation card of the setting last touched; unbound, the sources it can take */
function Modulation({ k, st, bind }) {
  if (!k) return <p className={HELP} data-modulation-empty>Touch a setting to shape it here.</p>
  const d = PARAMS[k], name = cap(d.label), v = st[k]
  const param = { key: k, label: name, min: d.min, max: d.max }
  if (isBinding(v) && v.bind === 'mod') {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2" data-modulation={k}>
        <div className="flex h-6 items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-label text-surface-on-primary">{name}</span>
          <span className="shrink-0 text-meta text-oq-64">{getSource(v.source)?.label ?? v.source}</span>
          <Button size="xs" variant="ghost" onClick={() => bind(k, 'none')} data-unbind>Constant</Button>
        </div>
        <ModulationEditor layer={st} param={param} setProp={(key, val) => bind(key, val)} grow />
      </div>
    )
  }
  const sources = getSources().filter((s) => !s.hidden && !s.id.startsWith('pad'))
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2" data-modulation={k} data-bound="none">
      <div className="flex h-6 items-center gap-2"><span className="min-w-0 flex-1 truncate text-label text-surface-on-primary">{name}</span><span className="text-meta text-oq-64">Constant</span></div>
      <p className={HELP}>Drive {name.toLowerCase()} with a source:</p>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {sources.map((s) => <OptionRow key={s.id} as="button" size="xs" label={s.label} data-source={s.id} onClick={() => bind(k, s.id)} />)}
      </div>
    </div>
  )
}

/* OUTPUT'S PART: the saved sketches, each its cover; a press opens it */
function Sketches({ sketches, onOpen }) {
  if (!sketches.length) return <p className={HELP} data-sketches={0}>No sketches yet. Save as sketch keeps this sheet, its settings and its kept sheets in the library.</p>
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2" data-sketches={sketches.length}>
      <h3 className="text-[length:var(--kol-kolbox-text)] font-[500] text-surface-on-primary">Sketches</h3>
      <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto">
        {sketches.map((s) => (
          <ButtonBase key={s.id} hover={false} onClick={() => onOpen(s.id)} data-sketch={s.id} className="flex flex-col gap-1 text-left">
            <span className="aspect-video w-full overflow-hidden rounded-(--kol-radius-4) bg-surface-primary [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: s.coverSvg ?? '' }} />
            <span className={`${HELP} truncate`}>{s.name}</span>
          </ButtonBase>
        ))}
      </div>
    </div>
  )
}

export default function GenerateLetter({ ch, start, sketch, sketches = [], fontGlyph, onPreview, onApply, onSave, onClose }) {
  const first = () => ({ ...start, placeAs: 'Paths', letters: ch || 'a', linked: !!ch, layout: 'String', seed: 1, spread: 0, base: 'read', fromFont: false, play: false, length: 4, ease: 'ease in-out' })
  const [st, setSt] = useState(() => (sketch ? { ...first(), ...sketch.st, linked: false } : first()))
  const [locks, setLocks] = useState(() => sketch?.st?.locks ?? {})
  const [picked, setPicked] = useState(null)
  const [step, setStep] = useState('letters')
  const [live, setLive] = useState(false)
  const [proof, setProof] = useState(PROOF)
  const [keeps, setKeeps] = useState(() => (sketch?.keeps ? (KEPT = sketch.keeps) : KEPT))
  const [saved, setSaved] = useState(null)
  const [focus, setFocus] = useState(null)
  /* the host hands a new font reader every render; the window reads through one that stays */
  const fontRef = useRef(fontGlyph)
  fontRef.current = fontGlyph
  const font = useMemo(() => (c) => fontRef.current?.(c) ?? null, [])
  const read = useMemo(() => readDesign(font, st), [font, st.ascender, st.capHeight, st.xHeight, st.descender]) // eslint-disable-line react-hooks/exhaustive-deps

  /* the clock: runs while a setting moves in time or the keeps play; else the sheet is still */
  const moving = st.play && keeps.length > 1 || VARIED.some((k) => MOVING(st[k]))
  const [seconds, setSeconds] = useState(clock)
  useEffect(() => {
    if (!moving) return undefined
    const id = setInterval(() => setSeconds(clock()), 250)
    return () => clearInterval(id)
  }, [moving])
  /* a picture the Image source reads redraws the sheet once it has loaded */
  const [pics, redraw] = useState(0)
  useEffect(() => onPictureLoad(() => redraw((n) => n + 1)), [])

  const cellsAt = useMemo(() => (t) => sheetOf(st, locks, { seconds: t, keeps, read, fontGlyph: font }), [st, locks, keeps, read, font, pics]) // eslint-disable-line react-hooks/exhaustive-deps
  const cells = useMemo(() => cellsAt(seconds), [cellsAt, seconds])
  const takes = cells.filter((c) => c.g && (!picked || picked.includes(c.i)))
  /* what Apply (and Live preview) writes: linked, the first picked into the letter it came from; else each into its own.
     An estimate goes as its outline (`g`) */
  const entry = (c, target) => ({ target, src: c.c, p: c.p, ...(c.g.estimate ? { g: { contours: c.g.contours, advance: c.g.advance } } : {}) })
  const list = st.linked && ch ? (takes[0] ? [entry(takes[0], ch)] : []) : takes.map((c) => entry(c, c.c))
  const key = JSON.stringify(list.map((x) => [x.target, x.src, x.p, x.g?.advance]))
  /* Live preview: every change onto the canvas; while the sheet moves, ten times a second */
  const lastPreview = useRef(0)
  useEffect(() => {
    if (live && moving && seconds - lastPreview.current < 0.1) return
    lastPreview.current = seconds
    onPreview?.(live ? list.map((x) => ({ ...x, p: { ...x.p, placeAs: st.placeAs } })) : null)
  }, [live, key, st.placeAs]) // eslint-disable-line react-hooks/exhaustive-deps

  const put = (k, v) => { setSt((s) => ({ ...s, [k]: v })); if (k === 'letters') setPicked(null) }
  /* bind a setting: a source id, 'none' (back to its constant), 'track', or a whole binding the card hands back */
  const bind = (k, m) => {
    setFocus(k)
    setSt((s) => {
      const held = { ...(s.held ?? {}), ...(isBinding(s[k]) ? {} : { [k]: s[k] }) }
      const d = PARAMS[k]
      if (m === 'none') return { ...s, [k]: constOf(s, k), held }
      if (typeof m === 'object') return { ...s, [k]: m, held }
      if (m === 'track') { const v = constOf(s, k); return { ...s, [k]: { bind: 'track', keys: [{ t: 0, v, easing: 'linear' }, { t: 1, v, easing: 'linear' }] }, held } }
      getSource(m)?.ensure?.().catch(() => {})
      return { ...s, [k]: { bind: 'mod', source: m, transform: { range: [d.min, d.max], ...(m === 'dice' || m === 'noise' ? { salt: Math.floor(Math.random() * 1e6) } : {}) } }, held }
    })
  }
  const pick = (i) => setPicked((p) => { if (!p) return [i]; const n = p.includes(i) ? p.filter((x) => x !== i) : [...p, i]; return n.length ? n : null })
  /* Randomise, scoped (10.5): a bound setting keeps its binding; a locked one stays */
  const roll = (scope = 'all') => setSt((s) => {
    const r = randomParams(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, isBinding(v) ? constOf(s, k) : v])), locks)
    const keys = scope === 'skeleton' ? SKELETON : scope === 'weight' ? [...STROKE, ...NIB] : scope === 'seed' ? [] : VARIED
    const out = { ...s }
    keys.forEach((k) => { if (!isBinding(s[k]) && !locks[k]) out[k] = r[k] })
    if (scope === 'all' || scope === 'seed') out.seed = locks.seed ? s.seed : Math.floor(Math.random() * 1000)
    return out
  })
  const keep = () => { KEPT = [...KEPT, { id: `${Date.now()}${KEPT.length}`, st: { ...st }, locks: { ...locks }, picked, thumb: thumbOf(cells, st) }]; setKeeps(KEPT) }
  const back = (k) => { setSt({ ...k.st, play: false }); setLocks(k.locks ?? {}); setPicked(k.picked ?? null) }
  const save = async () => {
    const file = await onSave?.({ name: `Sketch ${st.letters.slice(0, 12)}`, sketch: { st: { ...st, locks }, keeps: KEPT }, coverSvg: sketchCover(cells, st) })
    if (file) setSaved(file.name)
  }
  const open = (id) => { const s = sketches.find((x) => x.id === id); if (s) { setSt({ ...first(), ...s.sketch.st, linked: false }); setLocks(s.sketch.st?.locks ?? {}); KEPT = s.sketch.keeps ?? []; setKeeps(KEPT); setPicked(null) } }
  /* Start from the font (9.1): weight and contrast take what was read; slant too when it reads one */
  const fromFont = (on) => setSt((s) => (on ? { ...s, fromFont: true, weight: rnd('weight', read.stem), contrast: rnd('contrast', read.contrast), ...(read.slant ? { slant: rnd('slant', read.slant) } : {}) } : { ...s, fromFont: false }))

  const linkName = ch ? `Linked to ${glyphName(ch)}` : null
  const GROUPS = {
    letters: [{ title: 'Letters', controls: [
      { id: 'letters', name: 'Letters', type: 'text', bind: 'letters' },
      ...(ch ? [{ id: 'linked', name: linkName, type: 'toggle', bind: 'linked' }] : []),
      { id: 'az', name: 'a to z', type: 'button', bind: 'act', act: 'az' }, { id: 'AZ', name: 'A to Z', type: 'button', bind: 'act', act: 'AZ' },
      { id: 'figures', name: 'Figures', type: 'button', bind: 'act', act: 'figures' }, { id: 'marks', name: 'Marks', type: 'button', bind: 'act', act: 'marks' },
      { id: 'accented', name: 'Accented', type: 'button', bind: 'act', act: 'accented' }, { id: 'all', name: 'Whole set', type: 'button', bind: 'act', act: 'all' },
      { id: 'layout', name: 'Sheet', type: 'segmented', bind: 'layout', options: ['String', 'Grid'] },
      { id: 'base', name: 'Estimates', type: 'select', bind: 'base', options: BASES },
      { id: 'fromFont', name: 'Start from the font', type: 'toggle', bind: 'fromFont' },
    ] }],
    skeleton: [{ title: 'Skeleton', controls: SKELETON.map(slider) }],
    weight: [{ title: 'Weight', controls: [{ id: 'nib', name: 'Nib', type: 'toggle', bind: 'nib' }, ...(st.nib ? [...NIB.map(slider), { id: 'ends', name: 'Ends', type: 'select', bind: 'ends', options: ENDS }] : STROKE.map(slider))] }],
    variation: [
      { title: 'Variation', controls: [
        { id: 'seed', name: 'Seed', type: 'slider', bind: 'seed', min: 0, max: 999, step: 1 },
        { id: 'spread', name: 'Spread', type: 'slider', bind: 'spread', min: 0, max: 1, step: 0.01 },
      ] },
      { title: 'Motion', note: keeps.length > 1 ? `${keeps.length} kept sheets` : 'Keep two sheets to play between them', controls: [
        { id: 'play', name: 'Play kept sheets', type: 'toggle', bind: keeps.length > 1 ? 'play' : undefined },
        { id: 'length', name: 'Length, seconds', type: 'slider', bind: 'length', min: 1, max: 20, step: 0.5 },
        { id: 'ease', name: 'Easing', type: 'select', bind: 'ease', options: Object.keys(RESPONSES).map((k) => ({ value: k, label: cap(k) })) },
      ] },
    ],
    output: [{ title: 'Output', controls: [
      { id: 'placeAs', name: 'Place as', type: 'segmented', bind: 'placeAs', options: PLACE },
      { id: 'save', name: saved ? `Saved as ${saved}` : 'Save as sketch', type: 'button', bind: 'act', act: 'save' },
    ] }],
  }
  /* a slider shows the first letter's value while it is bound */
  const shown = (k) => (isBinding(st[k]) ? cells[0]?.p?.[k] ?? constOf(st, k) : st[k])
  const tool = {
    id: 'type-generate',
    valueOf: (x) => (x.bind === 'ends' ? st.ends ?? (st.nib ? 'round' : 'flat') : PARAMS[x.bind] ? shown(x.bind) : st[x.bind]),
    set: (x) => (v) => {
      if (PARAMS[x.bind]) setFocus(x.bind)
      if (x.bind === 'fromFont') return fromFont(v)
      return put(x.bind, v)
    },
    layersFor: () => [],
    run: (act) => (act === 'save' ? save() : SETS[act] && put('letters', SETS[act])),
    locked: (x) => !!locks[x.bind],
    lock: (x) => setLocks((l) => ({ ...l, [x.bind]: !l[x.bind] })),
    bindDot: (x) => (PARAMS[x.bind] ? <BindDot always param={{ key: x.bind, label: x.name, min: x.min, max: x.max }} layer={st} setProp={(k, v) => bind(k, isBinding(v) ? v : 'none')} /> : null),
  }
  const fill = step === 'letters' ? <ReadDesign read={read} fontGlyph={font} st={st} />
    : step === 'output' ? <Sketches sketches={sketches} onOpen={open} />
      : <Modulation k={focus && (step === 'skeleton' ? SKELETON : step === 'weight' ? [...STROKE, ...NIB] : VARIED).includes(focus) ? focus : null} st={st} bind={bind} />
  const title = ch ? glyphName(ch) : 'Sketch'
  return (
    <WindowGenerator tool={tool} title={title} kind="Generate" dock={['Generate', title]} wide resizable="type-generate" size={null}
      steps={STEPS} step={step} onStep={setStep} params={st} groups={GROUPS[step]} advanced={[]} advancedKey={`type-generate:${step}`}
      canApply={list.length > 0} applyHint="Nothing picked the generator can draw" fill={fill} randomiseScopes={SCOPES}
      live={live} onLive={setLive} onReset={() => { setSt(first()); setPicked(null) }} onRandomise={roll}
      onCancel={onClose} onApply={() => onApply(list.map((x) => ({ ...x, p: { ...x.p, placeAs: st.placeAs } })))}
      preview={<Sheet cells={cells} cellsAt={cellsAt} moving={moving} st={st} picked={picked} onPick={pick} fontGlyph={font} />} ratio={1}
      below={<><KeepStrip keeps={keeps} onKeep={keep} onBack={back} thumb={keptPicture} /><Proof text={proof} onText={setProof} cells={cells} fontGlyph={fontGlyph} st={st} /></>} />
  )
}
