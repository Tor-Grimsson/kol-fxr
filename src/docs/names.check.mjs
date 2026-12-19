/* plan 88 § 4.1 — the Names and icons doc against the app. `node src/docs/names.check.mjs`.
 * Every screen in SPACES has one ```feature fence naming its address, under a heading that is its label; the File
 * screen's six parts have theirs, under their rail group's title; every feature block has a lingo table of 3 words or
 * more; the reader draws a fence from SPACES (so the name, icon and address on the page are the strip's), and every
 * icon it draws is one your icons ship, as the strip's IconLoader resolves it. */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { SPACES } from '../editor/nav/spaces.js'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const md = read('../../docs/documentation/00-overview/02-names-and-icons.md')
const content = read('./content.js'), page = read('./DocsPage.jsx')

/* the blocks: a ### heading, then its body up to the next heading */
const parts = md.split(/\n(?=#{2,3} )/).filter((b) => b.startsWith('### ')).map((b) => ({
  heading: b.slice(4, b.indexOf('\n')).trim(),
  feature: /```feature\n(.+)\n```/.exec(b)?.[1].trim(),
  lingo: (/\| Word \| What it means \|\n\|---\|---\|\n((?:\|.*\|\n?)+)/.exec(b)?.[1] ?? '').trim().split('\n').filter(Boolean).length,
}))
const byFeature = Object.groupBy(parts.filter((p) => p.feature), (p) => p.feature)

for (const s of SPACES) {
  assert.equal(byFeature[s.value]?.length, 1, `${s.value}: one feature block`)
  assert.equal(byFeature[s.value][0].heading, s.label, `${s.value}: the heading is the strip's label`)
}
/* the File screen's parts, by their rail group in content.js: [slug, title, icon, …] */
const PARTS = ['generative', 'effects', 'parameters', 'motion', 'type-layers', 'export']
for (const id of PARTS) {
  const title = new RegExp(`\\['${id}', '([^']+)', '([^']+)'`).exec(content)?.[1]
  assert.ok(title, `${id}: a rail group in content.js`)
  assert.equal(byFeature[id]?.length, 1, `${id}: one feature block`)
  assert.equal(byFeature[id][0].heading, title, `${id}: the heading is the rail group's title`)
}
const features = parts.filter((p) => p.feature)
assert.equal(features.length, SPACES.length + PARTS.length, 'no feature block beyond the screens and the parts')
for (const p of features) assert.ok(p.lingo >= 3, `${p.heading}: a lingo table of 3 words or more (${p.lingo})`)

/* the reader: a feature fence is drawn by featureOf, which reads SPACES */
assert.match(content, /import \{ SPACES \} from '\.\.\/editor\/nav\/spaces\.js'/, 'content.js reads SPACES')
assert.match(page, /featureOf=\{featureOf\}/, "the page hands KOL's reader featureOf, which draws a feature fence")

/* every icon drawn is one your icons ship (a file of a set, or an alias of one), as IconLoader resolves it */
const icons = new URL('../../node_modules/@kolkrabbi/kol-icons/src/', import.meta.url)
const walk = (u) => readdirSync(u, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(`${e.name}/`, u)) : [e.name]))
const names = new Set(walk(icons).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)))
const aliases = JSON.parse(readFileSync(new URL('aliases.json', icons), 'utf8'))
const drawn = [...SPACES.map((s) => s.icon), ...PARTS.map((id) => new RegExp(`\\['${id}', '[^']+', '([^']+)'`).exec(content)[1])]
for (const i of drawn) assert.ok(names.has(i) || names.has(aliases[i]), `icon ${i} is one of your icons`)

console.log(`names.check: ok — ${SPACES.length} screens and ${PARTS.length} parts, each with its label, icon and a lingo table`)
