// plan 119 3.3: one screen's tree (tree.page.js) to the drawing plan the Figma builder follows.
// node scripts/figma/convert.mjs <trees folder> <lib.json> <screen>   writes <folder>/<screen>/plan.json
// Node kinds: I an instance of a library set (n name, v variants, p properties, m size mode, sl slots, in nested instances), F a frame, T a text, P a picture.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const [, , dir, libFile, screen] = process.argv
const lib = JSON.parse(readFileSync(libFile)); const { tree, covered = [] } = JSON.parse(readFileSync(join(dir, screen, 'tree.json')))
const ALIASES = JSON.parse(readFileSync(new URL('../../node_modules/@kolkrabbi/kol-icons/src/aliases.json', import.meta.url)))
const gaps = []; const gap = (n, why, b, un) => gaps.push([n, why, b, un])

/* colours: the library variable a paint resolves to, in kolbox dark */
const PRIM = { white: 'ffffff', 'blue/300': '0c8ce9', 'blue/100': '0c8ce9' }
const value = (v, d = 0) => (v?.startsWith('>') ? PRIM[v.slice(1)] ?? (d < 4 ? value(lib.vars[v.slice(1)]?.[1], d + 1) : undefined) : v)
const by = {}; for (const [k, [, v]] of Object.entries(lib.vars)) { if (/^(ctl|shadow|chess|hardware|focus|page)/.test(k)) continue; const x = value(v); if (x) (by[x] ??= []).push(k) }
const first = (a, res) => { for (const r of res) { const h = a.find((k) => r.test(k)); if (h) return h } return a[0] }
const INK = [/^oq\//, /^surface\/on-/, /^fg\//, /^accent/], FILL = [/^surface\/(primary|secondary)$/, /^ui\//, /^accent/, /^palette/, /^surface/, /^fg/, /^oq/]
const near = (h) => { const n = (x) => [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); const a = n(h); let best, d = 7; for (const x of Object.keys(by)) { if (x.includes('/')) continue; const e = Math.max(...n(x).map((v, i) => Math.abs(v - a[i]))); if (e < d) { d = e; best = x } } return best }
const paint = (k, how, o = 1) => { const r = paint0(k, how, o); return r && String(r[0])[0] !== '#' ? [...r, k.split('/')[0], Math.round((k.includes('/') ? +k.split('/')[1] / 100 : 1) * o * 100) / 100] : r }
const paint0 = (k, how, o = 1) => { if (!k) return; if (k.endsWith('/0')) return null; const [h, a] = k.split('/'); const full = by[k] ?? (a ? undefined : by[near(h)]); const al = Math.round((a ? +a / 100 : 1) * o * 100) / 100
  if (full && o === 1) return [first(full, how), 1]; if (o < 1 && !a && by[h]) return [first(by[h], how), o]
  if (h === 'ffffff' && al < 1) { const f = by[`ffffff/${Math.round(al * 100)}`]; if (f) return [f[0], 1] } const base = by[h] ?? by[near(h)]; return base ? [first(base, how), al] : ['#' + h, al] }

/* text: the library style by size, weight and line height; a style in the file but not published is left out */
const UNPUBLISHED = new Set(['cffecd201aee6f002e6f05ee1eb9c0f37823f147', '4cb4863a82391e0c42100cbefb607022d93ddc21'])
const STYLES = Object.entries(lib.text).filter(([k]) => /^(ui|mono)/.test(k) && !UNPUBLISHED.has(lib.text[k][0])).map(([k, [, d]]) => { const m = /Inter (.+) ([\d.]+)\/([\d.]+)/.exec(d); return m && { k, w: { Regular: 400, Medium: 500, 'Semi Bold': 600 }[m[1]], f: +m[2], l: +m[3] } }).filter(Boolean)
const PREF = ['ui/row', 'ui/section', 'ui/body', 'ui/title']
const style = (t) => STYLES.map((s) => ({ s, d: Math.abs(s.f - t.f) * 10 + Math.abs(s.w - Math.round((t.w - 1) / 100) * 100) / 50 + Math.abs(s.l - t.l) + (PREF.includes(s.k) ? 0 : 0.1) })).sort((a, b) => a.d - b.d)[0].s.k
const stf = (t) => { const k = style(t); return [k, STYLES.find((s) => s.k === k).f, STYLES.find((s) => s.k === k).w] }
const T = (t) => ({ k: 'T', s: t.s, b: t.b, st: style(t), tc: paint(t.k, INK, t.o), al: t.al, cut: t.cut, ts: stf(t) })

const icon = (name) => { let n = ALIASES[name] ?? name; let solid = false; if (!lib.icons[n] && /-solid$/.test(n)) { n = n.replace(/-solid$/, ''); n = ALIASES[n] ?? n; solid = true } if (!lib.icons[n]) gap('Icon', `${name} is not in the library`); return solid ? n + ':solid' : n }
const mode = (h) => (h <= 24 ? 'xs' : h <= 28 ? 'sm' : h <= 32 ? 'md' : 'lg')
const all = (n, name, out = []) => { for (const c of n.c ?? []) { if (c.n === name) out.push(c); all(c, name, out) } return out }
const texts = (n, out = []) => { for (const t of n.t ?? []) out.push(t); for (const c of n.c ?? []) texts(c, out) ; return out }
const kid = (n, name) => all(n, name)[0]
const icons = (n) => all(n, 'IconLoader')
const words = (n) => texts(n).map((t) => t.s).join(' ')
const cy = (b) => b[1] + b[3] / 2, cx = (b) => b[0] + b[2] / 2
const inside = (a, b, e = 1) => a[0] >= b[0] - e && a[1] >= b[1] - e && a[0] + a[2] <= b[0] + b[2] + e && a[1] + a[3] <= b[1] + b[3] + e
const hits = (a, b) => a[0] < b[0] + b[2] - 0.6 && b[0] < a[0] + a[2] - 0.6 && a[1] < b[1] + b[3] - 0.6 && b[1] < a[1] + a[3] - 0.6
const union = (bs) => { const x = Math.min(...bs.map((b) => b[0])), y = Math.min(...bs.map((b) => b[1])); return [x, y, Math.max(...bs.map((b) => b[0] + b[2])) - x, Math.max(...bs.map((b) => b[1] + b[3])) - y] }

/* icon properties of a set: the show boolean, the glyph swap, and what the code drew (size, ink) */
const tight = (i) => (/^chevron/.test(i.p.name) ? [i.b[0] + i.b[2] / 6, i.b[1] + i.b[3] / 6, i.b[2] * 2 / 3, i.b[3] * 2 / 3] : i.b)
const glyphs = (n) => icons(n).map((i) => ({ i: icon(i.p.name), b: tight(i), c: paint(i.k, INK, i.o) }))
const I = (n, src, o = {}) => ({ k: 'I', n, b: src.b, ...o, ic: o.ic ?? glyphs(src), r: src.r !== undefined && (o.g || src.bw) ? src.r : undefined })

/* one node of the tree to its drawn nodes */
const button = (n, extra = {}) => { if (n.p.radius) gap('Button', `has no radius ${n.p.radius}: its note names a corner mode the library no longer has`, n.b)
  const p = n.p, only = p.iconOnly && !words(n); const is = icons(n), t = texts(n); const L = is.filter((i) => !t.length || cx(i.b) < cx(t[0].b)), R = is.filter((i) => t.length && cx(i.b) >= cx(t[0].b))
  if (kid(n, 'Avatar') || kid(n, 'IconFrame')) gap('Button', `takes no node before its label (the code puts ${kid(n, 'Avatar') ? 'an Avatar' : 'an IconFrame'} there)`, n.b, [kid(n, 'Avatar') ?? kid(n, 'IconFrame'), ...is.filter((x) => /^chevron/.test(x.p.name))].map((x) => x.b))
  const chev = R[0] && /^chevron/.test(R[0].p.name)
  if (only && /^chevron/.test(p.iconOnly)) gap('Button', 'draws an icon-only chevron at 16, not at the chevron size 12', n.b)
  const lead = L.length && !kid(n, 'Avatar') && !kid(n, 'IconFrame')
  if (!only && lead && L[0].b[2] === 16 && n.b[3] <= 24) gap('Button', 'keeps a box 12 wide for its iconLeft at xs, the code draws the icon at 16', n.b, [L[0].b])
  return I('Button', n, { fit: chev && !lead ? [t[0].b[0], cx(R[0].b)] : !chev && t[0] && (kid(n, 'Avatar') || kid(n, 'IconFrame')) ? [t[0].b[0]] : undefined, m: mode(n.b[3]), v: { variant: only && !p.variant ? 'ghost' : p.variant ?? 'primary' }, p: only ? { iconOnly: true, showLabel: false, 'iconOnly glyph': icon(p.iconOnly) } : { iconOnly: false, showLabel: t.length > 0, label: words(n) || undefined, iconLeft: !!lead, ...(lead ? { 'iconLeft glyph': icon(L[0].p.name) } : {}), ...(chev ? { chevron: true, 'chevron glyph': icon(R[0].p.name) } : R[0] ? { iconRight: true, 'iconRight glyph': icon(R[0].p.name) } : {}) }, g: n.g.endsWith('/0') ? null : paint(n.g, FILL), ic: glyphs(n).filter((_, i) => !(kid(n, 'IconFrame') || kid(n, 'Avatar')) || R.includes(is[i])), tc: t[0] && paint(t[0].k, INK, t[0].o), ts: t[0] && stf(t[0]), ...extra })
}
const input = (n) => {
  const p = n.p, t = n.t ?? [], is = icons(n); if (is.length && mode(n.b[3]) === 'md' && is[0].b[2] === 16) gap('Input', 'draws its iconLeft at 20 on md, the code draws 16', n.b, [is[0].b])
  const val = t.filter((x) => x.s !== p.prefix && x.s !== p.suffix && x.s !== p.unit), sw = kid(n, 'Swatch')
  if (p.variant === 'bare') gap('Input', 'has no variant bare', n.b)
  return I('Input', n, { vx: val[0] && !p.prefix && val[0].al !== 'R' && (p.variant !== 'bare' || val[0].al === 'C') ? [val[0].b[0], sw?.b[0], val[0].al === 'C'] : undefined, right: val[0]?.al === 'R' || undefined, flat: p.variant === 'bare' ? [0, 0] : undefined, v: { size: mode(n.b[3]) }, m: mode(n.b[3]), p: { value: val.map((x) => x.s).join(' '), unit: !!p.unit, ...(p.unit ? { 'unit text': p.unit } : {}), prefix: !!p.prefix, 'prefix text': p.prefix, suffix: !!p.suffix, 'suffix text': p.suffix, iconLeft: !!is.length && !sw && !p.stepper, ...(is.length && !sw && !p.stepper ? { 'iconLeft glyph': icon(is[0].p.name) } : {}), stepper: !!p.stepper, onClear: false, shortcut: false, 'show slotRight': false, 'show slotLeft': !!sw }, sl: sw ? { slotLeft: [swatch(sw)] } : undefined, g: n.g.endsWith('/0') ? null : paint(n.g, FILL), tc: val[0] && paint(val[0].k, INK, val[0].o) })
}
const swatch = (n) => I('Swatch', n, { g: n.g.endsWith('/0') ? null : [`#${n.g.split('/')[0]}`, 1], p: { showTransparent: n.g.endsWith('/0') && n.p.color === 'transparent' } })
const tabs = (n) => {
  const bs = all(n, 'ButtonBase'), variant = n.p.variant ?? 'underline'; if (n.c.some((x) => x.n === 'Button')) gap('TabsRow', 'its tabs are plain layers, the code puts Buttons', n.b, n.c.filter((x) => x.n === 'Button').map((x) => x.b)); if (variant === 'chip') gap('TabsRow', 'variant chip does not draw', n.b)
  return I('TabsRow', n, { v: { variant: { box: 'track', chip: 'track' }[variant] ?? variant }, m: mode(n.b[3]), ic: [], g: variant === 'chip' || n.g.endsWith('/0') ? null : paint(n.g, FILL),
    tabs: bs.map((b) => ({ s: words(b), i: !words(b) && icons(b)[0] ? H.IconLoader(icons(b)[0])[0] : undefined, b: b.b, g: b.g.endsWith('/0') ? null : paint(b.g, FILL), c: b.t?.[0] ? paint(b.t[0].k, INK, b.t[0].o) : undefined, u: b.c?.some((x) => x.n === 'box' && x.s?.[2] === 2) || undefined })) })
}
const toggles = (n) => { const bs = all(n, 'ButtonBase').filter((b) => icons(b).length || words(b)); return I('ToggleGroup', n, { v: { joined: !n.g.endsWith('/0') }, g: n.g.endsWith('/0') ? undefined : paint(n.g, FILL), m: mode(n.b[3]), ic: [], sl: { options: bs.map((b) => button({ ...b, p: { ...b.p, iconOnly: words(b) ? undefined : icons(b)[0]?.p.name } }, {})) } }) }
const treeRow = (n, wrap) => {
  const tg = all(n, 'Toggle'), inTg = tg.flatMap(icons); if (!wrap && tg.some((x) => x.b[0] < (texts(n)[0]?.b[0] ?? 0))) gap('TreeRow', 'takes no node before its label (the code puts a Toggle there)', n.b, tg.flatMap((x) => [x.b, ...icons(x).map((i) => i.b)]))
  const t = texts(n)[0], is = icons(n).filter((i) => i.b[0] < (t?.b[0] ?? 1e4) && !inTg.includes(i)), chev = is.find((i) => /^chevron/.test(i.p.name)), g = is.find((i) => i !== chev)
  if (!g && wrap && kid(n, 'picture')) gap('LayerRow', 'takes no node as its glyph (the code draws the shape itself)', n.b)
  return { tx: t?.b[0], chx: chev && [cx(chev.b), paint(chev.k, INK, chev.o)], v: { tree: n.p.tree ?? !n.p.list, expanded: !!(chev && n.p.expanded) }, p: { toggle: !!chev, label: words({ t: [t].filter(Boolean) }) || undefined, count: false }, gi: [g ? icon(g.p.name) : null], g: ((f) => f ? paint(f, FILL) : null)([n.g, kid(n, 'ButtonBase')?.g].find((f) => f && !f.endsWith('/0'))) }
}
const bare = (n) => [I('ButtonBase', n, { m: 'xs', p: { label: words(n) || undefined, icon: icons(n).length > 0, ...(icons(n)[0] ? { 'icon glyph': icon(icons(n)[0].p.name) } : {}) }, tc: texts(n)[0] && paint(texts(n)[0].k, INK, texts(n)[0].o) })]
const bareLabel = (t) => [I('ButtonBase', { b: t.b, c: [] }, { m: 'xs', p: { label: t.s, icon: false }, tc: paint(t.k, INK, t.o), ts: stf(t) })]
const iconGroup = (n) => { const bs = n.c.filter((x) => x.n === 'Button'); if (bs.some((b) => b.b[2] < 20)) gap('ButtonGroup', 'its icon Buttons keep 24 wide (the code draws 16)', n.b, bs.flatMap((b) => [b.b, ...icons(b).map((i) => i.b)])); if (bs.length > 3) gap('ButtonGroup', `icons holds three Buttons and has no slot (the code puts ${bs.length})`, n.b, bs.slice(3).flatMap((b) => [b.b, ...icons(b).map((i) => i.b)])); return I('ButtonGroup', n, { v: { icons: true }, m: mode(n.b[3]), p: { showTitle: false }, ic: [], count: ['Button', bs.length], in: bs.slice(0, 3).map((b, i) => { const y = button(b); return ['Button', i, { p: y.p, b: b.b, g: y.g, ic: y.ic }] }) }) }
const H = {
  Button: (n) => [button(n)],
  Input: (n) => [input(n)],
  Swatch: (n) => [swatch(n)],
  TabsRow: (n) => [tabs(n)],
  ToggleGroup: (n) => [toggles(n)],
  Toggle: (n) => { if (n.p.icon === 'star' && !n.p.pressed) return [] /* shown on hover only */; const i = icons(n)[0], only = !words(n); if (n.p.pressed) gap('Toggle', 'has no pressed state', n.b); if (n.b[3] < 24) gap('Toggle', `has no size under 24 (the code draws ${n.b[3]})`, n.b, [n.b, ...icons(n).map((x) => x.b)]); return [I('Toggle', n, { m: mode(n.b[3]), v: { iconOnly: only }, p: { label: words(n) || undefined, icon: !!i, ...(i ? { 'icon glyph': icon(i.p.name) } : {}) }, g: n.g.endsWith('/0') ? null : paint(n.g, FILL) })] },
  IconLoader: (n) => { const x = icon(n.p.name).split(':'); return [I('IconLoader', { ...n, b: tight(n) }, { a: n.a, ic: glyphs({ c: [n] }), v: { solid: !!x[1] }, p: { [x[1] ? 'glyph solid' : 'glyph']: icon(n.p.name) } })] },
  IconFrame: (n) => [I('IconFrame', n, { v: { size: n.p.size ?? 'sm' }, g: paint(n.g, FILL), inIcon: 1 })],
  Avatar: (n) => { const v = String(n.p.size ?? 'sm'); if (icons(n).length) gap('Avatar', 'takes no icon as its initial', n.b, icons(n).map((x) => x.b)); return [I('Avatar', n, { v: { size: v }, p: { ring: !!n.p.ring, initial: words(n) || ' ' }, g: paint(n.g, FILL) })] },
  AlignmentGrid: (n) => { const m = kid(n, 'Menu'); return [I('AlignmentGrid', n, { v: { strips: n.p.layout === 'strips' }, m: mode(24), ic: glyphs({ c: all(n, 'ButtonGroup') }), pad: { trailing: 4 }, hug: ['trailing'], sl: { trailing: m ? conv([m]) : [] } })] },
  AccountMenu: (n) => { gap('AccountMenu', 'its Avatar takes no icon as its initial', n.b, all(n, 'Avatar').flatMap(icons).map((x) => x.b)); return [I('AccountMenu', n, { v: { compact: !!n.p.compact, showName: !!n.p.showName }, p: { name: n.p.name ?? (words(n) || 'Account') }, m: mode(n.b[3]), in: [['Avatar', 0, { v: { size: String(kid(n, 'Avatar')?.p.size ?? 'xs') }, p: { initial: words(kid(n, 'Avatar') ?? {}) || ' ' } }]] })] },
  MenuTrigger: (n) => conv(n.c),
  Menu: (n) => { const pan = kid(n, 'PopoverPanel'), tr = kid(n, 'MenuTrigger') ?? n.c.find((x) => x !== pan && kid(x, 'Button')); if (!tr) return conv(n.c); const b = tr.n === 'Button' ? tr : kid(tr, 'Button'); return [I('Menu', { ...tr }, { p: { open: false }, ic: [], sl: { trigger: [button(b)] } }), ...(pan ? [{ ...H.PopoverPanel(pan)[0], z: 9 }] : [])] },
  PopoverPanel: (n) => [I('PopoverPanel', n, { g: n.g.endsWith('/0') ? undefined : paint(n.g, FILL), v: { popover: true }, ic: [], sl: { children: flat(n) }, z: 9 })],
  MenuList: (n) => [I('MenuList', n, { ic: [], sl: { rows: [...conv(n.c.filter((x) => x.n !== 'box')), ...n.c.filter((x) => x.n === 'box' && x.b[3] <= 1).map((x) => ({ k: 'F', nm: 'line', b: x.b, g: paint(x.g, [/^ui\/line/, ...FILL]), c: [] }))] } })],
  MenuRow: (n) => { const ts = texts(n), i = icons(n).find((x) => x.b[0] < ts[0].b[0]); const k = all(n, 'ButtonBase').length; return [I('MenuRow', n, { m: 'xs', p: { label: ts[0].s, iconLeft: !!i, ...(i ? { 'iconLeft glyph': icon(i.p.name) } : {}), tag: false, check: false, flyout: false, kbd: !!n.p.kbd }, kbd: n.p.kbd, ic: i ? glyphs({ c: [i] }) : [] })] },
  Divider: (n) => [I('Divider', n, { v: { vertical: n.b[3] > n.b[2] } })],
  MenuDropdown: (n) => { const t = texts(n)[0], c = icons(n).at(-1); return [I('MenuDropdown', n, { m: mode(n.b[3]), in: [['Button', 0, { fit: t && c && /^chevron/.test(c.p.name) ? [t.b[0], cx(c.b)] : undefined, b: n.b, p: { label: t?.s, showLabel: true, iconLeft: icons(n).length > 1, chevron: !!c, ...(c ? { 'chevron glyph': icon(c.p.name) } : {}) }, g: all({ c: [n] }, 'Menu').concat(n).some((x) => !x.g.endsWith('/0')) || n.c.some((x) => x.n === 'box') || all(n, 'box').some((x) => x.g) ? paint(all(n, 'box').find((x) => x.g && x.b[2] > 20)?.g ?? '000000/0', FILL) : null, l: ((x) => x && paint(x.l, [/^ui\/line/, ...FILL]))(all(n, 'box').find((x) => x.l && !x.g && x.b[2] > 20)), tc: t && paint(t.k, INK, t.o) }]] })] },
  ButtonBase: (n) => { const t = texts(n), c = (n.c ?? []).map((x) => (x.n === 'box' && x.own === 'ButtonBase' ? { ...x, own: undefined } : x)); if (t.length === 1 && (t[0].b[2] < n.b[2] - 6 || c.some((x) => x.n === 'box'))) return nest([...conv(c), ...bareLabel(t[0])]); if (t.length > 1 || (!t.length && c.some((x) => x.n !== 'IconLoader'))) return flat({ ...n, c }); return bare(n) },
  NavRow: (n) => { const i = icons(n)[0], t = texts(n)[0]; return [I('NavRow', n, { v: { size: n.p.size ?? 'sm' }, m: mode(n.b[3]), p: { icon: !!i, ...(i ? { 'icon glyph': icon(i.p.name) } : {}), label: t?.s, showCount: false, trailing: false }, g: n.g.endsWith('/0') ? null : paint(n.g, FILL), tc: t && paint(t.k, INK, t.o) })] },
  Breadcrumb: (n) => { const cr = all(n, 'ButtonBase').map(words), pg = (n.t ?? []).filter((x) => x.s !== '/').map((x) => x.s).at(-1); return [I('Breadcrumb', n, { v: { size: n.p.size ?? 'sm', chevron: icons(n).length > 0 }, p: { page: pg, max: false, 'crumb 1': cr[0], 'crumb 2': cr[1], 'crumb 3': cr[2], showCrumb2: cr.length > 1 }, hide: [cr.length < 1 && 'crumb 1', cr.length < 2 && 'crumb 2', cr.length < 3 && 'crumb 3'].filter(Boolean), ic: [] })] },
  ToolSplit: (n) => { const bs = all(n, 'ButtonBase'); const big = icons(n).filter((i) => i.b[2] > (n.b[3] <= 24 ? 16.5 : 20.5)); if (big.length) gap('ToolSplit', `its icon keeps its size (the code draws ${big[0].b[2]})`, n.b, big.map((x) => x.b)); if (n.p.pressed) gap('ToolSplit', 'has no pressed state', n.b); return [I('ToolSplit', n, { v: { xs: n.b[3] <= 24 }, m: mode(n.b[3]), p: { menu: bs.length > 1 }, in: bs.map((b, i) => ['ButtonBase', i, { p: { icon: true, 'icon glyph': icon(icons(b)[0].p.name), label: undefined }, noText: 1, g: b.g.endsWith('/0') && !b.c.some((x) => x.n === 'box') ? undefined : paint(b.c.find((x) => x.n === 'box')?.g ?? b.g, FILL) }]) })] },
  ButtonSplit: (n) => { const b = n.c.filter((x) => /^(Button|Input)$/.test(x.n)); const own = b[0]?.n === 'Input'; const f = (x) => { const y = x.n === 'Input' ? input(x) : button(x); return { v: y.v, p: y.p, m: y.m, b: x.b, g: y.g, tc: y.tc } }; return [I('ButtonSplit', n, { v: { onRename: own }, m: mode(n.b[3]), in: own ? [['Input', 0, f(b[0])], ['Button', 0, f(b[1])]] : b.map((x, i) => ['Button', i, f(x)]) })] },
  ButtonGroup: (n) => n.p.variant === 'icons' ? [iconGroup(n)] : [I('ButtonGroup', n, { v: { icons: false }, m: mode(n.b[3]), p: { showTitle: false }, ic: [], sl: { children: conv(n.c) } })],
  Checkbox: (n) => [I('Checkbox', n, { v: { checked: !!n.p.checked } })],
  Switch: (n) => [I('Switch', n, { v: { checked: !!n.p.checked }, ic: [] })],
  FieldPair: (n) => { const k = flat(n); const [a, b, c] = [k.filter((x) => cx(x.b) < n.b[0] + n.b[2] * 0.42), k.filter((x) => cx(x.b) >= n.b[0] + n.b[2] * 0.42 && x.b[2] > 16.5), k.filter((x) => cx(x.b) >= n.b[0] + n.b[2] * 0.42 && x.b[2] <= 16.5)]; return [I('FieldPair', n, { v: { span: !!n.p.span }, p: { showTrailing: c.length > 0 }, ic: [], sl: { first: a, second: b, trailing: c } })] },
  InputGroup: (n) => [I('InputGroup', n, { ic: [], sl: { inputs: flat(n) } })],
  ColorInputRow: (n) => { const g = kid(n, 'InputGroup'), act = all(n, 'RailAct').flatMap((x) => conv(x.c)); return [I('ColorInputRow', n, { v: { variant: 'joined' }, p: { showActions: act.length > 0, tokenName: false }, ic: [], in: [['InputGroup', 0, { b: g.b, sl: { inputs: flat(g) } }]], pad: { actions: 4 }, sl: act.length ? { actions: act } : undefined })] },
  LabeledControl: (n) => { const l = (n.t ?? []).filter((t) => t.own === 'LabeledControl' || t === n.t[0] && n.c.length), dots = n.c.filter((x) => x.n === 'ParamBindDot'), rest = flat({ ...n, c: n.c.filter((x) => !dots.includes(x)), t: (n.t ?? []).filter((t) => !l.includes(t)) }); const hor = l.length ? cy(l[0].b) > n.b[1] && Math.abs(cy(l[0].b) - cy(n.b)) < 6 : n.b[3] <= 32; return [I('LabeledControl', n, { v: { horizontal: hor }, p: { showDescription: false, error: false }, ic: [], sl: { label: [...conv(dots), ...l.map(T)], control: rest } })] },
  LabeledControlSection: (n) => {
    { const h = n.c.find((x) => x.n === 'box' && x.own === 'LabeledControlSection' && !x.l); if (h && h.b[1] > n.b[1] + 41) n = { ...n, cutTop: 1, b: [n.b[0], h.b[1], n.b[2], n.b[1] + n.b[3] - h.b[1]] } }
    const own = (n.t ?? []).filter((t) => t.own === 'LabeledControlSection'), lab = own[0]; const k = flat({ ...n, t: (n.t ?? []).filter((t) => !own.includes(t)), c: n.c.filter((c) => !(c.n === 'box' && c.own === 'LabeledControlSection')) }).filter((x) => !(x.n === 'IconLoader' && x.b[0] < n.b[0] + 12)); const headB = n.b[1] + 41
    const end = lab ? k.filter((x) => cy(x.b) < headB && x.b[0] > cx(lab.b)) : [], items = k.filter((x) => !end.includes(x)); const chev = items.filter((x) => x.n === 'IconLoader' && lab && cy(x.b) < headB); const body = items.filter((x) => !chev.includes(x))
    return [I('LabeledControlSection', n, { v: { rail: n.b[2] < 300 }, ...(n.b[2] < 300 && (n.cutTop || n.b[1] < 0) ? { ns: 1 } : {}), ...(n.b[2] >= 300 ? ((x) => x && { l: paint(x.l, [/^ui\/line/, ...FILL]), s: x.s })(n.c.find((x) => x.n === 'box' && x.own === 'LabeledControlSection' && x.l)) : {}), p: { open: body.length > 0, collapsible: !!n.p.collapsible, endButton: false }, ic: [], hide: [...(lab ? [] : ['head']), ],  blank: n.p.collapsible ? ['chevron-down'] : undefined, sl: { ...(lab ? { label: [T(lab)] } : {}), end, items: body } })] },
  ControlGroup: (n) => { const s = kid(n, 'ControlSlider'), v = kid(n, 'Input'); return [I('ControlGroup', n, { hide: n.t?.length ? [] : ['label'], p: { input: !!v, range: false, 'input below': false }, ic: [], sl: { label: (n.t ?? []).map(T), content: s ? conv([s]) : [] }, in: v ? [['Input', 1, (({ v: a, p, b, vx, right }) => ({ v: a, p, b, vx, right }))(input(v))]] : [] })] },
  ControlSlider: (n) => { gap('ControlSlider', 'the knob does not follow the value', n.b); return [I('ControlSlider', n, { v: { variant: 'simple' }, hide: ['label', 'value'], p: { value: n.p.value } })] },
  OptionRow: (n) => { const t = texts(n), is = icons(n), L = is.filter((i) => i.b[0] < t[0].b[0]), R = is.filter((i) => i.b[0] > t[0].b[0]); if (n.p.selected) gap('OptionRow', 'has no selected state', n.b); return [I('OptionRow', n, { v: { size: n.p.size ?? (n.b[3] <= 24 ? 'xs' : 'sm') }, m: mode(n.b[3]), tc: paint(t[0].k, INK, t[0].o), ts: stf(t[0]), p: { label: t[0].s, icon: !!L.length, hint: t.length > 1, hintText: t[1]?.s, description: false, showTrailing: R.length > 0 }, sl: { ...(L.length ? { leading: conv(L) } : {}), ...(R.length ? { trailing: conv(R) } : {}) }, ic: [], g: n.g.endsWith('/0') ? null : paint(n.g, FILL) })] },
  TreeRow: (n) => { const r = treeRow(n); const tg = all(n, 'Toggle').flatMap(icons).map((i) => String(i.b)); return [I('TreeRow', n, { ...r, ic: glyphs(n).filter((g) => !/^chevron/.test(g.i) && !tg.some((b) => Math.abs(b.split(',')[0] - g.b[0]) < 3)) })] },
  LayerRow: (n) => { if (n.c.length === 1 && n.c[0].n === 'LayerRow') return conv(n.c); const tr = kid(n, 'TreeRow'), tg = all(n, 'Toggle'); const r = treeRow(tr, 1); if (n.p.selected) gap('LayerRow', 'its selected and tinted looks are not published', n.b); return [I('LayerRow', n, { p: { name: words({ t: texts(tr) }), eye: tg.some((t) => /eye/.test(t.p.icon) && icons(t).length), lock: tg.some((t) => /lock/.test(t.p.icon) && icons(t).length) }, in: [['TreeRow', 0, { ...r, g: undefined }], ...tg.filter((t) => icons(t).length).map((t, i) => ['Toggle', i, { p: { icon: true, 'icon glyph': icon(icons(t)[0]?.p.name ?? t.p.icon) } }])], g: [n, tr, ...all(tr, 'ButtonBase')].map((x) => x.g).filter((g) => !g.endsWith('/0')).map((g) => paint(g, FILL))[0] ?? null, ic: glyphs(tr).filter((g) => !/^chevron/.test(g.i)).concat(tg.flatMap(glyphs)) })] },
  RailHeader: (n) => { const own = (n.t ?? []), k = conv(n.c), bs = k.filter((x) => x.b[0] > n.b[0] + n.b[2] * 0.6), lead = k.filter((x) => !bs.includes(x)); const [a, b] = lead.length ? [null, own[0]] : own; if (lead.length) gap('RailHeader', 'its title is a text: the code puts a node there', n.b); return [I('RailHeader', n, { v: { docked: true, sm: n.p.size === 'sm' }, p: { title: a?.s, showSubtitle: !!b && !lead.length, subtitle: b?.s, showActions: bs.length > 0, showLeading: lead.length > 0 }, open: 1, hide: a ? [] : ['title'], ic: [], sl: { ...(bs.length ? { actions: bs } : {}), ...(lead.length ? { leading: [...lead, ...(b ? [T(b)] : [])] } : {}) } })] },
  Rail: (n) => {
    const k0 = flat({ ...n, c: n.c.filter((c) => !(c.n === 'box' && c.own === 'Rail')) }); const away = k0.filter((x) => x.z === 9 || x.b[0] + x.b[2] <= n.b[0] + 1), k = k0.filter((x) => !away.includes(x)); const z = [...(n.z ?? [])].sort((a, b) => a[1] - b[1]); const h = n.p.header && z.length > 1 ? z[0] : null, f = n.p.footer && z.length > 1 ? z.at(-1) : null
    const inn = (x, q) => q && cy(x.b) >= q[1] && cy(x.b) < q[1] + q[3]; const head = k.filter((x) => inn(x, h)), foot = k.filter((x) => !head.includes(x) && inn(x, f)), body = k.filter((x) => !head.includes(x) && !foot.includes(x))
    return [I('Rail', n, { v: { docked: true, collapsed: false }, p: { showFooter: foot.length > 0 }, ic: [], zone: { header: h ?? [n.b[0], n.b[1], n.b[2], 0], footer: f }, sl: { header: head, children: body, ...(foot.length ? { footer: foot } : {}) } }), ...away] },
  CanvasEditor: (n) => [I('CanvasEditor', n, { p: { rulers: !!n.p.rulers, guides: !!n.p.guides }, ic: [], pic: n.i, in: [...(n.p.rulers ? [['CanvasRuler', 0, { hide: ['top', 'left', 'corner'], g: null }]] : []), ...(n.p.guides ? [['CanvasGuides', 0, { hide: ['guides'] }]] : [])], hide: ['CanvasFrame', 'zoom', ...(n.p.rulers ? [] : ['CanvasRuler']), ...(n.p.guides ? [] : ['CanvasGuides'])] })],
  Table: (n) => [table(n)], FilesList: (n) => [table(n)],
  PopoverLayer: (n) => [I('PopoverLayer', n, { ic: [], sl: { content: conv(n.c) }, z: 9 })],
  ModalDialog: (n) => { const l = kid(n, 'PopoverLayer') ?? n, sh = kid(n, 'ModalShell'); const d = I('ModalDialog', { ...sh, o: 1 }, { v: { settings: false }, ic: [], in: [['ModalShell', 0, { ...shell(sh), b: sh.b }]] }); if (sh.c.some((x) => x.own === 'ModalDialog')) gap('ModalDialog', 'has no side rail, aside or footer line', sh.b); return l ? [{ ...I('PopoverLayer', l, { ic: [], sl: { content: [d] }, g: l.g.endsWith('/0') ? null : paint(l.g, FILL) }), z: 9 }] : [d] },
  ModalShell: (n) => [I('ModalShell', n, { ...shell(n) })],
  ModalHeader: (n) => { const t = texts({ t: n.t }).filter((x) => x.s !== '×'), k = conv(n.c); return [I('ModalHeader', n, { v: { settings: n.p.variant === 'settings', window: n.p.variant === 'window' }, p: { title: t[0]?.s, kind: t[1]?.s, avatar: false, icon: false, close: true, nav: false, actions: k.length > 0 }, hide: t[1] ? [] : ['kind'], ic: [], hug: ['actions slot'], sl: { 'actions slot': k } })] },
  SettingsSections: (n) => { const Y = Math.max(0, ...n.c.map((x) => Math.max(0, ...x.c.filter((q) => q.n === 'box' && q.own === x.n && q.s).map((q) => q.b[1] + q.b[3])))); const cl = Y && Y < n.b[1] + n.b[3] - 2; return [I('SettingsSections', cl ? { ...n, b: [n.b[0], n.b[1], n.b[2], Y - n.b[1]] } : n, { cl: cl || undefined, ic: [], sl: { sections: conv(n.c) } })] },
  ContentCard: (n) => { const t = n.t ?? [], pl = n.b[1] + n.b[3] - 60; const cov = conv(n.c.filter((c) => !(c.n === 'box' && c.own === 'ContentCard' && c.b[2] > 60) && cy(c.b) < pl).map((c) => (c.own === 'ContentCard' ? { ...c, own: undefined } : c))); gap('ContentCard', 'its name and meta properties are not bound in variant file, and its cover keeps a square ratio', n.b); if (kid(n, 'IconFrame')) gap('ContentCard', 'has no place for an IconFrame before its name', n.b, [kid(n, 'IconFrame').b]); return [I('ContentCard', n, { l: ((x) => x && paint(x.l, [/^ui\/line/, ...FILL]))(n.c.find((x) => x.n === 'box' && x.l && x.b[3] === n.b[3])), v: { variant: 'file', hero: false }, card: [t[0] && [style(t[0]), t[0].s], ...t.slice(1).map((x) => [style(x), x.s])], p: { name: t[0]?.s, meta: t.slice(1).map((x) => x.s).join('   ') || undefined, showActions: false }, ic: [], sl: { cover: cov } })] },
  SectionText: (n) => { const t = n.t ?? []; if (n.p.pageHeader && t.length > 1) gap('SectionText', 'pageHeader shows no lede (the code draws one beside the title)', n.b); return [I('SectionText', n, { v: { variant: 'default', inline: !n.p.pageHeader, pageHeader: !!n.p.pageHeader }, p: { headline: t[0]?.s, lede: t.length > 1, body: t[1]?.s, eyebrow: false, showActions: n.c.some((x) => x.n !== 'IconLoader') }, ic: n.p.pageHeader ? glyphs({ c: n.c.filter((x) => x.n === 'IconLoader') }) : [], sl: { actions: conv(n.c.filter((x) => !(n.p.pageHeader && x.n === 'IconLoader'))) } })] },
  ResizableHandle: (n) => [I('ResizableHandle', n, { g: n.g.endsWith('/0') ? null : paint(n.g, FILL), v: { vertical: n.b[2] > n.b[3] }, p: { withHandle: false } })],
  FolderCount: (n) => { const t = n.t ?? []; return [I('FolderCount', n, { p: { count: t[0]?.s, showScope: t.length > 1, scope: t[1]?.s } })] },
  Textarea: (n) => [I('Textarea', n, { tp: n.t?.[0]?.pd, ns: n.bw ? undefined : 1, tc: n.t?.[0] && paint(n.t[0].k, INK, n.t[0].o), ts: n.t?.[0] && stf(n.t[0]), p: { value: n.p.value || words(n) }, g: n.g.endsWith('/0') ? null : paint(n.g, FILL) })],
  ParamBindDot: (n) => [I('ParamBindDot', n, { v: { bound: !!n.p.bound }, ic: [] })],
  OriginPicker: (n) => [I('OriginPicker', n, { v: { size: n.p.size ?? { 16: '2xs', 24: 'xs' }[Math.round(n.b[3])] ?? 'md' }, ic: [], lit: ((d) => { const s = d.sort((a, b) => a.b[1] - b.b[1] || a.b[0] - b.b[0]), i = s.findIndex((x) => s.filter((y) => y.g === x.g).length === 1); return i < 0 || i === 4 ? undefined : i })(n.c.filter((x) => x.b[2] < n.b[2] / 3)) })],
  StepList: (n) => [I('StepList', n, { v: { rail: true }, p: { add: false }, ic: [], sl: { items: conv(n.c) } })],
  SwatchGrid: (n) => [I('SwatchGrid', n, { ic: [], sl: { children: conv(n.c) } })],
  MediaTile: (n) => [I('MediaTile', n, { v: { pick: true }, p: { menu: false }, ic: [], hide: ['name'], sl: { preview: flat({ ...n, c: n.c.map((x) => (x.own === 'MediaTile' ? { ...x, own: undefined } : x)) }) } })],
  StatusBar: (n) => [I('StatusBar', n, { v: { page: n.b[3] > 34 }, p: { left: n.p.left ?? (n.t ?? []).map((t) => t.s).join('   ') }, ic: [], sl: { children: conv(n.c) } })],
  CanvasRuler: (n) => { return [I('CanvasRuler', n, { pic: n.i, hide: ['top', 'left', 'corner'], ic: [] })] },
  Bezier: (n) => { const tg = kid(n, 'ToggleGroup'), b = n.c.find((x) => x.n === 'Button'); return [I('Bezier', n, { p: { picked: false }, ic: [], hide: b ? [] : ['Button'], in: b ? [['Button', 99, (({ p, g, ic }) => ({ p, g, ic }))(button(b))]] : [], sl: { drawing: conv(n.c.filter((x) => x.n === 'picture').map((x) => ({ ...x, own: undefined }))) } })] },
  TabsDocument: (n) => { const bs = all(n, 'ButtonBase').filter((b) => b.b[2] > 30 || !words(b)).filter((b) => b.b[3] > 30), xs = n.c.filter((x) => x.n === 'Button' && x.p.iconOnly === 'x'); return [I('TabsDocument', n, { v: { shrink: !!n.p.shrink }, p: { onNew: true, onCloseSplit: false, 'show trailing': false }, ic: [], tabs: bs.map((b, i) => ({ s: words(b), b: words(b) ? [b.b[0] - 12, b.b[1], (bs[i + 1] ? bs[i + 1].b[0] : (xs.at(-1)?.b[0] ?? b.b[0] + b.b[2]) + 44) - b.b[0], b.b[3]] : b.b, pin: !words(b), p: words(b) ? { label: words(b), ...(icons(b)[0] ? { icon: icon(icons(b)[0].p.name) } : {}), dirty: false, close: xs.some((x) => x.b[0] > b.b[0] && x.b[0] < (bs[i + 1]?.b[0] ?? 1e4)) } : icons(b)[0] ? { icon: icon(icons(b)[0].p.name) } : {}, g: n.c.some((x) => x.n === 'box' && x.g === '353535' && Math.min(Math.abs(x.b[0] - b.b[0]), Math.abs(x.b[0] - b.b[0] + 12)) < 3) ? paint('353535', FILL) : null, c: b.t?.[0] ? paint(b.t[0].k, INK, b.t[0].o) : undefined, k: icons(b)[0] && paint(icons(b)[0].k, INK, icons(b)[0].o) })) })] },
  ColumnBrowser: (n) => { const rs = n.c.filter((x) => x.n === 'OptionRow'), hs = n.c.filter((x) => x.n === 'ResizableHandle' && x.b[3] > x.b[2]).map((h) => h.b[0] + h.b[2]); const ed = [n.b[0], ...hs]; const cols = ed.slice(0, -1).map((x, i) => ({ x, X: ed[i + 1], r: rs.filter((q) => cx(q.b) > x && cx(q.b) < ed[i + 1]) })).filter((q) => q.r.length); const last = cols.at(-1).X
    return [I('ColumnBrowser', n, { ic: [], p: { marquee: false }, zone: { columns: [n.b[0], n.b[1], last - n.b[0], n.b[3]] }, sl: { columns: [...cols.map((q) => I('ColumnBrowser/column', { b: [q.x, n.b[1] + 1, q.X - q.x, n.b[3] - 2] }, { ic: [], sl: { rows: conv(q.r) } })), ...conv(n.c.filter((x) => x.n === 'ResizableHandle'))], preview: [...n.c.filter((x) => x.n === 'box' && x.s?.[3] && !x.s[1] && x.b[0] > last).map((x) => ({ k: 'F', nm: 'line', b: [x.b[0], x.b[1], 1, x.b[3]], g: paint(x.l, [/^ui\/line/, ...FILL]), c: [] })), ...flat({ ...n, c: n.c.filter((x) => !/^(OptionRow|ResizableHandle|box)$/.test(x.n)) })] } })] },
  ConstructionDimension: (n) => [I('ConstructionDimension', n, { v: { upright: n.b[3] > n.b[2] }, p: { n: words(n) } })],
}
const shell = (n) => {
  const own = (n.t ?? []), k = flat({ ...n, c: n.c.filter((c) => !(c.n === 'box' && c.own === 'ModalShell')) }); const top = n.b[1] + 40, hd = k.filter((x) => cy(x.b) < top), ft = n.p.footer ? k.filter((x) => x.b[1] > n.b[1] + n.b[3] - 56 && x.b[3] < 40) : []
  return { p: { showHeader: hd.length > 0, showFooter: ft.length > 0 }, sl: { header: hd, body: k.filter((x) => !hd.includes(x) && !ft.includes(x)), footer: ft } } }
/* the files of Home: a TableRow for each row of words, its cells at the code's columns */
const table = (n) => {
  const f = kid(n, 'FilesList') ?? n; gap('FilesList', 'takes no rows: its three sample rows are fixed, so the rows are a Table', n.b)
  const its = [...(f.t ?? []).map(T), ...conv(f.c)]; const rows = []; for (const x of its.sort((a, b) => cy(a.b) - cy(b.b))) { const r = rows.at(-1); if (r && Math.abs(cy(r[0].b) - cy(x.b)) < 9) r.push(x); else rows.push([x]) }
  const mid = rows.map((r) => cy(r[0].b)); const pitch = Math.max(...mid.slice(1).map((v, i) => v - mid[i])) || 48
  const row = (r) => { const y = cy(r[0].b) - (r === rows[0] ? 20 : pitch / 2), h = r === rows[0] ? 40 : pitch; return I('TableRow', { b: [f.b[0], y, f.b[2], h] }, { ns: 1, v: { compact: false, list: true }, ic: [], sl: { cells: r.sort((a, b) => a.b[0] - b.b[0]).map((x) => (x.k === 'T' ? { ...I('TableCell', { b: [x.b[0] - 16, y + h / 2 - 20, Math.ceil(x.b[2]) + 34, 40] }, { ns: 1, v: { compact: false }, p: { label: x.s, showLabel: true, showChildren: false, sortable: false }, ic: [], tc: x.tc, ts: x.ts }) } : x)) } }) }
  return I('Table', n, { v: { compact: false, list: true, simple: false }, p: { showFooter: false, showCaption: false }, ic: [], head: rows[0] && row(rows[0]), sl: { rows: rows.slice(1).map(row) } })
}
const GAPS = new Set(['GlyphCell', 'RailAct', 'RailSwitcher', 'LeftRail', 'ChassisEditor', 'SwitcherTools', 'HomeRail', 'RailLayout', 'RailSizeRow', 'RailPosition', 'RailAppearance', 'WindowExport', 'DeckSections', 'WindowNew', 'WindowFrame', 'TypeScreenChrome', 'EditBar', 'ConstructionFrameLine', 'TypeInfoLetter', 'TypeInfoSelection', 'SelectionOverlay', ])
/* compositions of parts that are all in the library: the screen is drawn from those parts */
const COMPOSED = new Set(['RailAct', 'LeftRail', 'HomeRail', 'ChassisEditor', 'RailLayout', 'RailSizeRow', 'RailPosition', 'RailAppearance', 'WindowExport', 'WindowFrame', 'DeckSections', 'TypeScreenChrome', 'EditBar'])
const lacks = (x) => (COMPOSED.has(x) ? 'is not in the library: drawn from its parts' : 'is not in the library')
/* utilities that draw nothing themselves */
const BARE = new Set(['CanvasZoomContext', 'RailResize', 'RailResizeSplit', 'Slot', 'InTooltip'])
const FIXED = new Set(['MediaLibrary', 'TransformationsPanel', 'TimelineDock']) // published, but with no slot for what the code puts in it
const HOLD = new Set(['RailSwitcher', 'SwitcherTools', 'TypeInfoLetter', 'TypeInfoSelection', 'TimelineDock'])
const loose = new Set()
/* the app's own boxes and texts, and the parts, with what sits in a painted box placed in it */
function flat(n) { return nest([...(n.t ?? []).map(T), ...conv(n.c)]) }
function conv(list) {
  const out = []
  for (const c of list ?? []) {
    if (c.n === 'box') { if (c.own && !GAPS.has(c.own) && !FIXED.has(c.own) && c.own !== 'ModalDialog') continue; out.push({ k: 'F', nm: 'box', b: c.b, g: paint(c.g, FILL), l: c.l && paint(c.l, [/^ui\/line/, ...FILL]), s: c.s, r: c.r, a: c.a, sh: c.sh, o: c.o < 1 ? c.o : undefined, c: [] }); continue }
    if (c.n === 'picture') { out.push({ k: 'P', i: c.i, b: c.b, r: c.r }); continue }
    if (H[c.n]) { out.push(...H[c.n](c)); continue }
    if (BARE.has(c.n)) { out.push(...flat(c)); continue }
    if (GAPS.has(c.n) || FIXED.has(c.n)) { gap(c.n, FIXED.has(c.n) ? 'has no slot for its content' : lacks(c.n), c.b); if (HOLD.has(c.n)) out.push({ k: 'F', nm: `missing ${c.n}`, b: c.b, c: flat(c) }); else out.push(...flat(c)); continue }
    if (lib.sets[c.n]) { loose.add(c.n); out.push(I(c.n, c, { raw: 1 })); continue }
    loose.add('? ' + c.n); out.push(...flat(c))
  }
  return nest(out)
}
function nest(items) {
  const top = []
  for (const x of items) { const host = [...items].filter((y) => y !== x && y.k === 'F' && y.nm === 'box' && inside(x.b, y.b, 0.6) && (y.b[2] * y.b[3] > x.b[2] * x.b[3] + 1 || items.indexOf(y) < items.indexOf(x)) && !(x.k === 'F' && x.nm === 'box' && inside(y.b, x.b, 0.6) && items.indexOf(x) < items.indexOf(y))).sort((a, b) => a.b[2] * a.b[3] - b.b[2] * b.b[3])[0]; if (host && x.z !== 9) host.c.push(x); else top.push(x) }
  return top
}
/* auto layout where the boxes run in one line with one gap; anything else keeps its place */
const lay = (items) => {
  if (items.length < 1) return null
  const run = (a, s, x, w) => { const q = [...items].sort((p, r) => p.b[a] - r.b[a]); const g = q.slice(1).map((p, i) => p.b[a] - q[i].b[a] - q[i].b[s]); if (g.some((v) => v < -0.6)) return null; if (g.length && Math.max(...g) - Math.min(...g) > 0.8) return null; const lead = q.map((p) => p.b[x]), mid = q.map((p) => p.b[x] + p.b[w] / 2); const start = Math.max(...lead) - Math.min(...lead) < 0.8, centre = Math.max(...mid) - Math.min(...mid) < 0.8; if (!start && !centre) return null; return { q, g: g.length ? Math.round(g[0] * 10) / 10 : 0, al: start ? 'MIN' : 'CENTER' } }
  const v = run(1, 3, 0, 2), h = run(0, 2, 1, 3); const r = v && items.length > 1 ? ['V', v] : h ? ['H', h] : v ? ['V', v] : null
  return r && { d: r[0], g: r[1].g, al: r[1].al, items: r[1].q }
}
const rows = (items) => { /* rows of several things become row frames, so the column can run */
  if (lay(items) || items.some((x) => x.z === 9)) return items
  const s = [...items].sort((a, b) => a.b[1] - b.b[1]), g = []; for (const x of s) { const r = g.at(-1); if (r && x.b[1] < Math.max(...r.map((q) => q.b[1] + q.b[3])) - 0.6) r.push(x); else g.push([x]) }
  if (g.length < 2) return items
  return g.map((r) => (r.length > 1 && lay(r)?.d === 'H' ? { k: 'F', nm: 'row', b: union(r.map((x) => x.b)), c: r } : null)).every((x, i) => x || g[i].length === 1) ? g.map((r) => (r.length > 1 ? { k: 'F', nm: 'row', b: union(r.map((x) => x.b)), c: r } : r[0])) : items
}
const finish = (n) => {
  if (n.k === 'F') { n.c = rows(n.c); n.L = lay(n.c.filter((x) => x.z !== 9)) ; if (n.L) { n.c = [...n.L.items, ...n.c.filter((x) => x.z === 9)]; delete n.L.items } n.c.forEach(finish) }
  for (const o of [n, ...(n.in ?? []).map((x) => x[2])]) for (const k of Object.keys(o.sl ?? {})) { const s = rows(o.sl[k]); const L = lay(s); o.sl[k] = { L: L && { d: L.d, g: L.g, al: L.al }, c: L?.items ?? s }; o.sl[k].c.forEach(finish) }
  if (n.head) finish(n.head); return n
}
const billed = JSON.parse(readFileSync(new URL(`data/bill-${screen}.json`, import.meta.url))).parts
const kids = flat(tree); for (const p of billed) { const nm = p.name.replace(' (fxr copy)', ''); if (p.box && GAPS.has(nm) && !gaps.some((g) => g[0] === nm)) gap(nm, lacks(nm), p.box) }
 const bg = kids.find((x) => x.k === 'F' && x.nm === 'box' && x.b[2] === 1440 && x.b[3] === 900)
const HASH = existsSync(join(dir, 'hashes.json')) ? JSON.parse(readFileSync(join(dir, 'hashes.json'))) : {}
const root = bg ? { ...bg, c: [...bg.c, ...kids.filter((x) => x !== bg)] } : { k: 'F', b: [0, 0, 1440, 900], g: paint('212121', FILL), c: kids }
/* a floating thing goes to the top of the screen */
const lift = []; const pull = (n) => { const f = (a) => a.filter((x) => { pull(x); if (x.z === 9 && n !== root) { lift.push(x); return false } return true }); if (n.c) n.c = f(n.c); for (const o of [n, ...(n.in ?? []).map((x) => x[2])]) for (const k of Object.keys(o.sl ?? {})) o.sl[k] = f(o.sl[k]) }
pull(root); root.nm = screen; root.pics = Object.fromEntries(Object.entries(HASH).filter(([k]) => k.startsWith(screen + '/')).map(([k, v]) => [k.split('/')[1], v])); delete root.r; root.c = [...root.c, ...lift]
const over = root.c.filter((x) => x.z === 9); finish(root); root.c = [...root.c.filter((x) => !over.includes(x)), ...over]
writeFileSync(join(dir, screen, 'plan.json'), JSON.stringify(root)); writeFileSync(join(dir, screen, 'gaps.json'), JSON.stringify(gaps)); writeFileSync(join(dir, screen, 'covered.json'), JSON.stringify(covered))
const cnt = {}; const w = (n) => { cnt[n.k] = (cnt[n.k] ?? 0) + 1; (n.c ?? []).forEach(w); for (const o of [n, ...(n.in ?? []).map((x) => x[2])]) for (const s of Object.values(o.sl ?? {})) s.c.forEach(w) }; w(root)
console.log(screen, JSON.stringify(cnt), 'as is:', [...loose].join(', '), 'bytes', JSON.stringify(root).length)
