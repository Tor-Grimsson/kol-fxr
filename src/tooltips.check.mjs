/* node src/tooltips.check.mjs [--list]: one rule for a tooltip (plan 77 W9, his: "its consistently in the way of me
   reading ui names and titles"). A tip names a control that shows no name of its own (an icon alone). A trigger whose
   words are on it (a button or tab with text, a menu item, a field showing its value) or that stands in a row with a
   label carries none; its aria-label stays. A native `title` tip follows the same rule, and is never put inside a
   Tooltip's trigger (two tips for one thing).
   Every `<Tooltip>` and every `title=` in src/ is read from the JSX (vite's parser) and given a verdict:
     icon      the trigger shows no words: allowed
     reason    the tip says why a dimmed control does nothing (its label empties when the control works, or a wrapper
               named for it): allowed, it is not a name
     whole     a native title on words cut short (`truncate`): it shows the whole of a name the box cuts, so it is
               not a second name over a readable one; allowed
     TEXT      the trigger shows words, or sits in a labelled row: fails
     unjudged  the trigger is a value the file passes in ({children}, {row}), or words the parser cannot read as text or
               not (a number readout like {zoom * 100}%): listed with --list, not failed
   `title=` on a part that draws it as a heading (a window, a rail header, a card) is no tip and is counted apart.
   Without --list only the fails and the counts are printed. Exit 1 on a fail. */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSync } from 'vite'

const src = fileURLToPath(new URL('.', import.meta.url))
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.jsx$/.test(e.name) ? [join(dir, e.name)] : []))

/* parts whose `title` is drawn as a heading or a name, or read only by a screen reader: never a hover tip (each read in
   its source, 2026-11-29) */
const TITLE_IS_HEADING = new Set([
  'RailHeader', 'ModalDialog', 'ModalShell', 'PopoverPanel', 'PanelShell', 'WindowPane', 'WindowFrame', 'Dialog', 'Section', 'Group',
  'RightRail', 'Collapsible', 'TimelineDock', 'TimelineRail', 'GeneratorWindow', 'MotionWindow', 'MediaLibrary', 'CatalogLibrary', 'BottomRail',
  'MobileEmptyState', 'MobileNavBar', 'MobileAnnouncementCard', 'ScreenCard', 'SourceCard', 'ProfileGlyph',
])
/* parts whose `title` becomes a kolbox Tooltip on an icon of their own (kol-hardware's IconButton and JackSocket, KOL's
   ColorSwatch and IconToggle, RackView's ChevronButton): judged as a Tooltip on the part */
const TITLE_IS_TOOLTIP = new Set(['IconButton', 'CtlJackSocket', 'ColorSwatch', 'IconToggle', 'ChevronButton', 'ToggleChip'])
/* DOM elements whose `title` is an accessible name, not a hover tip */
const TITLE_NOT_A_TIP = new Set(['iframe', 'svg'])
/* props that put words on a part */
const NAME_PROPS = ['label', 'name', 'text', 'children', 'placeholder']
/* parts that show their value as words (a Dropdown its choice, a field its text) */
const SHOWS_VALUE = new Set(['Dropdown', 'Input', 'SearchInput', 'Textarea'])
/* parts that do not draw a prop that would otherwise be words: an icon's label, the account chip's name and IconToggle's
   label (a screen reader's), a Tooltip's own label */
const NOT_DRAWN = { Icon: ['label', 'name'], IconLoader: ['label', 'name'], VectorLoader: ['label', 'name'], KolboxGlyph: ['label', 'name'], AccountMenu: ['name'], IconToggle: ['label'], Tooltip: ['label'] }
/* rows that draw their `label` beside or over their control: a tip on the control repeats the row's name */
const NAMED_ROWS = new Set(['LabeledControl', 'SettingsRow', 'FieldPair'])
/* wrappers named for a dimmed control's reason (Dim and Act in shell/properties/parts.jsx, Why in WindowMediaPicker,
   Hint in HomeRail: used only on a disabled row) */
const REASON_WRAPPERS = new Set(['Dim', 'Why', 'Hint'])

const nameOf = (n) => (n.type === 'JSXIdentifier' ? n.name : n.type === 'JSXMemberExpression' ? `${nameOf(n.object)}.${n.property.name}` : n.type === 'JSXNamespacedName' ? `${n.namespace.name}:${n.name.name}` : '?')
const isDom = (name) => /^[a-z]/.test(name)
const attr = (el, k) => el.openingElement.attributes.find((a) => a.type === 'JSXAttribute' && nameOf(a.name) === k)
const kids = (el) => (el.children ?? []).filter((c) => !(c.type === 'JSXText' && !c.value.trim()) && !(c.type === 'JSXExpressionContainer' && c.expression.type === 'JSXEmptyExpression'))
const worst = (list) => (list.includes('text') ? 'text' : list.includes('unknown') ? 'unknown' : 'icon')
const WORDS = /\p{L}{2,}/u /* two letters at least: a word; a glyph (⇋), a digit or a lone letter (R, a key chip) is not a name */

/* what a subtree shows: 'text' (words), 'icon' (only marks), 'unknown' (a value passed in) */
function shows(node, skip) {
  if (!node) return 'icon'
  switch (node.type) {
    case 'JSXText': return WORDS.test(node.value) ? 'text' : 'icon'
    case 'JSXFragment': return worst(kids(node).map((k) => shows(k)))
    case 'JSXExpressionContainer': case 'ParenthesizedExpression': return shows(node.expression)
    case 'Literal': return typeof node.value === 'string' && WORDS.test(node.value) ? 'text' : 'icon'
    case 'TemplateLiteral': return node.quasis.some((q) => WORDS.test(q.value.raw)) ? 'text' : node.expressions.length ? 'unknown' : 'icon'
    case 'ConditionalExpression': return worst([shows(node.consequent), shows(node.alternate)])
    case 'LogicalExpression': return shows(node.right)
    case 'JSXElement': break
    default: return 'unknown'
  }
  const name = nameOf(node.openingElement.name)
  const out = []
  if (!isDom(name)) {
    for (const k of NAME_PROPS) {
      if (NOT_DRAWN[name]?.includes(k)) continue
      const a = attr(node, k)
      if (a && a !== skip) out.push(a.value ? shows(a.value) : 'text')
    }
    if (SHOWS_VALUE.has(name)) out.push('text')
  }
  out.push(...kids(node).map((k) => shows(k)))
  return worst(out)
}

/* a local component whose body is a Tooltip around `{children}` (const Tip = ({ label, children }) => <Tooltip …>) */
const isChildrenTip = (el) => nameOf(el.openingElement.name) === 'Tooltip' && kids(el).length === 1 && kids(el)[0].type === 'JSXExpressionContainer' && kids(el)[0].expression.type === 'Identifier' && kids(el)[0].expression.name === 'children'
function wrappersIn(program) {
  const out = new Set()
  const look = (node, owner) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach((n) => look(n, owner))
    let own = owner
    if (node.type === 'VariableDeclarator' && node.id?.type === 'Identifier' && /^[A-Z]/.test(node.id.name)) own = node.id.name
    if (node.type === 'FunctionDeclaration' && node.id && /^[A-Z]/.test(node.id.name)) own = node.id.name
    if (node.type === 'JSXElement' && own && isChildrenTip(node)) out.add(own)
    for (const k in node) if (node[k] && typeof node[k] === 'object') look(node[k], own)
  }
  look(program, null)
  return out
}

/* a label that empties in one state (`x ? null : 'Name it first'`) on a disabled trigger: a reason */
const empties = (v) => !!v && ((v.type === 'ParenthesizedExpression' && empties(v.expression)) || (v.type === 'Literal' && (v.value === null || v.value === '')) || (v.type === 'Identifier' && v.name === 'undefined') || (v.type === 'ConditionalExpression' && (empties(v.consequent) || empties(v.alternate))))
const conditional = (a) => a?.value?.type === 'JSXExpressionContainer' && a.value.expression.type === 'ConditionalExpression' && empties(a.value.expression)
const disabledIn = (el) => el?.type === 'JSXElement' && (!!attr(el, 'disabled') || kids(el).some(disabledIn))

/* the source of every `{…}` drawn as a child anywhere under an element */
const drawn = (el, code, out = new Set()) => {
  for (const k of el.children ?? []) {
    if (k.type === 'JSXExpressionContainer' && k.expression.type !== 'JSXEmptyExpression') out.add(code.slice(k.expression.start, k.expression.end))
    if (k.type === 'JSXElement' || k.type === 'JSXFragment') drawn(k, code, out)
  }
  return out
}
const short = (code, n) => code.slice(n.start, Math.min(n.end, n.start + 100)).replace(/\s+/g, ' ')
const rows = []
for (const file of files(src)) {
  const code = readFileSync(file, 'utf8')
  if (!/<Tooltip\b|\btitle=|\bTip\b|\bHint\b|\bWhy\b|\bDim\b/.test(code)) continue
  const { program, errors } = parseSync(file, code, { lang: 'jsx' })
  const at = relative(src, file)
  if (errors.length) { rows.push({ at, line: 0, kind: 'parse', verdict: 'unknown', what: errors[0].message }); continue }
  const wrappers = wrappersIn(program)
  const lineOf = (pos) => code.slice(0, pos).split('\n').length
  const judge = (el, trigger, via, inRow) => {
    const label = attr(el, 'label')
    let verdict = trigger ? shows(trigger) : 'unknown'
    if (REASON_WRAPPERS.has(via) || (conditional(label) && disabledIn(trigger))) verdict = verdict === 'icon' ? 'icon' : 'reason'
    else if (inRow && verdict !== 'unknown') verdict = 'text'
    return verdict
  }
  const walk = (node, ctx) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach((n) => walk(n, ctx))
    if (node.type === 'JSXElement') {
      const name = nameOf(node.openingElement.name)
      const tipLike = name === 'Tooltip' || wrappers.has(name)
      if (tipLike && !(name === 'Tooltip' && isChildrenTip(node) && ctx.owner && wrappers.has(ctx.owner))) {
        const trigger = kids(node)[0]
        rows.push({ at, line: lineOf(node.start), kind: name === 'Tooltip' ? 'Tooltip' : `Tooltip via ${name}`, verdict: judge(node, trigger, name, ctx.row), what: trigger ? short(code, trigger) : '(no child)' })
        node.openingElement.attributes.forEach((a) => walk(a, ctx))
        kids(node).forEach((k) => walk(k, { ...ctx, tip: true }))
        return
      }
      const t = attr(node, 'title')
      if (t) {
        const heading = TITLE_IS_HEADING.has(name) || TITLE_NOT_A_TIP.has(name)
        const own = isDom(name) ? worst(kids(node).map((k) => shows(k))) : shows(node, t)
        /* cut short and showing something other than the title (a path shortened in its middle) */
        /* the title's own value drawn inside the element (`title={n}` over `<span>{n}</span>`): the same name twice */
        const value = t.value?.type === 'JSXExpressionContainer' ? code.slice(t.value.expression.start, t.value.expression.end) : null
        const same = !!value && drawn(node, code).has(value)
        const cut = isDom(name) && !same && /\btruncate\b/.test(code.slice(node.openingElement.start, node.openingElement.end))
        const verdict = heading ? 'icon' : ctx.tip || same ? 'text' : cut ? 'whole' : ctx.row && own !== 'unknown' ? 'text' : own
        rows.push({ at, line: lineOf(node.start), kind: heading ? 'heading' : TITLE_IS_TOOLTIP.has(name) ? 'title>Tooltip' : 'title', verdict, inTip: ctx.tip, what: `<${name}> ${short(code, t)}` })
      }
      if (NAMED_ROWS.has(name) && attr(node, 'label')) {
        node.openingElement.attributes.forEach((a) => walk(a, ctx))
        return kids(node).forEach((k) => walk(k, { ...ctx, row: true }))
      }
    }
    let next = ctx
    if (node.type === 'VariableDeclarator' && node.id?.type === 'Identifier') next = { ...ctx, owner: node.id.name }
    if (node.type === 'FunctionDeclaration' && node.id) next = { ...ctx, owner: node.id.name }
    for (const k in node) if (node[k] && typeof node[k] === 'object') walk(node[k], next)
  }
  walk(program, { tip: false, row: false, owner: null })
}

const list = process.argv.includes('--list')
const fails = rows.filter((r) => r.verdict === 'text')
for (const r of list ? rows : fails) console.log(`${r.verdict === 'text' ? 'FAIL' : r.verdict === 'unknown' ? 'unjudged' : r.verdict}  ${r.kind}  ${r.at}:${r.line}  ${r.inTip ? '(inside a Tooltip) ' : ''}${r.what}`)
const tips = rows.filter((r) => r.kind.startsWith('Tooltip')), titles = rows.filter((r) => r.kind.startsWith('title'))
const by = (set, v) => set.filter((r) => r.verdict === v).length
console.log(`Tooltip ${tips.length}: icon ${by(tips, 'icon')}, reason ${by(tips, 'reason')}, unjudged ${by(tips, 'unknown')}, on words ${by(tips, 'text')}`)
console.log(`title tips ${titles.length}: icon ${by(titles, 'icon')}, whole ${by(titles, 'whole')}, unjudged ${by(titles, 'unknown')}, on words or in a Tooltip ${by(titles, 'text')}; title as a heading ${rows.filter((r) => r.kind === 'heading').length}`)
process.exit(fails.length ? 1 : 0)
