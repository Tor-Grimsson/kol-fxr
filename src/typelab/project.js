/* Projects (plan 06, 6.1): a project is a name, parameters, drawn letters,
 * the canvas string and its settings. In fxr a project is a library file of kind
 * type (plan 68 3.1, typeFiles.js); the lab's own browser store is retired. */

import { defaults } from './params.js'

export const LAYERS = { grid: false, metrics: true, fill: true, outline: false, skeleton: false, sections: false, handles: false }

export function newProject(name = 'Untitled', over = {}) {
  return {
    id: crypto.randomUUID(), name, text: 'hello', params: defaults(), locks: {}, overrides: {},
    settings: { defaultString: 'hello' }, focus: 'h', created: Date.now(), updated: Date.now(), trashed: false, pinned: false, ...over,
  }
}

/* the design's projects (Figma 28:4328), each word only letters the engine draws: in fxr the Library's Type tab, never
   seeded into the library and never synced (typeFiles.js) */
export const SAMPLES = [
  ['Arc Sans', 'humble', { weight: 90, roundness: 0.55 }, true],
  ['Soft Machine', 'bloom', { weight: 85, roundness: 0.95, width: 1.15 }, true],
  ['No. 04 Mono', 'model', { weight: 75, contrast: 0, width: 1.1 }, false],
  ['Ductus Study', 'nuclide', { weight: 105, contrast: 0.6, arch: 0.85 }, true],
  ['Narrow Field', 'pinned', { weight: 80, width: 0.7 }, false],
]

/* A project from a Glyphs font (plan 14, 4.2): the master's metrics and every glyph that has a character, scaled to
 * the lab's 1000 units per em. `source` keeps what export needs to write the font's own units back. */
export function projectFromFont(font) {
  const k = 1000 / (font.upm || 1000)
  const pt = (p) => p && { x: Math.round(p.x * k), y: Math.round(p.y * k) }
  const overrides = {}
  const names = {}
  for (const g of font.glyphs) {
    if (!g.char || !g.contours.length) continue
    names[g.char] = g.name
    overrides[g.char] = {
      kind: 'outline', prev: null, advance: Math.round(g.advance * k),
      contours: g.contours.map((c) => c.map((n) => ({ ...pt(n), ...(n.smooth && { smooth: true }), ...(n.hin && { hin: pt(n.hin) }), ...(n.hout && { hout: pt(n.hout) }) }))),
    }
  }
  const m = font.master?.metrics || {}
  const has = (c) => !!overrides[c]
  const focus = ['h', 'n', 'H', 'a'].find(has) || Object.keys(overrides)[0] || 'h'
  const text = ['h', 'a', 'm', 'b', 'u', 'r', 'g'].filter(has).join('') || focus
  return newProject(font.family, {
    params: { ...defaults(), ascender: Math.round((m.ascender ?? 800) * k), capHeight: Math.round((m.capHeight ?? 700) * k), xHeight: Math.round((m.xHeight ?? 500) * k), descender: Math.round((m.descender ?? -200) * k) },
    overrides, focus, text, card: focus, settings: { defaultString: text },
    source: { family: font.family, upm: font.upm || 1000, master: font.master?.name, metrics: font.master?.metrics, glyphs: font.glyphs.length, names,
      /* the glyphs left out, with no character or no outline (plan 77 W1: the screen says how many, once) */
      skipped: font.glyphs.length - Object.keys(overrides).length },
  })
}
