// Live palette + opacity singletons for the penrose prototypes — ported from
// kol-labs-single src/pages/penrose/settings.js, minus the page chrome
// (FONTS / FRAMES / THEMES): the editor's loop host resolves the theme and
// writes the five roles here each tick (host.js → syncPalette).
//
// The prototype draw helpers (common.js → pc / rampRGB / roleRGB) and the
// colour tint (tint.js) read these live, so all ~100 prototype files retint
// without editing any of them. Initial values are the labs 'ink' theme; the
// host overwrites them before the first step.

export const PALETTE = {
  bg: '#0a0b14',
  fg: '#f0ead8',
  dim: '#4a4d60',
  accent: '#8b8fd6',
  warm: '#f3c9c4',
  grid: 'rgba(240, 234, 216, 0.07)',
}
/* the layer's own five colours while PALETTE holds the keys of a painted layer (lib/paints.js) */
export const REAL = { on: false, pal: PALETTE }
/* the dotted mask edge: off for a layer whose params say `outline: false` (the landing's pieces), else on */
export const OUTLINE = { on: true }
export const setPalette = (vars) => Object.assign(PALETTE, vars)

// Live per-role opacity multipliers (0–5; 1 = as authored). The prototypes
// draw most elements at low authored alpha; pc() and the tint scale each
// role's alpha by these. dim defaults to 5 — labs PenrosePage boots with
// { fg: 1, accent: 1, dim: 5, warm: 1 }, so dim at 1 rendered the editor's
// dim strokes 5× fainter than labs (the silent visual-parity bug).
export const OPACITY = { fg: 1, accent: 1, dim: 5, warm: 1 }
export const setOpacity = (o) => Object.assign(OPACITY, o)

// Layer params → the live singleton (labs setOpacity(opacity) parity). The
// penrose host calls this next to syncPalette once the four role-opacity
// schema entries land (fgOpacity/accentOpacity/dimOpacity/warmOpacity).
export const syncOpacity = (p) => setOpacity({
  fg: p.fgOpacity ?? 1,
  accent: p.accentOpacity ?? 1,
  dim: p.dimOpacity ?? 5,
  warm: p.warmOpacity ?? 1,
})

// THE FINISH (plan 120 3.2): what the eye sees in a piece's drawing, as settings of the Finish section. A piece lists
// the ones it draws in its own `params`, so a piece that draws no glow shows no Glow. Each starts at the value that
// draws what the piece drew before it had the setting, and a file saved before has none of the keys and opens the same.
//   SMOOTHING   the shared painter's (crisp.js): 0 is the grid's own hard cells, 1 the curve through them
//   GLOW        how strong the piece's own halo is: 0 switches it off, 1 is as authored
//   GRADIENT    a value run through a ramp of colours: the Editor's gradient in place of the piece's own
//   GRAIN       how strong the piece's own noise is
//   steps(n)    how many flat tones a ramp is cut into, where the piece cuts one
// `finish` names which of the five a setting is; the docs table and finish.check.mjs read it.
const fin = (finish, key, label, min, max, step, dflt) => ({ key, label, type: 'range', min, max, step, default: dflt, rail: 'Finish', noRandom: true, finish })
export const SMOOTHING = fin('smoothing', 'smoothing', 'Smoothing', 0, 1, 0.05, 1)
export const GLOW = fin('glow', 'glowAmount', 'Glow', 0, 2, 0.05, 1)
/* The Gradient a piece runs a value through (plan 121 1.3): the Editor's stops, under `tonePaint`; none is the piece's own
   colours. `start` is those colours as [place, role, how much of it over the background], `covers` the roles that draw
   nothing else, so their rows leave the rail while a gradient stands in for them. The two numbers it had before
   (`gradient`, `gradientMid`) are out of the rail, and a file that used them draws as it did. */
export const toneParam = (start, covers = []) => ({ key: 'tonePaint', label: 'Gradient', type: 'paint', default: null, rail: 'Finish', noRandom: true, animatable: false, finish: 'gradient', start, covers })
export const GRADIENT = (start, covers) => [toneParam(start, covers), ...[fin('gradient', 'gradient', 'Gradient', 0, 2, 0.05, 1), fin('gradient', 'gradientMid', 'Gradient midpoint', 0.1, 0.9, 0.01, 0.5)].map((p) => ({ ...p, when: () => false }))]
export const GRAIN = fin('grain', 'grainAmount', 'Grain', 0, 2, 0.05, 1)
export const steps = (dflt, min = 2, max = 12) => ({ ...fin('steps', 'colourSteps', 'Steps', min, max, 1, dflt), type: 'int' })
/* the keys a piece's step reads as it runs: spread into its `live` list beside its own */
export const FINISH_KEYS = ['smoothing', 'glowAmount', 'gradient', 'gradientMid', 'grainAmount', 'colourSteps', 'tonePaint']

// The layer's Smoothing and Gradient, for the shared painter and the ramp helpers (the host writes them each draw, as it
// does the palette). Glow, Grain and Steps are each piece's own to read from its params.
/* `tone`: a gradient stands in for the piece's ramp (the host sets it) */
export const FINISH = { smoothing: 1, gradient: 1, gradientMid: 0.5, tone: false }
const within = (v, lo, hi, d) => { const n = Number(v ?? d); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d }
export const syncFinish = (p) => { FINISH.smoothing = within(p.smoothing, 0, 1, 1); FINISH.gradient = within(p.gradient, 0, 2, 1); FINISH.gradientMid = within(p.gradientMid, 0.1, 0.9, 0.5) }
/* a ramp's value, 0 to 1, through the layer's Gradient: untouched at its start values */
export const grade = (t) => (FINISH.gradient === 1 && FINISH.gradientMid === 0.5 ? t : Math.max(0, Math.min(1, (t - FINISH.gradientMid) * FINISH.gradient + 0.5)))
