/* Plan 90 § 1.1 and § 2.1: every hand-made control in src/, with the KOL part it should be.
   A hit is a plain <button>, <select>, <input>, <textarea>, an element given a control role, or a KOL control
   restyled past its variant (a `!` override that changes its look: its height, padding, gap, type, ink, line or
   corners). A `!` that only places the control is not a hit: the 16 box Button's doc names for an icon-only button
   (`size-4!`), the sidebar's 16 column (`w-4!`) and kolbox's own 24 (`size-6!`).
   Each hit is then read against scripts/controls.allow.json (`{ file, match, reason, gap? }`: `match` a piece of the
   hit's opening tag; `gap` the number of the gap in plan 90 that waits on a KOL ticket) and lands in one part:
     swap     KOL ships the part and nothing allows the hand-made one: must be 0
     gap      waits on a KOL ticket (the entry carries its gap number)
     allowed  his rulings: layout that is fxr's, a native element, a false hit
     frozen   the phone code (src/editor/mobile/), frozen until plan 81
   Usage: node scripts/controls.audit.mjs [out.md]   writes markdown to the path given (default stdout)
   `audit()` is exported for src/controls.check.mjs. */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(ROOT, 'src')
export const ALLOW_FILE = join(ROOT, 'scripts/controls.allow.json')

/* What the hit should be, from the tag and its attributes. `null`: KOL ships nothing that fits. */
function kolFor(tag, a) {
  const type = /type=["'{]?["'`]?(\w+)/.exec(a)?.[1]
  const role = /role=["'](\w+)/.exec(a)?.[1]
  if (tag === 'input') {
    if (type === 'file') return 'native file picker (hidden; KOL has none)'
    if (type === 'range') return 'Slider'
    if (type === 'checkbox') return /switch/.test(a) ? 'ToggleSwitch' : 'ToggleCheckbox'
    if (type === 'radio') return 'SegmentedToggle'
    if (type === 'color') return 'ColorField'
    if (type === 'number') return 'ValueField'
    if (type === 'search') return 'SearchInput'
    return 'Input'
  }
  if (tag === 'select') return 'Dropdown'
  if (tag === 'textarea') return 'Textarea'
  if (role) return ({ button: 'Button', switch: 'ToggleSwitch', slider: 'Slider', tab: 'TabsRow', tablist: 'TabsRow', menu: 'Menu', menuitem: 'Menu', menuitemcheckbox: 'Menu', listbox: 'Dropdown', option: 'Dropdown', checkbox: 'ToggleCheckbox', radio: 'SegmentedToggle', radiogroup: 'SegmentedToggle' })[role] ?? null
  if (tag === 'button') return /aria-pressed/.test(a) ? 'Toggle' : 'Button'
  return null
}

/* the opening tag from `at` up to its first `>` outside braces (an arrow's `=>` in a handler is inside them) */
export const openingTag = (text, at) => {
  let i = at, depth = 0
  for (; i < text.length; i++) { const c = text[i]; if (c === '{') depth++; else if (c === '}') depth--; else if (c === '>' && depth === 0) break }
  return text.slice(at, i)
}
const FORCED = /^(-?(size|h|w|min-h|min-w|p|px|py|pl|pr|pt|pb|rounded|gap|text|bg|border)-|rounded!?$|border!?$)/
const PLACES = new Set(['size-4!', 'w-4!', 'size-6!'])
const KOL_CONTROLS = 'Button|Dropdown|Input|Toggle|ToggleGroup|ToggleSwitch|Slider|SegmentedToggle|ButtonGroup|ButtonSplit|Textarea'

export function audit() {
  const files = []
  const walk = (d) => readdirSync(d).forEach((n) => { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : /\.(jsx|js)$/.test(n) && !/\.check\.mjs$/.test(n) && files.push(p) })
  walk(SRC)
  const allow = JSON.parse(readFileSync(ALLOW_FILE, 'utf8'))
  const hits = []
  for (const f of files) {
    const rel = relative(ROOT, f)
    const text = readFileSync(f, 'utf8')
    const lines = text.split('\n')
    const lineOf = (i) => text.slice(0, i).split('\n').length
    const src = (i) => lines[lineOf(i) - 1].trim().slice(0, 140)
    for (const m of text.matchAll(/<(button|select|input|textarea|div|span|li|a|ul)\b/g)) {
      const attrs = openingTag(text, m.index)
      const tag = m[1]
      const role = /role=["'](\w+)/.exec(attrs)?.[1]
      const plain = ['button', 'select', 'input', 'textarea'].includes(tag)
      if (!plain && !(role && kolFor(tag, attrs) !== null)) continue
      if (tag === 'a' && !role) continue
      hits.push({ file: rel, line: lineOf(m.index), what: role ? `<${tag} role="${role}">` : `<${tag}${tag === 'input' ? ` ${/type=["'](\w+)/.exec(attrs)?.[1] ?? 'text'}` : ''}>`, kol: kolFor(tag, attrs), src: src(m.index), tag: attrs })
    }
    for (const m of text.matchAll(new RegExp(`<(${KOL_CONTROLS})\\b`, 'g'))) {
      const attrs = openingTag(text, m.index)
      const cls = /className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\})/.exec(attrs)
      if (!cls) continue
      const over = (cls[1] ?? cls[2] ?? cls[3]).split(/\s+/).filter((c) => /!$/.test(c) && FORCED.test(c) && !PLACES.has(c))
      /* the source line the className sits on, so an entry's `match` can name it */
      if (over.length) hits.push({ file: rel, line: lineOf(m.index), what: `<${m[1]}> restyled: ${over.join(' ')}`, kol: m[1], src: src(m.index + cls.index), tag: attrs })
    }
  }
  for (const h of hits) {
    if (h.file.startsWith('src/editor/mobile/')) { h.part = 'frozen'; continue }
    const a = allow.find((e) => e.file === h.file && (!e.match || h.tag.includes(e.match) || h.what.includes(e.match)))
    if (a) { h.part = a.gap != null ? 'gap' : 'allowed'; h.reason = a.gap != null ? `gap ${a.gap}: ${a.reason}` : a.reason }
    else h.part = 'swap'
  }
  return { files: files.length, hits }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, hits } = audit()
  const parts = ['swap', 'gap', 'allowed', 'frozen']
  const by = Object.fromEntries(parts.map((p) => [p, hits.filter((h) => h.part === p)]))
  const table = (rows, why) => ['| File | Line | What | ' + (why ? 'Why' : 'KOL part') + ' |', '|---|---|---|---|', ...rows.map((h) => `| \`${h.file}\` | ${h.line} | ${h.what.replace(/\|/g, '\\|')} | ${(why ? h.reason : h.kol ?? 'none shipped')?.replace(/\|/g, '\\|')} |`)].join('\n')
  const out = [
    '# Hand-made controls in src/',
    '',
    `Swept ${files} files. ${hits.length} hits: swap ${by.swap.length}, gap ${by.gap.length}, allowed ${by.allowed.length}, frozen phone code ${by.frozen.length}.`,
    '',
    '## Swap: KOL ships it (must be 0)', '', table(by.swap), '',
    '## Gap: waits on a KOL ticket', '', table(by.gap, true), '',
    '## Allowed: his rulings', '', table(by.allowed, true), '',
    '## Phone code (frozen until plan 81)', '', table(by.frozen), '',
  ].join('\n')
  const dest = process.argv[2]
  if (dest) { writeFileSync(dest, out); console.log(`swap ${by.swap.length}, gap ${by.gap.length}, allowed ${by.allowed.length}, frozen ${by.frozen.length} → ${dest}`) } else process.stdout.write(out)
}
