// The checker (plan 96 3.1, plan 98 1.4). Joins a Figma screen's readback to the code's bill, part by part, and prints the numbers.
// node scripts/figma/check.mjs <screen>   reads data/bill-<screen>.json and data/readback-<screen>.json, writes data/check-<screen>.json
import { readFileSync, writeFileSync } from 'node:fs'
const screen = process.argv[2] ?? 'editor-frame'
const here = (f) => new URL(`data/${f}`, import.meta.url)
const bill = JSON.parse(readFileSync(here(`bill-${screen}.json`)))
const back = JSON.parse(readFileSync(here(`readback-${screen}.json`)))
const rows = Array.isArray(back) ? back : back.instances ?? back.rows

const ALIASES = JSON.parse(readFileSync(new URL('../../node_modules/@kolkrabbi/kol-icons/src/aliases.json', import.meta.url)))
const iconName = (n) => ALIASES[n] ?? n
const NOT_DRAWN = new Set(['Tooltip', 'InTooltip', 'Canvas', 'CanvasFrame', 'CanvasGuides', 'CanvasRuler', 'PanZoomViewport', 'SelectionOverlay', 'PopoverLayer', 'Dialog', 'MenuDivider'])
const ALIAS = { MenuDropdownItem: 'MenuRow', KolboxShell: 'PanelShell' }
const setOf = (name) => { const n = name.replace(' (fxr copy)', ''); return ALIAS[n] ?? n }
const hidden = (p) => p.opacity === 0 || /(^|\s)invisible(\s|$)/.test(p.props?.className ?? '') || (p.parent != null && hidden(bill.parts[p.parent]))
const hoverOnly = bill.parts.filter((p) => p.box && hidden(p)).length
const parts = bill.parts.filter((p) => !NOT_DRAWN.has(setOf(p.name)) && p.box && !hidden(p))

// props the 2.2 pass ruled are not looks (layout or behaviour); never compared
const NOT_LOOK = new Set(['variant', 'hug', 'side', 'hidden', 'lit', 'pressed', 'className', 'children', 'tooltip', 'menuLabel', 'aria-label', 'label', 'title', 'subtitle', 'markOpen'])
const iou = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]), r = Math.min(a[0] + a[2], b[0] + b[2]), d = Math.min(a[1] + a[3], b[1] + b[3]); const i = Math.max(0, r - x) * Math.max(0, d - y); return i / (a[2] * a[3] + b[2] * b[3] - i || 1) }
const rgb = (s) => { const n = (s?.match(/[\d.]+/g) ?? []).map(Number); if (s?.startsWith('oklab(')) { const lin = n[0] ** 3, v = 255 * (lin <= 0.0031308 ? 12.92 * lin : 1.055 * lin ** (1 / 2.4) - 0.055); return [v, v, v, n[3] ?? 1] } /* neutral oklab (a, b near 0), as the code's inks */ return s?.startsWith('color(') ? [...n.slice(0, 3).map((v) => v * 255), n[3] ?? 1] : [...n.slice(0, 3), n[3] ?? 1] }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

/* fxr's own parts (fxr src, not KOL): local masters in fxr--kol, unpublished by design */
const FXR_OWN = new Set(['Table', 'TableHead', 'TableRow', 'SectionSplit', 'SectionText'])
const used = new Set(), out = { wrongSet: [], retired: [], props: [], icons: [], colours: [], handOpacity: [], boxes: [], missing: [] }
const matched = new Set()
for (const p of parts) {
  const want = /^Icon( \(fxr copy\))?$/.test(p.name) ? null : setOf(p.name)
  let best = null, score = 0
  rows.forEach((r, i) => { if (used.has(i) || r.visible === false) return; const o = iou(p.box, r.box); if (o < 0.3) return; const s = o + (want ? (r.set === want) * 0.5 : r.icon ? 0.5 : 0); if (s > score) { score = s; best = i } })
  if (best == null) {
    // drawn whole: the code nests this part inside its parent at the parent's own box (MenuTrigger's Button, ColorInputRow's FieldPair); the library draws them as one, same pixels
    const par = p.parent != null ? bill.parts[p.parent] : null
    if (par && matched.has(p.parent) && iou(p.box, par.box) > 0.95) continue
    out.missing.push(`${p.name} ${p.box}`); continue }
  matched.add(bill.parts.indexOf(p))
  used.add(best); const r = rows[best]
  if (/^Icon( \(fxr copy\))?$/.test(p.name)) {
    if (iconName(r.icon) !== iconName(p.props.name)) out.icons.push(`${p.props.name} at ${p.box.slice(0, 2)}: Figma ${r.icon}`)
  } else {
    if (r.set !== want) out.wrongSet.push(`${want} at ${p.box.slice(0, 2)}: Figma ${r.set}`)
    const iconAlone = !p.props.children && !p.props.label && r.props?.iconOnly === 'true' // a Button with only an icon is Figma's iconOnly, whichever side the code names
    for (const [k, v] of Object.entries(p.props)) { if (iconAlone && /^icon(Left|Right)$/.test(k)) continue; if (k === 'head' && r.props?.open === 'false') continue; /* a closed Menu draws no head */ const fv = (typeof v === 'string' && /^icon/.test(k)) || v === '<node>' || (typeof v === 'string' && v && /^(true|false)$/.test(String(r.props?.[k]))) ? 'true' : String(v); /* a text the code passes to a Figma show/hide boolean (kbd) reads as shown */ if (v === '<node>' && !/^(true|false)$/.test(String(r.props?.[k] ?? 'x'))) continue; /* a node the code passes to a Figma text property: its words are not in the props */ if (!NOT_LOOK.has(k) && k in (r.props ?? {}) && String(r.props[k]) !== fv) out.props.push(`${want}.${k}=${v}: Figma ${r.props[k]}`) }
  }
  if ((!r.published && !FXR_OWN.has(r.set)) || r.onTrash) out.retired.push(`${r.set} at ${p.box.slice(0, 2)}`)
  if (r.opacityOwn && r.opacity < 1 && !(r.set === 'IconToggle' && r.opacity === 0)) out.handOpacity.push(`${r.set} opacity ${r.opacity}`)
  const off = p.box.map((v, i) => Math.abs(v - r.box[i])); if (Math.max(...off) > 2) out.boxes.push(`${p.name} code ${p.box} Figma ${r.box.map((v) => Math.round(v * 10) / 10)}`)
  if (/^Icon( \(fxr copy\))?$/.test(p.name) && r.fills?.[0]?.hex) { const c = rgb(p.color), f = hex(r.fills[0].hex), a = (r.fills[0].alpha ?? 1); const d = Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - f[i]) / 255), Math.abs(p.opacity * c[3] - a * (r.opacity ?? 1))); if (d > 0.02) out.colours.push(`${p.props.name} at ${p.box.slice(0, 2)}: code ${p.color} x${p.opacity}, Figma ${r.fills[0].hex} x${a}`) }
}
out.parts = parts.length
out.sets = {}; for (const p of parts) { const k = /^Icon( \(fxr copy\))?$/.test(p.name) ? 'Icon' : setOf(p.name); const e = (out.sets[k] ??= { n: 0, fxrCopy: false }); e.n++; if (p.name.endsWith('(fxr copy)')) e.fxrCopy = true }
writeFileSync(here(`check-${screen}.json`), JSON.stringify(out, null, 1))
console.log(`${screen}: ${parts.length} parts (${hoverOnly} hover-only left out). wrong set ${out.wrongSet.length}, retired or unpublished ${out.retired.length}, props ${out.props.length}, icons ${out.icons.length}, colours ${out.colours.length}, hand opacity ${out.handOpacity.length}, boxes over 2px ${out.boxes.length}, not found ${out.missing.length}`)
