/**
 * The pattern rules: the lists a rule picks from, a new rule and a rolled one. The row that edits a rule is
 * `shell/properties/Pattern.jsx`; the older one drawn here is in `_local/retired/209-plan-123-unused-ui/`.
 *
 * Rule shape (mirrors `pattern-lab/render.js` consumer):
 *   { id, selectKind, n, offset, n2, offset2, expression,
 *     groupW, groupH, rotate, flipH, flipV, hide, opacity }
 *
 * Helper exports (`newRule`, `randomRule`, `SELECT_OPTIONS`, `ROTATE_OPTIONS`)
 * let consumers build + randomize rule arrays without re-implementing.
 */

export const SELECT_OPTIONS = [
  { value: 'all',        label: 'All cells' },
  { value: 'every-col',  label: 'Every Nth col' },
  { value: 'every-row',  label: 'Every Nth row' },
  { value: 'both',       label: 'Nth col × Nth row' },
  { value: 'every-nth',  label: 'Every Nth (flat)' },
  { value: 'checker',    label: 'Checker' },
  { value: 'expression', label: 'Expression…' },
]

export const ROTATE_OPTIONS = [
  { value: 0,   label: '0°' },
  { value: 90,  label: '90°' },
  { value: 180, label: '180°' },
  { value: 270, label: '270°' },
]

const RANDOM_KINDS   = ['every-col', 'every-row', 'both', 'every-nth', 'checker']
const RANDOM_ROTATES = [0, 90, 180, 270]

let nextRuleId = 1
const ruleId = () => `r${nextRuleId++}`

export const newRule = () => ({
  id:         ruleId(),
  selectKind: 'every-col',
  n:          2,
  offset:     0,
  n2:         2,
  offset2:    0,
  expression: 'sin(col * 0.6) + cos(row * 0.6)',
  groupW:     1,
  groupH:     1,
  rotate:     90,
  flipH:      false,
  flipV:      false,
  hide:       false,
  opacity:    1,
})

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export const randomRule = () => ({
  id:         ruleId(),
  selectKind: pick(RANDOM_KINDS),
  n:          Math.floor(Math.random() * 5) + 2,
  offset:     Math.floor(Math.random() * 3),
  n2:         Math.floor(Math.random() * 5) + 2,
  offset2:    Math.floor(Math.random() * 3),
  expression: 'sin(col * 0.6) + cos(row * 0.6)',
  groupW:     Math.random() > 0.6 ? Math.floor(Math.random() * 3) + 1 : 1,
  groupH:     Math.random() > 0.6 ? Math.floor(Math.random() * 3) + 1 : 1,
  rotate:     pick(RANDOM_ROTATES),
  flipH:      Math.random() > 0.6,
  flipV:      Math.random() > 0.6,
  hide:       Math.random() > 0.85,
  opacity:    Math.random() > 0.7 ? 0.4 + Math.random() * 0.6 : 1,
})
