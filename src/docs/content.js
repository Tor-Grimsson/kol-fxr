/* The docs' content (plan 85 1.1): every markdown file under docs/documentation, read as it stands (plan 84: one source,
 * no copy). Frontmatter by KOL's reader (splitFrontmatter); the text drawn by KOL's MarkdownBody; the
 * block layer is taken from kol-atlas's docs reader (apps/website/src/site/docs/parse.js, 2026-12-03), cut to the blocks
 * fxr's docs use. A doc's build notes (from `## Build notes` on) are the repo's, not the site's (plan 84 4.1).
 *
 * Routes: docs/documentation/14-type/01-the-screen.md is /docs/type/the-screen, a folder's INDEX is /docs/type, the
 * vault's own INDEX is /docs/index. The sections and each group's icon are SECTIONS below (plan 85 1.2, for his word). */
import { splitFrontmatter } from '@kolkrabbi/kol-markdown'
import { SPACES } from '../editor/nav/spaces.js'

const RAW = import.meta.glob('/docs/documentation/**/*.md', { eager: true, query: '?raw', import: 'default' })
/* the docs' pictures (each section's _assets), by file name, for `![[file|caption]]` */
export const PICTURES = Object.fromEntries(Object.entries(import.meta.glob('/docs/documentation/**/_assets/*.{png,jpg,jpeg,webp,gif,svg}', { eager: true, query: '?url', import: 'default' })).map(([k, v]) => [k.split('/').pop(), v]))

/* the sections of the top rail and the left rail, by feature (his word 2026-12-03: "not by feature? editor, writer,
 * typelab, labs, randomiser, morph etc?"): the switcher's screens, the File screen's parts, and what every screen shares.
 * A group is [slug, title, icon (kol-icons), docs]; a doc is its path under docs/documentation without .md, a path
 * ending in "/" is the whole folder. The doc files stay in their folders; only the rail groups them */
export const SECTIONS = [
  ['Screens', [
    ['home', 'Home', 'home', ['02-home-and-library/INDEX', '02-home-and-library/01-home', '02-home-and-library/02-folders-trash-and-search', '02-home-and-library/03-create-and-open-file', '03-files-and-accounts/']],
    ['media', 'Media', 'image', ['11-media/']],
    ['library', 'Library', 'library', ['02-home-and-library/04-library']],
    ['labs', 'Labs', 'magic-wand', ['05-generative/07-labs']],
    ['morph', 'Morph', 'blend', ['05-generative/09-morph']],
    ['randomiser', 'Randomiser', 'sparkles', ['05-generative/08-randomiser', '05-generative/03-scoped-randomise']],
    ['monitor', 'Monitor', 'monitor', ['12-monitor/']],
    ['write', 'Write', 'notebook-pen', ['13-write/']],
    ['type', 'Type', 'type', ['14-type/']],
    ['tuner', 'Tuner', 'equalizer-line-knobs', ['15-tuner/']],
    ['deck', 'Deck', 'presentation', ['19-decks/']],
  ]],
  ['File', [
    ['editor', 'Editor', 'layers', ['04-editor/']],
    ['generative', 'Generative', 'generator-wave', ['05-generative/INDEX', '05-generative/01-loops-and-families', '05-generative/02-engines-and-schema', '05-generative/04-motion-and-look-presets', '05-generative/05-hierarchy', '05-generative/06-generate-styles']],
    ['effects', 'Effects', 'paint-image', ['06-effects/']],
    ['parameters', 'Parameters and binding', 'settings-sliders', ['07-parameters-and-binding/']],
    ['motion', 'Motion', 'keyframe', ['08-motion/']],
    ['type-layers', 'Type layers', 'layer-text', ['09-type-layers/']],
    ['export', 'Export', 'export', ['10-export/']],
  ]],
  ['Shared', [
    ['overview', 'Overview', 'book-open', ['00-overview/', 'INDEX']],
    ['frame', 'Frame', 'frame', ['01-frame/']],
    ['construction', 'Construction', 'drafting-compass', ['16-construction/']],
    ['phone', 'Phone', 'mobile', ['17-phone/']],
    ['research', 'Research', 'history', ['18-research/']],
  ]],
]

const ROOT = '/docs/documentation/'
const bare = (s) => s.replace(/^\d+-/, '')
const unquote = (v) => (typeof v === 'string' ? v.replace(/^"(.*)"$/, '$1') : v)
export const usePart = (md) => md.split(/\n## Build notes\b/)[0]

export const ALL = Object.entries(RAW).map(([file, raw]) => {
  const parts = file.slice(ROOT.length).replace(/\.md$/, '').split('/')
  const name = parts.pop(), folder = parts[0] || ''
  const { fields, body } = splitFrontmatter(raw)
  const f = (k) => unquote(fields.find(([key]) => key === k)?.[1])
  const route = !folder ? '/docs/index' : name === 'INDEX' ? `/docs/${bare(folder)}` : `/docs/${bare(folder)}/${bare(name)}`
  /* the title is the page head's, so a leading `# Title` is not drawn twice */
  const text = usePart(body).replace(/^\s*# .*\n/, '')
  return { file, folder, name, route, title: f('title') || name, description: f('description') || '', body: text, isIndex: name === 'INDEX' }
})
const BY_FILE = Object.fromEntries(ALL.map((p) => [p.file, p]))

/* the groups, in SECTIONS' order; a folder's docs with its INDEX first, then by file name */
const key = (p) => p.file.slice(ROOT.length).replace(/\.md$/, '')
const inFolder = (folder) => ALL.filter((p) => p.folder === folder.slice(0, -1)).sort((a, b) => (b.isIndex - a.isIndex) || a.name.localeCompare(b.name))
export const GROUPS = SECTIONS.flatMap(([section, gs]) => gs.map(([slug, title, icon, docs]) => {
  const pages = docs.flatMap((d) => (d.endsWith('/') ? inFolder(d) : ALL.filter((p) => key(p) === d)))
  return { slug, section, icon, title, description: pages[0]?.description || '', pages }
})).filter((g) => g.pages.length)
export const RAIL = GROUPS.flatMap((g) => g.pages)
/* a doc's ```feature fence (plan 88 4.1, Names and icons): a screen by its address in the app's list of screens (SPACES,
 * the strip's own list), or a part of the File screen by its rail group here; name, icon and address read from there */
export function featureOf(id) {
  const s = SPACES.find((x) => x.value === id)
  if (s) return { label: s.label, icon: s.icon, address: `#${s.value}` }
  const g = GROUPS.find((x) => x.slug === id && x.section === 'File')
  return g ? { label: g.title, icon: g.icon, address: '#/editor' } : null
}
export const pageAt = (path) => ALL.find((p) => p.route === path.replace(/\/$/, ''))
export const groupOf = (page) => GROUPS.find((g) => g.pages.includes(page))

/* a link in a doc: a wikilink (`target.md#anchor`, from kol-markdown) or a markdown link to a .md file, relative to the
 * doc's folder, is the route of the doc it names; one outside docs/documentation (../operations) is not on the site: null */
export function resolve(url, from) {
  if (/^[a-z]+:/i.test(url) || url.startsWith('#')) return url
  const [path, hash] = url.replace(/\\$/, '').split('#')
  if (!/\.md$/.test(path)) return url
  const at = new URL(path, 'http://x' + from).pathname
  const page = BY_FILE[decodeURIComponent(at)]
  return page ? page.route + (hash ? '#' + hash : '') : null
}

/* ---------- for KOL's MarkdownBody (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.9) ---------- */

/* the doc as plain GFM: a wikilink is a link to its doc's route (its text alone when the doc is off the site), a
 * markdown link to a .md file the same, an embed the picture by its address */
const WIKI = /\[\[([^\]|\\]+)\\?(?:\|([^\]]*))?\]\]/g
export function sourceOf(page) {
  const link = (url, text) => { const to = resolve(url, page.file); return to === null ? text : `[${text}](${to})` }
  return page.body
    .replace(/!\[\[([^\]|\\]+)\\?(?:\|([^\]]*))?\]\]/g, (_, f, cap) => { const file = f.trim().split('/').pop(); return `![${cap || ''}](${PICTURES[file] || ''})` })
    .replace(WIKI, (_, t, text) => { const [p, h] = t.trim().split('#'); return link(`${/\.\w+$/.test(p) ? p : `${p}.md`}${h ? `#${h}` : ''}`, text || p.split('/').pop()) })
    .replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+\.md(?:#[^)\s]*)?)\)/g, (_, text, url) => link(url, text))
}
/* the right rail: the source's h1 to h3 outside its fences, each id as MarkdownBody makes it (`headingId`) */
export function headsOf(source, headingId) {
  let fence = false
  return source.split('\n').flatMap((l) => {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence
    const h = !fence && /^(#{1,3})\s+(.*)$/.exec(l.trim())
    if (!h) return []
    const label = h[2].replace(/`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|__|\*/g, '')
    return [{ id: headingId(label), label, level: Math.max(2, h[1].length) }]
  })
}
