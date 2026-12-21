import { useMemo } from 'react'
import { LabeledControl, LabeledControlSection, MediaTile, Switch } from '@kolkrabbi/kol-component'
import { inksOf } from './inks.js'
import { systemHelp, systemMeasures, systemSeeds, systemSpec, tunerAdvancedSpec, tunerDefaults, tunerPresets } from './engine/index.js'
import RailTweaks from '../editor/ui/RailTweaks.jsx'

/* THE TUNE PANELS (plan-2026-11-19-kolbox-whats-left R9): System and Tuner as his canvas has them, one to one (src/tune/, plan 72 1.1: owned by no screen): System is
 * the `system-01-arcs` board's panel with the 24 rolls of `system-02-seeds` to pick from; Tuner is `tuner-01-form`'s,
 * and its `advanced` switch swaps in `tuner-02-advanced`'s, every setting. The editor's Tune mode and apps/tuner both
 * draw these. */

const defaults = (spec) => Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, s.default]))

/* System starts on its board's defaults. A dragged handle writes its value into its own control (plan 73 4.1); `over`
   (the canvas's drags held beside the controls) is only read from forms saved before */
export const SYSTEM_START = defaults(systemSpec)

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

/* SHOW AND CONSTRUCTION (plan 73 3.3, 3.4): two rows of the board's own, in the Guides section (the System has none: its
   Show section). Show takes the marks off in the canvas's five steps (its `constructionAmount`, 1 to 0 by 0.25: all, no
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
  constructionAmount: 'Show', constructionOpacity: 'Construction', construction: 'Guide lines', math: 'Measures', upload: 'Reference',
  y: 'Radius y', x: 'Step x', axisAt: 'Axis position', footAt: 'Foot position', corner: 'Corner style',
}
const sentence = (k) => { const w = k.replace(/([a-z])([A-Z])/g, (_, a, b) => `${a} ${b.toLowerCase()}`); return w[0].toUpperCase() + w.slice(1) }
export const labelsOf = (spec) => Object.fromEntries(Object.keys(spec).map((k) => [k, NAMES[k] ?? sentence(k)]))
/* the spec with the two rows after the last row of `section` (the canvas's own constructionAmount row, in its Show
   section, gives way to Show's, which plan 73 3.3 puts in Guides) */
const withBoardRows = (spec, section) => {
  const rows = Object.entries(spec).filter(([k]) => !(k in BOARD_ROWS)), at = rows.map(([, r]) => r.section).lastIndexOf(section) + 1
  return Object.fromEntries([...rows.slice(0, at), ...Object.entries(BOARD_ROWS).map(([k, r]) => [k, { ...r, section }]), ...rows.slice(at)])
}
/* System's `library` (the canvas's first row, a board setting): a library mark as the reference image behind the form,
   picked in the same window as Modify's source (./LibraryPicker.jsx, plan 73 4.2); looked at, never written */
/* Reset (plan 77 W1, as the Tuner's): a button at the foot of Randomise that puts every System setting back, one undo step.
   `fill` (ink or grey) is left out: only the source canvas's seed tiles read it, and fxr's board draws the form in the
   construction style's roles (plan 73), so the row moved nothing (decided for review) */
const systemRows = Object.entries(withBoardRows(systemSpec, 'Show')).filter(([k]) => k !== 'fill')
const randomiseEnd = systemRows.map(([, r]) => r.section).lastIndexOf('Randomise') + 1
const SYSTEM_PANEL = {
  library: { editor: 'button', text: 'From the library…', section: 'Library' },
  ...Object.fromEntries([...systemRows.slice(0, randomiseEnd), ['reset', { editor: 'button', text: 'Reset', section: 'Randomise' }], ...systemRows.slice(randomiseEnd)]),
}
/* ONE BOARD (plan 73 4.1, LogoShapesReorganized): the Tuner's settings are the advanced board's, every one. The simple
   board's eight (preset, effect, read, view, Reset, keylines, grid, comb) and the board's two rows show first; the
   advanced switch shows the rest, in the canvas's order. `reset` is a button, not a switch: it puts every setting back */
const TUNER_PANEL = { ...withBoardRows(tunerAdvancedSpec, 'Guides'), reset: { ...tunerAdvancedSpec.reset, editor: 'button', text: 'Reset' }, effect: { ...tunerAdvancedSpec.effect, min: 0, max: 100, step: 1, unit: '%', default: 100 } }
const SYSTEM_LABELS = labelsOf(SYSTEM_PANEL), TUNER_LABELS = labelsOf(TUNER_PANEL)
const SIMPLE = ['preset', 'effect', 'read', 'view', 'reset', 'keylines', 'grid', 'comb', ...Object.keys(BOARD_ROWS)]
/* ON A SHAPE IN PLACE (fxr plan 107 4.1: Tune as a popover over the type lab): only the rows that change the shape
   handed back. The board's own (Library, Grid, Guides, Show, Color, the view) draw nothing on the letter; nor do, on a
   letter, Angle (the System's marks only), Read and Ends (a letter is handed in as an outline, they act on a form read
   as strokes) or Harmonize and Curve drift (every letter's pieces are refused by it; checked on h, o, a and S) */
const NOT_ON_A_LETTER = ['view', 'angle', 'read', 'ends', 'harmonize', 'curveDrift']
const sectionKeys = (spec, sections) => Object.keys(spec).filter((k) => sections.includes(spec[k].section) && !NOT_ON_A_LETTER.includes(k))
const SYSTEM_SHAPE = sectionKeys(SYSTEM_PANEL, ['Randomise', 'Measures', 'Arcs', 'Parts', 'Layout'])
/* Your own parts (plan 113 W2): the mark's own measures are not its, the grid, the marks shown and the colours are */
const SYSTEM_RULED = sectionKeys(SYSTEM_PANEL, ['Grid', 'Show', 'Color'])
const TUNER_SHAPE = sectionKeys(TUNER_PANEL, ['Start here', 'Form', 'Follow the form', 'Ladder', 'Curves', 'Corners'])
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
export const systemWrite = (s, k, v) => (MEASURES.includes(k) ? systemDragWrite(s, k, v) : k === 'random' ? { ...s, random: v, over: null } : { ...s, [k]: v })

/* his board's note: the key for the form alone */
export const PeekHint = () => (
  <LabeledControlSection variant="editor">
    <p className="text-help text-oq-64" data-peek-hint>H switches to the mark alone and back.</p>
  </LabeledControlSection>
)

/* system-02-seeds: random 1 to 24, each a real render of the mark on its board's ground; a pick sets random */
let seeds = null
export function SystemRolls({ values, onPick }) {
  const value = values.random, inks = inksOf(values) ?? inksOf({ palette: 'ink on paper' })
  const items = useMemo(() => (seeds ??= systemSeeds({ construction: false, math: false, fill: 'ink' })), [])
  return (
    <LabeledControlSection variant="editor" label="Systems, 24 rolls">
      <div className="grid grid-cols-2 gap-2" data-system-rolls>
        {items.map((it, i) => (
          <MediaTile variant="pick" key={it.label} aspect="3/2" aria-label={it.label} selected={value === i + 1} onClick={() => onPick(i + 1)}
            preview={<svg viewBox="0 0 1200 800" className="block h-auto w-full" style={{ background: inks.ground }} aria-hidden="true">
              <path d={it.d} transform="translate(600 400)" fill={inks.ink} />
            </svg>} />
        ))}
      </div>
    </LabeledControlSection>
  )
}

/* `rolls`: the 24 rolls under the settings (the Tuner screen shows them in its left rail instead) */
export function SystemPanel({ values, onChange, onLibrary, onReset, rolls = true, shape = false, ruled = false }) {
  return (
    <>
      <RailTweaks spec={SYSTEM_PANEL} keys={shape ? SYSTEM_SHAPE : ruled ? SYSTEM_RULED : null} values={shownBoard(systemShown(values))} onChange={(k, x) => (k === 'library' ? onLibrary?.() : k === 'reset' ? onReset?.() : onChange(k, keptBoard(k, x)))} help={systemHelp} labels={SYSTEM_LABELS} />
      {rolls && !shape && <SystemRolls values={values} onPick={(n) => onChange('random', n)} />}
      {!shape && <PeekHint />}
    </>
  )
}

export function TunerPanel({ values, onChange, onReset, advanced, onAdvanced, shape = false }) {
  const keys = shape ? TUNER_SHAPE.filter((k) => advanced || SIMPLE.includes(k)) : advanced ? null : SIMPLE
  return (
    <>
      <RailTweaks spec={TUNER_PANEL} keys={keys} values={shownBoard(advanced ? shownTuner(values) : values)} labels={TUNER_LABELS}
        onChange={(k, x) => (k === 'reset' ? onReset() : onChange(k, keptBoard(k, x)))} />
      <LabeledControlSection variant="editor">
        <LabeledControl horizontal label="Advanced">
          <span className="flex flex-1 justify-end"><Switch variant="bare" aria-label="Advanced" checked={!!advanced} onChange={onAdvanced} /></span>
        </LabeledControl>
      </LabeledControlSection>
      {!shape && <PeekHint />}
    </>
  )
}
