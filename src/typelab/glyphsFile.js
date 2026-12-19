/* A Glyphs file, read and written (plan 14, W4 and 5.4). `.glyphs` is an OpenStep property list: versions 2 and 3;
 * a `.glyphspackage` is a folder of the same in parts (fontinfo.plist, order.plist, glyphs/<name>.glyph).
 * Reading never touches the file; writing makes a NEW file's text. Outlines come out as the lab's contours
 * (src/lab/glyph.js), in the file's own units. */

import { fromGlyphsNodes, isOpen, toGlyphsNodes } from './glyph.js'

/* THE PROPERTY LIST: { key = value; }, ( a, b ), "quoted" and bare strings */
export function parsePlist(text) {
  let i = 0
  const n = text.length
  const ws = () => {
    for (;;) {
      while (i < n && /\s/.test(text[i])) i++
      if (text[i] === '/' && text[i + 1] === '*') { i = text.indexOf('*/', i) + 2; continue }
      if (text[i] === '/' && text[i + 1] === '/') { i = text.indexOf('\n', i); if (i < 0) i = n; continue }
      return
    }
  }
  const str = () => {
    if (text[i] === '"') {
      let out = ''
      i++
      while (i < n && text[i] !== '"') {
        if (text[i] === '\\') { const c = text[++i]; out += c === 'n' ? '\n' : c === 't' ? '\t' : c; i++ } else out += text[i++]
      }
      i++
      return out
    }
    const s = i
    while (i < n && !/[\s=;,(){}]/.test(text[i])) i++
    return text.slice(s, i)
  }
  const value = () => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      const o = {}
      for (;;) {
        ws()
        if (text[i] === '}') { i++; return o }
        const k = str(); ws()
        if (text[i] !== '=') throw new Error(`plist: expected = after ${k} at ${i}`)
        i++
        o[k] = value(); ws()
        if (text[i] === ';') i++
      }
    }
    if (c === '(') {
      i++
      const a = []
      for (;;) {
        ws()
        if (text[i] === ')') { i++; return a }
        a.push(value()); ws()
        if (text[i] === ',') i++
      }
    }
    if (c === '<') { const e = text.indexOf('>', i); const s = text.slice(i, e + 1); i = e + 1; return s }
    return str()
  }
  return value()
}

const num = (v, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d }
const charOf = (u, v3) => {
  const one = Array.isArray(u) ? u[0] : u
  if (one === undefined || one === '') return null
  const cp = v3 ? num(one, NaN) : parseInt(one, 16)
  return Number.isFinite(cp) ? String.fromCodePoint(cp) : null
}

/* a path's nodes in either version, as [x, y, 'l' | 'o' | 'c', smooth] */
const nodeOf = (nd) => {
  if (Array.isArray(nd)) { const t = String(nd[2] || 'l'); return [num(nd[0]), num(nd[1]), t[0] === 'q' ? 'c' : t[0], t.endsWith('s')] }
  const [x, y, type, sm] = String(nd).split(/\s+/)
  return [num(x), num(y), type === 'OFFCURVE' ? 'o' : type === 'LINE' ? 'l' : 'c', sm === 'SMOOTH']
}

/* THE KERNING (plan 105 2.2): the master's pairs by character; a group (`@MMK_L_…`, `@MMK_R_…`) is written out as the pairs
   of its members, a glyph's own pair over its group's */
function kernIn(info, glyphs, master, v3) {
  const table = (info.kerningLTR ?? info.kerning)?.[master?.id] ?? {}
  /* a left side of a pair kerns by the glyph's right edge: its right group */
  const side = (key, left) => {
    const group = /^@MMK_[LR]_(.+)$/.exec(key)?.[1]
    return glyphs.filter((g) => (group ? (left ? g.rightKerningGroup ?? g.kernRight : g.leftKerningGroup ?? g.kernLeft) === group : g.glyphname === key || g.id === key)).map((g) => charOf(g.unicode, v3)).filter(Boolean)
  }
  const rank = (a, b) => (a[0] !== '@') + (b[0] !== '@')
  const pairs = Object.entries(table).flatMap(([a, row]) => Object.entries(row).map(([b, v]) => [a, b, num(v)])).sort((x, y) => rank(x[0], x[1]) - rank(y[0], y[1]))
  const out = {}
  for (const [a, b, v] of pairs) for (const x of side(a, true)) for (const y of side(b, false)) out[x + y] = v
  return out
}

/* A font from its parsed parts: { info, glyphs: [dict] }. Returns the masters and, for one master, every glyph. */
export function readFont({ info, glyphs }, masterIndex = 0) {
  const v3 = num(info['.formatVersion']) >= 3
  const upm = num(info.unitsPerEm, 1000)
  const masters = (info.fontMaster || []).map((m) => {
    let metrics
    if (v3) {
      const types = (info.metrics || []).map((x) => x.type || x.name || '')
      const at = (t) => { const k = types.indexOf(t); return k >= 0 ? num(m.metricValues?.[k]?.pos) : undefined }
      metrics = { ascender: at('ascender'), capHeight: at('cap height'), xHeight: at('x-height'), descender: at('descender') }
      /* a file without the metrics list keeps Glyphs' order: ascender, cap height, x-height, baseline, descender */
      if (metrics.ascender === undefined) { const p = (k) => num(m.metricValues?.[k]?.pos); metrics = { ascender: p(0), capHeight: p(1), xHeight: p(2), descender: p(4) } }
    } else metrics = { ascender: num(m.ascender, 800), capHeight: num(m.capHeight, 700), xHeight: num(m.xHeight, 500), descender: num(m.descender, -200) }
    return { id: m.id, name: m.name || [m.weight, m.width, m.custom].filter(Boolean).join(' ') || 'Regular', metrics }
  })
  const master = masters[masterIndex] || masters[0]
  const layerOf = (g) => (g.layers || []).find((l) => l.layerId === master?.id) || (g.layers || [])[0]
  const byName = new Map(glyphs.map((g) => [g.glyphname, g]))
  const contoursOf = (g, depth = 0) => {
    const l = layerOf(g)
    if (!l) return []
    const paths = v3 ? (l.shapes || []).filter((s) => s.nodes) : l.paths || []
    const out = paths.map((p) => fromGlyphsNodes(p.nodes.map(nodeOf), num(p.closed, 1) !== 1)).filter((c) => c.length)
    /* components, one level deep is enough for marks on letters: the base's outline moved by its position */
    const comps = v3 ? (l.shapes || []).filter((s) => s.ref) : l.components || []
    if (depth < 3) for (const c of comps) {
      const base = byName.get(v3 ? c.ref : c.name)
      if (!base) continue
      const pos = v3 ? c.pos || [0, 0] : (String(c.transform || '').match(/-?[\d.]+/g) || []).slice(4)
      const dx = num(pos[0]), dy = num(pos[1])
      const move = (p) => p && { x: p.x + dx, y: p.y + dy }
      out.push(...contoursOf(base, depth + 1).map((k) => k.map((nd) => ({ ...nd, ...move(nd), ...(nd.hin && { hin: move(nd.hin) }), ...(nd.hout && { hout: move(nd.hout) }) }))))
    }
    return out
  }
  return {
    family: info.familyName || 'Untitled', upm, version: v3 ? 3 : 2, masters, master,
    glyphs: glyphs.map((g) => ({ name: g.glyphname, char: charOf(g.unicode, v3), advance: num(layerOf(g)?.width, 600), contours: contoursOf(g) })),
    kern: kernIn(info, glyphs, master, v3),
  }
}

/* a `.glyphs` file's text */
export function readGlyphsText(text, masterIndex = 0) {
  const info = parsePlist(text)
  return readFont({ info, glyphs: info.glyphs || [] }, masterIndex)
}

/* a `.glyphspackage`: fontinfo.plist's text and each glyphs/<name>.glyph's text */
export function readGlyphsPackage(fontinfo, glyphTexts, masterIndex = 0) {
  return readFont({ info: parsePlist(fontinfo), glyphs: glyphTexts.map(parsePlist) }, masterIndex)
}

/* WRITING: a new version 3 file holding only the given glyphs ({ name, char, advance, contours }) */
export function writeGlyphsText({ family, upm, metrics, glyphs, kern = {} }) {
  const q = (s) => (/^[A-Za-z0-9._-]+$/.test(s) ? s : `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`)
  const r = (v) => Math.round(v)
  const lines = ['{', '.appVersion = "3343";', '.formatVersion = 3;', `familyName = ${q(family)};`, 'fontMaster = (', '{', 'id = m01;', 'metricValues = (',
    `{\npos = ${r(metrics.ascender)};\n},`, `{\npos = ${r(metrics.capHeight)};\n},`, `{\npos = ${r(metrics.xHeight)};\n},`, '{\n},', `{\npos = ${r(metrics.descender)};\n}`,
    ');', 'name = Regular;', '}', ');', 'glyphs = (']
  /* the pairs, by glyph name under the one master (plan 105 2.2); a pair of a glyph not written is left out */
  const nameOf = new Map(glyphs.map((g) => [g.char, g.name]))
  const byLeft = new Map()
  for (const [k, v] of Object.entries(kern)) { const [a, b] = [...k].map((c) => nameOf.get(c)); if (a && b) byLeft.set(a, [...(byLeft.get(a) || []), [b, v]]) }
  const kernLines = byLeft.size ? ['kerningLTR = {', 'm01 = {', ...[...byLeft].flatMap(([a, list]) => [`${q(a)} = {`, ...list.map(([b, v]) => `${q(b)} = ${r(v)};`), '};']), '};', '};'] : []
  glyphs.forEach((g, gi) => {
    lines.push('{', `glyphname = ${q(g.name)};`, 'layers = (', '{', 'layerId = m01;', 'shapes = (')
    g.contours.forEach((c, ci) => {
      const nodes = toGlyphsNodes(c)
      /* Glyphs lists a path from the node after its start; ours start at the start: rotate the last on-curve to the end */
      lines.push('{', `closed = ${isOpen(c) ? 0 : 1};`, 'nodes = (', nodes.map(([x, y, t, s]) => `(${r(x)},${r(y)},${t}${s && t !== 'o' ? 's' : ''})`).join(',\n'), ');', ci < g.contours.length - 1 ? '},' : '}')
    })
    lines.push(');', `width = ${r(g.advance)};`, '}', ');', ...(g.char ? [`unicode = ${g.char.codePointAt(0)};`] : []), gi < glyphs.length - 1 ? '},' : '}')
  })
  lines.push(');', 'metrics = (', '{\ntype = ascender;\n},', '{\ntype = "cap height";\n},', '{\ntype = "x-height";\n},', '{\ntype = baseline;\n},', '{\ntype = descender;\n}', ');', ...kernLines, `unitsPerEm = ${r(upm)};`, '}')
  return lines.join('\n') + '\n'
}

/* node src/lab/glyphsFile.js <file.glyphs | folder.glyphspackage> ... : prints what it read from each */
if (globalThis.process?.argv[1]?.endsWith('glyphsFile.js')) {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const files = globalThis.process.argv.slice(2)
  let failed = 0
  for (const f of files) {
    try {
      let font
      if (f.endsWith('.glyphspackage')) {
        const dir = path.join(f, 'glyphs')
        font = readGlyphsPackage(fs.readFileSync(path.join(f, 'fontinfo.plist'), 'utf8'), fs.readdirSync(dir).filter((x) => x.endsWith('.glyph')).map((x) => fs.readFileSync(path.join(dir, x), 'utf8')))
      } else font = readGlyphsText(fs.readFileSync(f, 'utf8'))
      const h = font.glyphs.find((g) => g.name === 'h') || font.glyphs.find((g) => g.name === 'H') || font.glyphs[0]
      const pts = h.contours.reduce((a, c) => a + c.length, 0)
      console.log(`${path.basename(f)}: v${font.version}, ${font.upm} upm, ${font.masters.length} master(s), ${font.glyphs.length} glyphs, with outlines ${font.glyphs.filter((g) => g.contours.length).length}; metrics ${JSON.stringify(font.master.metrics)}; ${h.name}: advance ${h.advance}, ${h.contours.length} contours, ${pts} on-curve points`)
      /* write and read back: the same names, characters and point counts */
      const some = font.glyphs.filter((g) => g.contours.length).slice(0, 12)
      const back = readGlyphsText(writeGlyphsText({ family: font.family, upm: font.upm, metrics: font.master.metrics, glyphs: some }))
      const sig = (gs) => gs.map((g) => `${g.name}/${g.char}/${g.advance}/${g.contours.map((c) => c.length).join('+')}`).join(' ')
      if (sig(back.glyphs) !== sig(some)) throw new Error('write then read differs')
      if (JSON.stringify(back.glyphs.map((g) => g.contours)) !== JSON.stringify(some.map((g) => g.contours.map((c) => c.map((nd) => ({ ...nd, x: Math.round(nd.x), y: Math.round(nd.y), ...(nd.hin && { hin: { x: Math.round(nd.hin.x), y: Math.round(nd.hin.y) } }), ...(nd.hout && { hout: { x: Math.round(nd.hout.x), y: Math.round(nd.hout.y) } }) }))))))
        throw new Error('write then read: the outlines differ')
    } catch (e) { failed++; console.log(`${path.basename(f)}: FAILED ${String(e).slice(0, 200)}`) }
  }
  console.log(failed ? `${failed} failed` : 'glyphs files ok')
  if (failed) globalThis.process.exit(1)
}
