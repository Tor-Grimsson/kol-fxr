/* node src/ownership.check.mjs: the line between the DS and fxr (plan 64 6.1). Every name src/ imports or re-exports
   from `@kolkrabbi/*` is checked against the base list below, the parts fxr takes from the DS and does not own. A name
   over the line is printed with its files and the check exits 1. */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

/* THE BASE LIST (plan 64, "What stays the DS's"). Hooks and helpers (a name starting lower case) are base too, and so is
   everything from the base packages. */
const BASE = [
  'Button', 'ButtonGroup', 'ButtonSplit', 'CloseButton',
  'Input', 'InputMode', /* an Input with its mode menu (plan 95 1.7, kol-component 0.407.0) */ 'Textarea', 'Dropdown', 'DropdownStepper', 'Slider', 'Stepper', 'QuantityInput', 'ToggleSwitch', 'ToggleCheckbox', 'Knob', 'XYPad',
  'Tooltip',
  'Menu', 'MenuItem', 'MenuDropdown*', 'ContextMenu',
  'PopoverPanel', 'PopoverLayer', 'ModalDialog', 'ModalShell', 'ModalProvider', 'Toast*',
  'TabsRow', 'Divider', 'DividerLabel', 'Avatar', 'KbdKeys',
  'LabeledControl', 'LabeledControlSection', 'FieldPair', 'SettingsRow', 'InspectorSection', 'AccordionPanel', 'Section', 'ViewToggle',
  'ColorInputRow', 'SwatchGrid', 'HueStrip', 'SBSquare', 'AlphaStrip', 'WheelTriangle', 'ColorSwatch', 'ColorPickerPopover', 'HARMONIES',
  'CodeBlock', 'Figure', 'MediaPlayer',
  'Kbd', 'SearchInput', 'DEFAULT_KINDS', /* a key cap, a field, a helper */
  /* the search window and the full-screen shell are standard, so the DS's (his, 2026-11-28: "this is pretty standard.
     we shouldnt have to have the window even"); fxr's copies of 5.1 are retired */
  'CommandOverlay', 'ShellSearchOverlay', 'FullscreenOverlay', 'MediaLibrary',
  /* plan 90 2.1 (his ruling 2026-12-03: every control is KOL's): plan 64's four copies went back, and the swaps' parts */
  'IconToggle', 'Link', 'MenuTrigger', 'AccountMenu', 'OriginPicker', 'ParamBindDot', 'SettingsDisclosure', 'StepList',
  /* gaps 21 and 24, struck by the ticket pass: the docs' copy, and plan 64's TreeRow copy back to KOL's */
  'CopyButton', 'TreeRow',
  /* plan 90 W4: the parts the 17 tickets shipped (kol-component 0.396.0 to 0.399.0) */
  'Breadcrumb', 'ButtonGrip', 'IconFrame', 'ToolRailSlot', 'MediaTile', 'MenuHead', 'OptionRow', 'SliderStops', 'Tag',
  /* plan 90 4.9: the second return (kol-component 0.402.0) */
  'SwatchStack', 'TabsDocument',
]
/* kol-controls is not a dependency (kol-hardware replaced it); it stays listed because a comment in
   monitor/modules/parametric/Fader.jsx quotes its old import, which this scan reads as one (plan 77) */
/* kol-markdown reads the docs for /docs (plan 85: fxr's own reader, taken from kol-atlas, on KOL's markdown reader) */
/* kol-identity holds the marks that left kol-icons (IdentityMarksMoveToKolIdentity, 2026-12-06) */
const BASE_PACKAGES = ['kol-icons', 'kol-identity', 'kol-theme', 'kol-framework', 'kol-hardware', 'kol-controls', 'kol-media-client', 'kol-search', 'kol-markdown']
/* the Dev tab's Cards page exists to show the DS's cards, so those two names are allowed under src/pages/ only */
const PAGES_ONLY = ['ContentCard', 'ContentRow']

const onList = (name) => /^[a-z]/.test(name) || BASE.some((b) => (b.endsWith('*') ? name.startsWith(b.slice(0, -1)) : name === b))

const src = fileURLToPath(new URL('.', import.meta.url))
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.(jsx?|mjs)$/.test(e.name) ? [join(dir, e.name)] : []))

/* the names of one `import … from` / `export … from` statement: default, named (the imported name, not its alias) */
const STATEMENT = /\b(import|export)\s+([^;'"]*?)\s+from\s+['"](@kolkrabbi\/[^'"]+)['"]/g
const namesOf = (clause, spec) => {
  const out = []
  const braces = /\{([^}]*)\}/.exec(clause)
  if (braces) for (const part of braces[1].split(',')) { const n = part.trim().split(/\s+as\s+/)[0].trim(); if (n) out.push(n === 'default' ? spec.split('/').pop() : n) }
  const head = clause.replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim()
  if (head && !head.startsWith('*')) out.push(spec.split('/').length > 2 ? spec.split('/').pop().replace(/\.\w+$/, '') : head)
  return out
}

const over = new Map()
for (const file of files(src)) {
  if (file.endsWith('ownership.check.mjs')) continue
  const text = readFileSync(file, 'utf8')
  for (const [, , clause, spec] of text.matchAll(STATEMENT)) {
    const pkg = spec.split('/')[1]
    if (BASE_PACKAGES.includes(pkg)) continue
    for (const name of namesOf(clause, spec)) {
      if (onList(name)) continue
      if (PAGES_ONLY.includes(name) && relative(src, file).startsWith('pages/')) continue
      const key = `${name} (${pkg})`
      if (!over.has(key)) over.set(key, new Set())
      over.get(key).add(relative(src, file))
    }
  }
}

if (!over.size) { console.log('ownership: ok, every @kolkrabbi import is on the base list'); process.exit(0) }
console.log(`ownership: ${over.size} name${over.size === 1 ? '' : 's'} over the line`)
for (const [key, where] of [...over].sort(([a], [b]) => a.localeCompare(b))) console.log(`  ${key}: ${[...where].sort().join(', ')}`)
process.exit(1)
