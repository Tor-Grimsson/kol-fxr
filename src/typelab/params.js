/* The lab's parameters, in font units (1000 per em). A new file's defaults are TG Dylgjur's at 1000 units (plan 87
 * 2.1): its metrics and side-bearing as measured, weight, contrast, width and roundness read off its h, l and o.
 * A parameter stays only if moving it changes a letter (plan 05, 2.2). */

export const UPM = 1000

export const PARAMS = {
  /* metrics */
  ascender:  { group: 'Metrics', label: 'ascender',    def: 781, min: 600, max: 950 },
  capHeight: { group: 'Metrics', label: 'cap height',  def: 684, min: 500, max: 850 },
  xHeight:   { group: 'Metrics', label: 'x-height',    def: 488, min: 300, max: 700 },
  descender: { group: 'Metrics', label: 'descender',   def: -195, min: -350, max: -80 },
  overshoot: { group: 'Metrics', label: 'overshoot',   def: 8,   min: 0,   max: 30 },
  /* shape */
  weight:    { group: 'Shape',   label: 'weight',      def: 62,  min: 16,  max: 220 },
  contrast:  { group: 'Shape',   label: 'contrast',    def: 0.74, min: 0,  max: 0.9, step: 0.01 },
  width:     { group: 'Shape',   label: 'width',       def: 0.81, min: 0.6, max: 1.6, step: 0.01 },
  roundness: { group: 'Shape',   label: 'roundness',   def: 0.85, min: 0,  max: 1,   step: 0.01 },
  arch:      { group: 'Shape',   label: 'arch',        def: 0.7, min: 0.4, max: 0.95, step: 0.01 },
  aperture:  { group: 'Shape',   label: 'aperture',    def: 0.5, min: 0.1, max: 0.9, step: 0.01 },
  slant:     { group: 'Shape',   label: 'slant',       def: 0,   min: -12, max: 20,  step: 0.5 },
  /* the letter's nib (plan 71 2.1), drawn in place of weight and contrast while the Shape section's Nib switch is on
     (`nib`, a boolean beside these, off by default). LTTR/INK's default nib: 30 wide, 15 high, at 45° */
  nibW:      { group: 'Shape',   label: 'Nib width',   def: 30,  min: 0,   max: 300 },
  nibH:      { group: 'Shape',   label: 'Nib height',  def: 15,  min: 0,   max: 300 },
  nibA:      { group: 'Shape',   label: 'Nib angle',   def: 45,  min: -90, max: 90 },
  /* spacing */
  sidebearing: { group: 'Spacing', label: 'side-bearing', def: 31, min: 0, max: 160 },
}

export const GROUPS = ['Metrics', 'Shape', 'Spacing']

export const defaults = () => Object.fromEntries(Object.entries(PARAMS).map(([k, d]) => [k, d.def]))

export const clampParam = (k, v) => Math.min(PARAMS[k].max, Math.max(PARAMS[k].min, v))

/* RANDOMISE (plan 77 W1): every parameter but the metrics and the locked ones to a value in its range; the nib's three
   numbers only while the nib is on, so a roll with the nib off leaves them where they were */
const NIB = ['nibW', 'nibH', 'nibA']
export function randomParams(p, locks = {}, rnd = Math.random) {
  const next = { ...p }
  Object.entries(PARAMS).forEach(([k, d]) => {
    if (d.group === 'Metrics' || locks[k] || (!p.nib && NIB.includes(k))) return
    const v = d.min + rnd() * (d.max - d.min)
    next[k] = d.step ? Math.round(v / d.step) * d.step : Math.round(v)
  })
  return next
}
