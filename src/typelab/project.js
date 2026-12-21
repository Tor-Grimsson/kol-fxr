/* Projects (plan 06, 6.1): a project is a name, parameters, drawn letters,
 * the canvas string and its settings. In fxr a project is a library file of kind
 * type (plan 68 3.1, typeFiles.js); the lab's own browser store is retired. */

import { defaults } from './params.js'
import { dylgjurChars, glyphInfo, letterKind, canDraw } from './engine/index.js'

export const LAYERS = { grid: false, metrics: true, fill: true, outline: false, skeleton: false, sections: false, handles: false }

export function newProject(name = 'Untitled', over = {}) {
  return {
    id: crypto.randomUUID(), name, text: 'hello', params: defaults(), locks: {}, overrides: {},
    settings: { defaultString: 'hello' }, focus: 'h', created: Date.now(), updated: Date.now(), trashed: false, pinned: false, ...over,
  }
}

/* THE TABS (plan 91 12.14, Glyphs' tabs): the Font tab, the overview, always first and never closed, then the edit
 * tabs, each a string, kept in the file as `tabs` [{ id, text }], the selected one as `tab` ('font' or an id) and the
 * last edit tab selected as `lastTab` (where File goes back to from the overview). `text` stays that tab's string, as
 * before (thumbnails, export and the layout read it). A file saved before tabs opens with one edit tab holding its word,
 * selected (his ruling 3: a new file opens the same way, `hello`). */
export const FONT_TAB = 'font'
const tabId = () => `tab-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
export function tabsOf(project) {
  const tabs = Array.isArray(project.tabs) ? project.tabs : [{ id: 'tab-1', text: project.text ?? '' }]
  const has = (id) => tabs.some((t) => t.id === id)
  const tab = project.tab === FONT_TAB || has(project.tab) ? project.tab : tabs[0]?.id ?? FONT_TAB
  const lastTab = has(project.lastTab) ? project.lastTab : tab !== FONT_TAB ? tab : tabs[0]?.id ?? null
  return { tabs, tab, lastTab }
}
/* the last edit tab's string written to it and to `text` */
export function setTabText(project, text) {
  const { tabs, tab, lastTab } = tabsOf(project)
  return { ...project, text, tabs: tabs.map((t) => (t.id === lastTab ? { ...t, text } : t)), tab, lastTab }
}
export function selectTab(project, id) {
  const { tabs, lastTab } = tabsOf(project)
  const t = tabs.find((x) => x.id === id)
  return t ? { ...project, tabs, tab: id, lastTab: id, text: t.text } : { ...project, tabs, tab: FONT_TAB, lastTab }
}
/* a new edit tab after the last, holding `text`, selected */
export function openTab(project, text) {
  const { tabs } = tabsOf(project)
  const id = tabId()
  return { ...project, tabs: [...tabs, { id, text }], tab: id, lastTab: id, text }
}
/* a tab closed: the tab before it is selected (the Font tab before the first) */
export function closeTab(project, id) {
  const { tabs, tab } = tabsOf(project)
  const at = tabs.findIndex((t) => t.id === id)
  if (at < 0) return project
  const rest = tabs.filter((t) => t.id !== id)
  const prev = rest[at - 1]
  const last = prev ?? rest[0]
  if (tab !== id) return { ...project, tabs: rest, tab, lastTab: tabsOf({ ...project, tabs: rest }).lastTab }
  return { ...project, tabs: rest, tab: prev ? prev.id : FONT_TAB, lastTab: last?.id, ...(last && { text: last.text }) }
}
/* a tab dragged before another (`before` null: to the end) */
export function moveTab(project, id, before) {
  const { tabs } = tabsOf(project)
  const t = tabs.find((x) => x.id === id)
  if (!t || id === before) return project
  const rest = tabs.filter((x) => x.id !== id)
  const at = before == null ? rest.length : Math.max(0, rest.findIndex((x) => x.id === before))
  return { ...project, tabs: [...rest.slice(0, at), t, ...rest.slice(at)] }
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
      contours: g.contours.map((c) => c.map((n) => ({ ...pt(n), ...(n.open && { open: true }), ...(n.smooth && { smooth: true }), ...(n.hin && { hin: pt(n.hin) }), ...(n.hout && { hout: pt(n.hout) }) }))),
    }
  }
  const m = font.master?.metrics || {}
  const has = (c) => !!overrides[c]
  const focus = ['h', 'n', 'H', 'a'].find(has) || Object.keys(overrides)[0] || 'h'
  const text = ['h', 'a', 'm', 'b', 'u', 'r', 'g'].filter(has).join('') || focus
  return newProject(font.family, {
    params: { ...defaults(), ascender: Math.round((m.ascender ?? 800) * k), capHeight: Math.round((m.capHeight ?? 700) * k), xHeight: Math.round((m.xHeight ?? 500) * k), descender: Math.round((m.descender ?? -200) * k) },
    overrides, focus, text, card: focus, settings: { defaultString: text },
    kern: Object.fromEntries(Object.entries(font.kern || {}).map(([p, v]) => [p, Math.round(v * k)]).filter(([, v]) => v)),
    source: { family: font.family, upm: font.upm || 1000, master: font.master?.name, metrics: font.master?.metrics, glyphs: font.glyphs.length, names,
      /* the glyphs left out, with no character or no outline (plan 77 W1: the screen says how many, once) */
      skipped: font.glyphs.length - Object.keys(overrides).length },
  })
}

/* A BLANK FILE (plan 108 1.1): a file made new since plan 108 holds the glyph set's names and nothing drawn. Every glyph
 * it has not drawn reads as an empty outline here, so the engine generates nothing for it; Generate places a letter
 * (plan 108 W2). A file without `blank` (made before, the samples, a font taken in) draws as it always has */
export const BLANK_ADVANCE = 600
export function drawnOverrides(project, overrides = project.overrides || {}) {
  if (!project.blank) return overrides
  const out = { ...overrides }
  for (const ch of [...dylgjurChars(), ...(project.glyphs || []).map((g) => g.char)]) if (!out[ch]) out[ch] = { kind: 'outline', contours: [], advance: BLANK_ADVANCE, blank: true }
  return out
}

/* THE FONT'S GLYPHS (plan 91 12.13). Every glyph Dylgjur has a character for, in its order, then every character the
 * project took in that Dylgjur lacks (typed, pasted or added: `project.glyphs`, [{ char, name, unicode }], kept in the
 * file), then any letter drawn under a character neither lists. Each as
 *   { char, name, unicode, category, case, script, kind: 'stroke' | 'outline', ink: boolean } */
export function fontGlyphs(project) {
  const chars = [...new Set([...dylgjurChars(), ...(project.glyphs || []).map((g) => g.char), ...Object.keys(project.overrides || {})])]
  const drawn = drawnOverrides(project)
  const named = new Map((project.glyphs || []).map((g) => [g.char, g.name]))
  return chars.map((ch) => {
    const ov = drawn[ch]
    const ink = ov ? (ov.kind === 'outline' ? ov.contours.some((c) => c.length) : ov.strokes?.length > 0) : canDraw(ch)
    return { ...glyphInfo(ch), ...(named.has(ch) && { name: named.get(ch) }), kind: letterKind(ch, ov), ink }
  })
}

/* every character of `text` the font does not hold yet taken in as a glyph of it (never a line break); the project
   unchanged when there is none */
export function addGlyphs(project, text) {
  const have = new Set([...dylgjurChars(), ...(project.glyphs || []).map((g) => g.char), ...Object.keys(project.overrides || {})])
  const add = [...new Set(text)].filter((ch) => ch !== '\n' && ch !== '\r' && !have.has(ch))
  if (!add.length) return project
  return { ...project, glyphs: [...(project.glyphs || []), ...add.map((ch) => { const { char, name, unicode } = glyphInfo(ch); return { char, name, unicode } })] }
}
