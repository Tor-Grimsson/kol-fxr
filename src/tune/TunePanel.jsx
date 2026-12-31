import { useMemo } from 'react'
import { AssetGrid, LabeledControlSection, RailHint } from '@kolkrabbi/kol-component'
import { inksOf } from './inks.js'
import { systemHelp, systemMeasures, systemSeeds, systemSpec, tunerAdvancedSpec, tunerDefaults, tunerPresets } from './engine/index.js'
import RailTweaks from '../editor/ui/RailTweaks.jsx'

/* THE TUNE PANELS (plan-2026-11-19-kolbox-whats-left R9): System and Tuner as his canvas has them, one to one (src/tune/, plan 72 1.1: owned by no screen): System is
 * the `system-01-arcs` board's panel with the 24 rolls of `system-02-seeds` to pick from; Tuner is
 * `tuner-02-advanced`'s, every setting. Both lay their sections under three tabs (SYSTEM_TABS, TUNER_TABS). The editor's Tune mode and apps/tuner both
 * draw these. */

const defaults = (spec) => Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, s.default]))

/* System starts on its board's defaults. A dragged handle writes its value into its own control (plan 73 4.1); `over`
   (the canvas's drags held beside the controls) is only read from forms saved before */
export const SYSTEM_START = { ...defaults(systemSpec), /* a roll sets every part, stamped (./tune.js systemSettings) */ rollAll: true }

/* Tuner starts on the advanced board's settings that draw or read the form (Start here, Form, Guides, Show, Color) and
 * leaves the tuning ones unset, so the preset governs them until one is moved: the engine's own rule. The preset is
 * tuner-01-form's (golden), as it was before the one board (plan 73 4.1) */
const TUNING = ['Follow the form', 'Ladder', 'Curves', 'Corners']
export const TUNER_START = {
  ...Object.fromEntries(Object.entries(tunerAdvancedSpec).filter(([, s]) => !TUNING.includes(s.section)).map(([k, s]) => [k, s.default])),
  preset: 'golden',
  /* the engine's scale for effect, stamped (./tune.js EFFECT_SCALE, engineSettings) */
  effectScale: 1,
  /* an SVG read part by part, the port's reader, stamped; a form saved without it keeps the package's (./tune.js engineSettings) */
  svgByPart: true,
}
/* a tuning setting still unset shows what is drawn: the preset's value, else the engine's plain default */
const shownTuner = (v) => {
  const pre = tunerPresets[v.preset] ?? {}, out = { ...v }
  const eng = { ladderUnit: 'unit', curveDrift: 'drift' } /* the engine's own names for the two the audit renamed */
  for (const [k, s] of Object.entries(tunerAdvancedSpec)) if (out[k] === undefined && TUNING.includes(s.section)) out[k] = pre[eng[k] ?? k] ?? tunerDefaults[eng[k] ?? k] ?? s.default
  return out
}

/* SHOW AND CONSTRUCTION (plan 73 3.3, 3.4): two rows of the board's own, in the Guides section. Show takes the marks off in the canvas's five steps (its `constructionAmount`, 1 to 0 by 0.25: all, no
   measures, no circles, the outline only, the form alone); Construction is the marks' opacity. Both act on the board
   only and are kept with the settings */
export const SHOW_STEPS = [[1, 'all'], [0.75, 'no measures'], [0.5, 'no circles'], [0.25, 'outline only'], [0, 'form alone']]
const showName = (a) => (SHOW_STEPS.find(([v]) => v === +a) ?? SHOW_STEPS[0])[1]
const BOARD_ROWS = {
  constructionAmount: { editor: 'enum', options: SHOW_STEPS.map(([, n]) => n), default: 'all' },
  constructionOpacity: { editor: 'range', min: 0, max: 100, step: 1, unit: '%', default: 100 },
}
/* THE ROWS' NAMES (plan 105 1.3): the engine's word in sentence case, a plain name where the engine's does not say it.
   Only the label; the settings and the files keep the engine's names. `x` and `y` keep their letter, the board's marks */
const NAMES = {
  constructionAmount: 'Show', constructionOpacity: 'Construction', construction: 'Guide lines', math: 'Measures',
  y: 'Radius y', x: 'Step x', axisAt: 'Axis position', footAt: 'Foot position', corner: 'Corner style',
}
const sentence = (k) => { const w = k.replace(/([a-z])([A-Z])/g, (_, a, b) => `${a} ${b.toLowerCase()}`); return w[0].toUpperCase() + w.slice(1) }
export const labelsOf = (spec) => Object.fromEntries(Object.keys(spec).map((k) => [k, NAMES[k] ?? sentence(k)]))
/* ONE NAME, ONE RANGE, ONE PLACE (plan fills, effects, tuner 6.3): what both tools have stands the same in both. Reset is
   the last row of the first section, Harmony the first of Measures (the engine's Ladder in Tune), and every row that only
   changes how the board looks is in Guides, in this order; Size has Generate's range. Tune's Harmony and Grid have one
   choice more, preset and auto, which only a form that is read has */
const GUIDES = ['grid', 'gridStep', 'gridTurn', 'keylines', 'comb', 'combScale', 'construction', 'math', 'outline', 'handles', 'constructionAmount', 'constructionOpacity', 'size', 'help']
/* not rows: nothing in fxr reads `fill`, and the board draws in the construction style's roles (plan 73), so `palette`,
   `ink` and `ground` never moved the form; `upload` gave way to the Reference section (./TuneMode.jsx). The settings and
   the files keep them */
const NO_ROW = ['fill', 'palette', 'ink', 'ground', 'upload']
/* the engine's sections that stand in another one here, so no tab has more than three (6.5) */
const INTO = { Arcs: 'Parts', Ladder: 'Measures', 'Follow the form': 'Form' }
const panelOf = (spec) => {
  const all = Object.fromEntries(Object.entries({ ...spec, ...BOARD_ROWS, size: { ...systemSpec.size } }).map(([k, r]) => [k, { ...r, section: INTO[r.section] ?? r.section }]))
  return Object.fromEntries([
    ...Object.entries(all).filter(([k]) => !NO_ROW.includes(k) && !GUIDES.includes(k)),
    ...GUIDES.filter((k) => all[k]).map((k) => [k, { ...all[k], section: 'Guides' }]),
  ])
}
/* Reset (plan 77 W1, as the Tuner's): a button at the foot of Randomise that puts every System setting back, one undo step */
const { random: randomRow, ...systemRows } = panelOf(systemSpec)
const SYSTEM_PANEL = { random: randomRow, reset: { editor: 'button', text: 'Reset', section: 'Randomise' }, ...systemRows }
/* ONE BOARD (plan 73 4.1, LogoShapesReorganized): the Tuner's settings are the advanced board's, each with
   its row while it acts. `reset` is a button, not a switch: it puts every setting back */
const TUNER_ORDER = ['Start here', 'Measures', 'Form', 'Curves', 'Corners', 'Guides']
const TUNER_PANEL = Object.fromEntries(Object.entries({
  ...panelOf(tunerAdvancedSpec), reset: { ...tunerAdvancedSpec.reset, editor: 'button', text: 'Reset' }, effect: { ...tunerAdvancedSpec.effect, min: 0, max: 100, step: 1, unit: '%', default: 100 },
}).sort(([, a], [, b]) => TUNER_ORDER.indexOf(a.section) - TUNER_ORDER.indexOf(b.section)))
const SYSTEM_LABELS = labelsOf(SYSTEM_PANEL), TUNER_LABELS = labelsOf(TUNER_PANEL)
/* THE TABS (6.5): three each, no more than three sections under one. View holds the Guides and what the mode adds to it
   (./TuneMode.jsx: Generate's Reference, the Readout); Layout has the Move section too (./MoveStage.jsx). Your own parts
   has its Criteria for a Form and nothing to lay out */
export const SYSTEM_TABS = [
  { value: 'form', label: 'Form', sections: ['Randomise', 'Measures', 'Parts'] },
  { value: 'layout', label: 'Layout', sections: ['Layout', 'Move'] },
  { value: 'view', label: 'View', sections: ['Guides'] },
]
const RULED_TABS = [{ value: 'form', label: 'Form', sections: ['Criteria'] }, SYSTEM_TABS[2]]
export const TUNER_TABS = [
  { value: 'form', label: 'Form', sections: ['Start here', 'Measures', 'Form'] },
  { value: 'corners', label: 'Corners', sections: ['Curves', 'Corners'] },
  { value: 'view', label: 'View', sections: ['Guides'] },
]

/* A ROW SHOWS ONLY WHILE IT ACTS (6.3). `v` the settings as the panel shows them. Show's step takes whole kinds of marks
   off the board (./Board.jsx SHOW_MARKS), and with them the rows that draw only those */
const on = (x, d) => (x === undefined || x === null || x === '' ? d : !(x === false || x === 'false'))
const stepOf = (v) => +(v.constructionAmount ?? 1)
const guideActs = (k, v) => {
  const a = stepOf(v)
  if (k === 'keylines') return a >= 0.75
  if (k === 'math') return a === 1
  if (k === 'construction' || k === 'constructionOpacity') return a >= 0.5
  return true
}
const systemActs = (k, v, ruled) => {
  const a = stepOf(v)
  /* Your own parts has no step x to set a grid by, and its parts have handles of their own (./Rules.jsx) */
  if (ruled && ['grid', 'gridStep', 'gridTurn', 'handles'].includes(k)) return false
  if (k === 'grid') return a >= 0.5
  if (k === 'gridStep' || k === 'gridTurn') return a >= 0.5 && !!v.grid && v.grid !== 'off'
  if (k === 'footAt' || k === 'footSize') return on(v.foot, true)
  /* the angle is a mark and a handle, never part of the form */
  if (k === 'angle') return on(v.handles, true) || (a >= 0.75 && on(v.construction, true)) || (a === 1 && on(v.math, true))
  return guideActs(k, v)
}
/* `strokes`: the form is read as lines with a weight, which have ends and take neither curves nor eased corners. A choice
   left on `preset` is read as the preset's */
const tunerActs = (k, v, strokes) => {
  const a = stepOf(v), built = v.view !== 'original', choice = (n) => (v[n] === 'preset' ? tunerPresets[v.preset]?.[n] ?? tunerDefaults[n] : v[n])
  const bezier = built && !strokes && choice('curves') === 'bezier'
  if (k === 'ends') return strokes
  if (k === 'curves' || k === 'corner') return built && !strokes
  if (k === 'harmonize') return bezier
  if (k === 'curveDrift') return bezier && on(v.harmonize, true)
  if (k === 'cornerSize') return built && !strokes && choice('corner') === 'round'
  /* the grid is scored in the Readout at every step of Show */
  if (k === 'gridStep' || k === 'gridTurn') return !!v.grid && v.grid !== 'off'
  if (k === 'comb') return built && a >= 0.5
  if (k === 'combScale') return built && a >= 0.5 && on(v.comb, false)
  if (k === 'outline') return built && a >= 0.75
  return guideActs(k, v)
}
/* ON A SHAPE IN PLACE (fxr plan 107 4.1: Tune as a popover over the type lab): only the rows that change the shape
   handed back. The board's own (Guides, Size among them, and the view) draw nothing on the letter; nor do, on a
   letter, Angle (the System's marks only), Read and Ends (a letter is handed in as an outline, they act on a form read
   as strokes) or Harmonize and Curve drift (every letter's pieces are refused by it; checked on h, o, a and S) */
const NOT_ON_A_LETTER = ['view', 'angle', 'read', 'ends', 'harmonize', 'curveDrift']
const sectionKeys = (spec, sections) => Object.keys(spec).filter((k) => sections.includes(spec[k].section) && !NOT_ON_A_LETTER.includes(k))
const SYSTEM_SHAPE = sectionKeys(SYSTEM_PANEL, ['Randomise', 'Measures', 'Parts', 'Layout'])
/* Your own parts (plan 113 W2): the mark's own measures are not its, the marks shown are */
const SYSTEM_RULED = sectionKeys(SYSTEM_PANEL, ['Guides'])
const TUNER_SHAPE = sectionKeys(TUNER_PANEL, TUNER_ORDER.filter((x) => x !== 'Guides'))
/* the settings as the panel shows them (Show by its name, effect as a percent) and a row's value back as the settings
   keep it. Effect is the one place the panel's value meets the engine's: the panel reads 0 to 100% (his, 2026-11-29,
   as before the port), the settings and the engine keep 0 to 1 (./tune.js EFFECT_SCALE) */
const shownBoard = (v) => ({ ...v, constructionAmount: showName(v.constructionAmount ?? 1), ...(v.effect !== undefined ? { effect: Math.round(+v.effect * 100) } : {}) })
const keptBoard = (k, x) => (k === 'constructionAmount' ? (SHOW_STEPS.find(([, n]) => n === x) ?? SHOW_STEPS[0])[0] : k === 'effect' ? +x / 100 : x)

/* a dragged handle's value, written into its own control (plan 73 4.1). A roll (random above 0) or a drag kept from
   before (`over`) sets the measures itself, so its measures are written into their controls first and random goes to
   0, your own measures: the form does not move, and the dragged one is then the control's */
const MEASURES = ['harmony', 'y', 'x', 'steps', 'angle', 'circles', 'axisAt', 'join', 'invert', 'bar', 'foot', 'footAt', 'footSize', 'mirror', 'flip']
const onRoll = (s) => !!(+s.random || s.over)
/* the settings as the panel shows them: on a roll, the roll's own measures, which are what the board draws (plan 105 1.1) */
export const systemShown = (s) => { if (!onRoll(s)) return s; const m = systemMeasures(s); return { ...s, ...Object.fromEntries(MEASURES.map((k) => [k, m[k]])) } }
export const systemDragWrite = (s, k, v) => {
  const base = onRoll(s) ? { ...systemShown(s), random: 0 } : s
  const { over, ...rest } = base
  return { ...rest, [k]: v }
}

/* a row of the panel written: a measure goes the dragged handle's way, so it moves the form on a roll too (plan 105 1.1);
   a new roll lets go of what a handle dragged before */
export const systemWrite = (s, k, v) => (MEASURES.includes(k) ? systemDragWrite(s, k, v) : k === 'random' ? { ...s, random: v, over: null, rollAll: true } : { ...s, [k]: v })

/* his board's note: the key for the form alone */
export const PeekHint = () => (
  <LabeledControlSection variant="editor">
    <RailHint docked>H switches to the mark alone and back.</RailHint>
  </LabeledControlSection>
)

/* system-02-seeds: random 1 to 24, each a real render of the mark in ink on paper; a pick sets random */
let seeds = null
export function SystemRolls({ values, onPick }) {
  const value = values.random, inks = inksOf({ palette: 'ink on paper' })
  const items = useMemo(() => (seeds ??= systemSeeds({ construction: false, math: false, fill: 'ink' })), [])
  return (
    <LabeledControlSection variant="editor" label="The mark">
      <AssetGrid cols={2} aspect="3/2" data-system-rolls value={value} onPick={({ id }) => onPick(id)}
        tiles={items.map((it, i) => ({ id: i + 1, 'aria-label': it.label, preview: (
          <svg viewBox="0 0 1200 800" className="block h-auto w-full" style={{ background: inks.ground }} aria-hidden="true">
            <path d={it.d} transform="translate(600 400)" fill={inks.ink} />
          </svg>
        ) }))} />
    </LabeledControlSection>
  )
}

/* `rolls`: the 24 rolls under the settings (the Tuner screen shows them in its left rail instead); `own`: rows of the
   mode's own under the tabs, `{ spec, values, labels, help, onChange }` (Move, or Your own parts' Criteria); `children`:
   what the mode adds to the View tab; `tab` and `onTab` the open tab */
export function SystemPanel({ values, onChange, onReset, rolls = true, shape = false, ruled = false, own = null, tab, onTab, children }) {
  const shown = systemShown(values), keys = (shape ? SYSTEM_SHAPE : ruled ? SYSTEM_RULED : Object.keys(SYSTEM_PANEL)).filter((k) => systemActs(k, shown, ruled))
  const write = (k, x) => (own?.spec[k] ? own.onChange(k, x) : k === 'reset' ? onReset?.() : onChange(k, keptBoard(k, x)))
  return (
    <>
      <RailTweaks spec={{ ...SYSTEM_PANEL, ...own?.spec }} keys={[...keys, ...Object.keys(own?.spec ?? {})]} values={{ ...shownBoard(shown), ...own?.values }} onChange={write}
        help={{ ...systemHelp, ...own?.help }} labels={{ ...SYSTEM_LABELS, ...own?.labels }} tabs={ruled ? RULED_TABS : SYSTEM_TABS} tab={tab} onTab={onTab} line={!shape} />
      {tab === 'view' && children}
      {rolls && !shape && <SystemRolls values={values} onPick={(n) => onChange('random', n)} />}
      {!shape && <PeekHint />}
    </>
  )
}

export function TunerPanel({ values, onChange, onReset, shape = false, strokes = false, tab, onTab, children }) {
  const settled = shownTuner(values)
  const keys = (shape ? TUNER_SHAPE : Object.keys(TUNER_PANEL)).filter((k) => tunerActs(k, settled, strokes))
  return (
    <>
      <RailTweaks spec={TUNER_PANEL} keys={keys} values={shownBoard(settled)} labels={TUNER_LABELS} tabs={TUNER_TABS} tab={tab} onTab={onTab} line={!shape}
        onChange={(k, x) => (k === 'reset' ? onReset() : onChange(k, keptBoard(k, x)))} />
      {tab === 'view' && children}
      {!shape && <PeekHint />}
    </>
  )
}
