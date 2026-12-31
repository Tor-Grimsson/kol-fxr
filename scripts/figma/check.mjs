// The checker (plan 96 3.1, plan 98 1.4). Joins a Figma screen's readback to the code's bill, part by part, and prints the numbers.
// node scripts/figma/check.mjs <screen>   reads data/bill-<screen>.json and data/readback-<screen>.json, writes data/check-<screen>.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const screen = process.argv[2] ?? 'editor-frame'
const here = (f) => new URL(`data/${f}`, import.meta.url)
const bill = JSON.parse(readFileSync(here(`bill-${screen}.json`)))
const back = JSON.parse(readFileSync(here(`readback-${screen}.json`)))
const rows = Array.isArray(back) ? back : back.instances ?? back.rows

const ALIASES = JSON.parse(readFileSync(new URL('../../node_modules/@kolkrabbi/kol-icons/src/aliases.json', import.meta.url)))
const iconName = (n) => { const m = ALIASES[n] ?? n; const b = m?.replace(/-solid$/, ''); return m !== b && ALIASES[b] ? ALIASES[b] + '-solid' : m }
const ICON = /^Icon(Loader)?( \(fxr copy\))?$/
const COVERED = existsSync(here(`covered-${screen}.json`)) ? JSON.parse(readFileSync(here(`covered-${screen}.json`))) : [] // parts scrolled or cut out of view, or behind another opaque part: the app shows nothing of them
const GAPS = existsSync(here(`gaps-${screen}.json`)) ? JSON.parse(readFileSync(here(`gaps-${screen}.json`))) : [] // what the published library lacks on this screen (convert.mjs)
const LACKS = new Set(GAPS.filter((g) => /not in the library|no slot for its content/.test(g[1])).map((g) => g[0])), UNDRAWN = GAPS.flatMap((g) => g[3] ?? [])
const sat = (b) => UNDRAWN.some((u) => b[0] >= u[0] - 1 && b[1] >= u[1] - 1 && b[0] + b[2] <= u[0] + u[2] + 1 && b[1] + b[3] <= u[1] + u[3] + 1)
const NOT_DRAWN = new Set(['Tooltip', 'InTooltip', 'Canvas', 'CanvasFrame', 'CanvasGuides', 'CanvasRuler', 'PanZoomViewport', 'SelectionOverlay', 'PopoverLayer', 'Dialog', 'MenuDivider', 'CanvasZoomContext', 'ModalProvider', 'ButtonBase', 'MenuTrigger', 'FilesList', 'TableHead', 'ConstructionDimension', 'ConstructionFrameLine', 'RailResize', 'RailResizeSplit', 'Slot'])
/* ButtonBase is the bare press layer: the library draws it in the part around it. MenuTrigger is a Button here (the set is not published). FilesList's rows are a Table. */
const ALIAS = { MenuDropdownItem: 'MenuRow', KolboxShell: 'PanelShell' }
const setOf = (name) => { const n = name.replace(' (fxr copy)', ''); return ALIAS[n] ?? n }
const hidden = (p) => p.opacity === 0 || /(^|\s)(invisible|opacity-0)(\s|$)/.test(p.props?.className ?? '') || (p.parent != null && hidden(bill.parts[p.parent]))
const hoverOnly = bill.parts.filter((p) => p.box && hidden(p)).length
const gone = (p) => { for (let q = p; q; q = q.parent == null ? null : bill.parts[q.parent]) if (q.box && COVERED.some((c) => c.n === q.name.replace(' (fxr copy)', '') && c.b.every((v, i) => Math.abs(v - q.box[i]) < 1.5))) return true; return false }
const parts = bill.parts.filter((p) => !NOT_DRAWN.has(setOf(p.name)) && p.box && !hidden(p) && !gone(p) && !LACKS.has(setOf(p.name)))

/* an overlay's code box is the whole window: what is drawn is its sheet. An open Menu's box is its trigger's, its panel stands beside it. */
const under = (i, name) => bill.parts.find((q) => { for (let a = q.parent; a != null; a = bill.parts[a].parent) if (a === i) return q.name === name && q.box; return false })
bill.parts.forEach((p, i) => { const k = p.name === 'ModalDialog' ? under(i, 'ModalShell') : p.name === 'Menu' && under(i, 'PopoverPanel') ? under(i, 'MenuTrigger') : null; if (k) p.box = k.box })

// props the 2.2 pass ruled are not looks (layout or behaviour); never compared
const NOT_LOOK = new Set(['variant', 'hug', 'side', 'hidden', 'lit', 'pressed', 'className', 'children', 'tooltip', 'menuLabel', 'aria-label', 'label', 'title', 'subtitle', 'markOpen'])
const iou = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]), r = Math.min(a[0] + a[2], b[0] + b[2]), d = Math.min(a[1] + a[3], b[1] + b[3]); const i = Math.max(0, r - x) * Math.max(0, d - y); return i / (a[2] * a[3] + b[2] * b[3] - i || 1) }
const rgb = (s) => { const n = (s?.match(/[\d.]+/g) ?? []).map(Number); if (s?.startsWith('oklab(') || (s?.startsWith('oklch(') && n[1] < 0.01)) { const lin = n[0] ** 3, v = 255 * (lin <= 0.0031308 ? 12.92 * lin : 1.055 * lin ** (1 / 2.4) - 0.055); return [v, v, v, n[3] ?? 1] } /* neutral oklab (a, b near 0), as the code's inks */ if (s?.startsWith('oklch(')) { const [L, C, H] = n, h = H * Math.PI / 180, A = C * Math.cos(h), B = C * Math.sin(h); const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, q = (L - 0.0894841775 * A - 1.291485548 * B) ** 3; const g = (v) => 255 * Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); return [g(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q), g(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q), g(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * q), n[3] ?? 1] } return s?.startsWith('color(') ? [...n.slice(0, 3).map((v) => v * 255), n[3] ?? 1] : [...n.slice(0, 3), n[3] ?? 1] }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

/* the code turns a chevron-right a quarter on an open row; the library draws chevron-down */
const opened = (p) => { for (let a = p.parent, i = 0; a != null && i < 6; a = bill.parts[a].parent, i++) if (/^(TreeRow|LayerRow)/.test(bill.parts[a].name) && bill.parts[a].props.expanded) return true; return false }
/* fxr's own parts (fxr src, not KOL): local masters in fxr--kol, unpublished by design */
const FXR_OWN = new Set()
const used = new Set(), out = { wrongSet: [], retired: [], props: [], icons: [], colours: [], handOpacity: [], boxes: [], missing: [], gap: [] }
const matched = new Set(), same = (a, b) => String(a).replace(/\s+/g, ' ').trim() === String(b).replace(/\s+/g, ' ').trim()
/* first every part takes the nearest instance of its own set; then what is left over is judged, in the bill's order */
const own = new Map()
for (const p of parts) { const want = ICON.test(p.name) ? null : setOf(p.name); let best = null, score = 0.3; rows.forEach((r, i) => { if (used.has(i) || r.visible === false || (want ? r.set !== want : !r.icon)) return; const o = iou(p.box, r.box); if (o > score) { score = o; best = i } }); if (best != null) { used.add(best); own.set(p, best); matched.add(bill.parts.indexOf(p)) } }
out.whole = []
for (const p of parts) {
  const want = ICON.test(p.name) ? null : setOf(p.name)
  let best = own.get(p) ?? null, score = 0
  if (best == null && !sat(p.box)) { /* drawn whole: see below */ let a = p.parent, hit = false; for (; a != null && iou(p.box, bill.parts[a].box ?? [0, 0, 0, 0]) > 0.95; a = bill.parts[a].parent) if (matched.has(a)) { hit = true; break } if (hit) { out.whole.push(`${p.name} in ${bill.parts[a].name} at ${p.box.slice(0, 2)}`); continue } }
  if (best == null) rows.forEach((r, i) => { if (used.has(i) || r.visible === false) return; const o = iou(p.box, r.box); if (o < 0.3) return; const s = o + (want ? (r.set === want) * 0.5 : r.icon ? 0.5 : 0); if (s > score) { score = s; best = i } })
  if (best == null) {
    // drawn whole: the code nests this part inside its parent at the parent's own box (MenuTrigger's Button, ColorInputRow's FieldPair); the library draws them as one, same pixels
    const par = p.parent != null ? bill.parts[p.parent] : null
    if (par && matched.has(p.parent) && iou(p.box, par.box) > 0.95) continue
    if (sat(p.box)) { out.gap.push(`${p.name} ${p.box}`); continue }
    out.missing.push(`${p.name} ${p.box}`); continue }
  used.add(best); const r = rows[best]
  if (ICON.test(p.name)) {
    if (iconName(r.icon) !== iconName(p.props.name) && !(p.props.name === 'chevron-right' && r.icon === 'chevron-down' && opened(p)) && !(p.props.name === 'chevron-down' && r.icon === 'chevron-up' && bill.parts[p.parent]?.props['aria-expanded'] === 'true') /* the code turns the open menu's chevron half round */) out.icons.push(`${p.props.name} at ${p.box.slice(0, 2)}: Figma ${r.icon}`)
  } else {
    if (r.set !== want) out.wrongSet.push(`${want} at ${p.box.slice(0, 2)}: Figma ${r.set}`)
    const iconAlone = !p.props.children && !p.props.label && r.props?.iconOnly === 'true' // a Button with only an icon is Figma's iconOnly, whichever side the code names
    for (const [k, v] of Object.entries(p.props)) { if (k === 'iconRight' && /^chevron/.test(v) && r.props?.chevron === 'true') continue; if (k === 'value' && v === '' && p.props.placeholder) continue; if (iconAlone && /^icon(Left|Right)$/.test(k)) continue; if (k === 'head' && r.props?.open === 'false') continue; /* a closed Menu draws no head */ const fv = (typeof v === 'string' && /^icon/.test(k)) || v === '<node>' || (typeof v === 'string' && v && /^(true|false)$/.test(String(r.props?.[k]))) ? 'true' : String(v); /* a text the code passes to a Figma show/hide boolean (kbd) reads as shown */ if (r.props?.[k] === 'slot' || same(v, r.props?.[k])) continue; if (v === '<node>' && !/^(true|false)$/.test(String(r.props?.[k] ?? 'x'))) continue; /* a node the code passes to a Figma text property: its words are not in the props */ if (!NOT_LOOK.has(k) && k in (r.props ?? {}) && String(r.props[k]) !== fv) out.props.push(`${want}.${k}=${v}: Figma ${r.props[k]}`) }
  }
  if ((!r.published && !FXR_OWN.has(r.set)) || r.onTrash) out.retired.push(`${r.set} at ${p.box.slice(0, 2)}`)
  if (r.opacityOwn && r.opacity < 1 && !(r.set === 'IconToggle' && r.opacity === 0)) out.handOpacity.push(`${r.set} opacity ${r.opacity}`)
  const past = p.box[1] < 0 && r.box[1] >= 0 /* a section scrolled past its rail's top: Figma draws what is in view, its foot counts */; const off = past ? [0, 2].map((i) => Math.abs(p.box[i] - r.box[i])).concat(Math.abs(p.box[1] + p.box[3] - r.box[1] - r.box[3])) : p.box.map((v, i) => (i === 3 && p.inView && Math.abs(p.inView - r.box[3]) < 2 ? 0 : Math.abs(v - r.box[i]))) /* cut at the foot by its scroller, in the app and in the drawing */; const chev = ICON.test(p.name) && /^chevron/.test(p.props.name), far = chev ? Math.max(Math.abs(p.box[0] + p.box[2] / 2 - r.box[0] - r.box[2] / 2), Math.abs(p.box[1] + p.box[3] / 2 - r.box[1] - r.box[3] / 2)) : Math.max(...off) /* a chevron is drawn at its ink, 8 of 12: its centre counts */; if (far > 2) (sat(p.box) ? out.gap : out.boxes).push(`${p.name} code ${p.box} Figma ${r.box.map((v) => Math.round(v * 10) / 10)}`)
  if (ICON.test(p.name) && r.fills?.[0]?.hex) { const c = rgb(p.color), f = hex(r.fills[0].hex), a = (r.fills[0].alpha ?? 1); const d = Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - f[i]) / 255), Math.abs(p.opacity * c[3] - a * (r.opacity ?? 1))); if (d > 0.02) out.colours.push(`${p.props.name} at ${p.box.slice(0, 2)}: code ${p.color} x${p.opacity}, Figma ${r.fills[0].hex} x${a}`) }
}
out.parts = parts.length
out.sets = {}; for (const p of parts) { const k = ICON.test(p.name) ? 'Icon' : setOf(p.name); const e = (out.sets[k] ??= { n: 0, fxrCopy: false }); e.n++; if (p.name.endsWith('(fxr copy)')) e.fxrCopy = true }
writeFileSync(here(`check-${screen}.json`), JSON.stringify(out, null, 1))
console.log(`${screen}: ${parts.length} parts (${hoverOnly} hover-only left out). wrong set ${out.wrongSet.length}, retired or unpublished ${out.retired.length}, props ${out.props.length}, icons ${out.icons.length}, colours ${out.colours.length}, hand opacity ${out.handOpacity.length}, boxes over 2px ${out.boxes.length}, not found ${out.missing.length}, library gaps ${out.gap.length}`)
