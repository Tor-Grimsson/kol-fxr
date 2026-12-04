/* DYLGJUR'S GLYPHS AS DATA (plan 91 12.13). Reads TG Dylgjur's source, the .glyphspackage in kol-foundry (read only), and
   writes src/typelab/engine/dylgjur.js: every glyph with its name, Unicode value, advance and contours in fxr's own form
   (src/typelab/glyph.js), scaled from the font's 2048 units to the lab's 1000. A glyph built from components (an accented
   letter) keeps them as references, base plus mark, so nothing is drawn twice. Run by hand when the font changes:
     node scripts/generate-dylgjur.mjs [path/to/TGDylgjur.glyphspackage] */
import fs from 'node:fs'
import path from 'node:path'
import { parsePlist } from '../src/typelab/glyphsFile.js'
import { fromGlyphsNodes } from '../src/typelab/glyph.js'

const PKG = process.argv[2] || path.join(process.env.HOME, 'dev/projects/kol-foundry/typefaces/tg-dylgjur/glyphs/TGDylgjur.glyphspackage')
const OUT = new URL('../src/typelab/engine/dylgjur.js', import.meta.url)

const info = parsePlist(fs.readFileSync(path.join(PKG, 'fontinfo.plist'), 'utf8'))
const order = parsePlist(fs.readFileSync(path.join(PKG, 'order.plist'), 'utf8'))
const dir = path.join(PKG, 'glyphs')
const byName = new Map(fs.readdirSync(dir).filter((f) => f.endsWith('.glyph')).map((f) => { const g = parsePlist(fs.readFileSync(path.join(dir, f), 'utf8')); return [g.glyphname, g] }))
const names = [...order, ...[...byName.keys()].filter((n) => !order.includes(n))]

const upm = Number(info.unitsPerEm) || 1000
const k = 1000 / upm
const master = info.fontMaster[0]
const types = (info.metrics || []).map((m) => m.type)
const metric = (t) => Math.round(Number(master.metricValues?.[types.indexOf(t)]?.pos ?? 0) * k)
const num = (v, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d }
const r = (v) => Math.round(v * k)
const pt = (p) => p && { x: r(p.x), y: r(p.y) }
const nodeOf = (nd) => { const t = String(nd[2] || 'l'); return [num(nd[0]), num(nd[1]), t[0] === 'q' ? 'c' : t[0], t.endsWith('s')] }

const glyphs = names.map((name) => {
  const g = byName.get(name)
  const layer = (g.layers || []).find((l) => l.layerId === master.id) || g.layers[0]
  const shapes = layer.shapes || []
  const contours = shapes.filter((s) => s.nodes).map((s) => fromGlyphsNodes(s.nodes.map(nodeOf), num(s.closed, 1) !== 1))
    .filter((c) => c.length).map((c) => c.map((n) => ({ ...pt(n), ...(n.open && { open: true }), ...(n.smooth && { smooth: true }), ...(n.hin && { hin: pt(n.hin) }), ...(n.hout && { hout: pt(n.hout) }) })))
  const components = shapes.filter((s) => s.ref).map((s) => {
    const [x, y] = (s.pos || [0, 0]).map(num), [sx, sy] = (s.scale || [1, 1]).map((v) => num(v, 1)), angle = num(s.angle)
    return { ref: s.ref, x: r(x), y: r(y), ...(sx !== 1 && { sx }), ...(sy !== 1 && { sy }), ...(angle && { angle }) }
  })
  const u = Array.isArray(g.unicode) ? g.unicode[0] : g.unicode
  const unicode = u === undefined || u === '' ? null : num(u, null)
  return { name, unicode, advance: r(num(layer.width, 600)), contours, ...(components.length && { components }) }
})

const encoded = glyphs.filter((g) => g.unicode != null)
const text = `/* TG Dylgjur's glyphs (plan 91 12.13), written by scripts/generate-dylgjur.mjs from ${path.basename(PKG)}: do not edit by hand.
   ${glyphs.length} glyphs, ${encoded.length} with a Unicode value; at 1000 units to the em (the source's ${upm}). A glyph is
   { name, unicode, advance, contours, components? }: contours in fxr's form (src/typelab/glyph.js), components
   [{ ref, x, y, sx?, sy?, angle? }] naming another glyph of this list, drawn moved, scaled and turned by them. */
export const DYLGJUR = ${JSON.stringify({ family: info.familyName, upm: 1000, metrics: { ascender: metric('ascender'), capHeight: metric('cap height'), xHeight: metric('x-height'), descender: metric('descender') }, glyphs })}
`
fs.writeFileSync(OUT, text)
console.log(`${glyphs.length} glyphs (${encoded.length} with a Unicode value, ${glyphs.filter((g) => g.components).length} built from components), ${(text.length / 1024).toFixed(0)} KB written to src/typelab/engine/dylgjur.js`)
