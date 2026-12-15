/* node scripts/docs.check.mjs [folder] [--rule=<name>] [--json] [--root=<dir>]: the vault against the code (plan 74 1.2).
   Reads every .md under docs/ (or under the folder given, a folder inside docs/) and prints each finding as
   `file:line  rule  what`, grouped by file, then a count per rule and the total. Exits 1 on any finding.
   --rule=<name>  runs one rule (a name from RULES below, or one of the finding names a rule emits)
   --json         prints the findings as JSON instead
   --root=<dir>   the repo the vault and the code are read from (default this repo; a fixture points it elsewhere)
   The coverage rule runs only when the whole vault is checked. Plain node, no dependencies. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/* THE RULES: name, the findings it emits, what it holds */
const RULES = [
  ['dead-path', ['dead-path'], 'a backticked code path (src/ public/ scripts/ worker/ api/ functions/, or a root config file) exists; skips a record kept as written (status: archived, filename starting with an ISO date)'],
  ['links', ['broken-link', 'bare-link', 'one-way-related'], 'a wikilink or embed resolves, carries display text, and a same-folder related: link goes both ways'],
  ['frontmatter', ['frontmatter'], 'the five required keys, a known type and status, an ISO updated, closed-set tags with project/kol-fxr, H1 equals title, a playbook has ## N. sections'],
  ['structure', ['structure'], 'an INDEX.md in every folder of docs, contiguous numbering, no folder mixing subfolders and loose docs, kebab-case prefixed names'],
  ['coverage', ['coverage'], 'every route and app-strip tile is named in documentation/, every storage key is in the vault and every key the storage map lists is in src/'],
  ['retired-word', ['retired-word'], 'no retired name outside -research folders and History sections; no middot, emoji, or em or en dash as punctuation; skips a record kept as written (status: archived, filename starting with an ISO date)'],
]

/* THE FRAMEWORK'S CLOSED SETS (.kol/docs-framework/) */
const TYPES = ['index', 'reference', 'guide', 'playbook', 'plan', 'decisions', 'audit', 'narrative', 'log']
const STATUSES = ['draft', 'active', 'canonical', 'superseded', 'archived']
const TAG_TOPS = ['project', 'domain', 'audience', 'provider', 'integration', 'pattern', 'brand', 'editor', 'archive', 'framework']
const REQUIRED = ['title', 'type', 'status', 'updated', 'tags']
const CODE_DIRS = ['src', 'public', 'scripts', 'worker', 'api', 'functions']
const ROOT_CONFIG = /^(package\.json|index\.html|vercel\.json|pnpm-(lock|workspace)\.yaml|wrangler\.(toml|jsonc?)|[\w.-]+\.config\.[cm]?[jt]s|[jt]sconfig\.json|\.gitignore|\.npmrc|\.nvmrc)$/
const META_NAMES = /^(INDEX|README|HANDOFF|CHANGELOG|LICENSE)\.md$/
const RETIRED = [/\bMobileView\b/, /\bMobileOverlay\b/, /@kolkrabbi\/kol-tuner\b/, /\bLogoSystem\b/, /\bLogoTuner\b/, /\b11 layer types\b/, /published `@kolkrabbi\/design-editor`/]
const RETIRED_PROSE = [/\bthe DS\b/, / DS /]
const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u

/* ARGUMENTS */
const args = process.argv.slice(2)
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')
const ROOT = resolve(flag('root') ?? join(dirname(fileURLToPath(import.meta.url)), '..'))
const VAULT = join(ROOT, 'docs')
const asJson = args.includes('--json')
const only = flag('rule')
const folderArg = args.find((a) => !a.startsWith('--'))
const SCOPE = folderArg ? [resolve(ROOT, folderArg), resolve(VAULT, folderArg)].find((p) => existsSync(p)) : VAULT
if (!SCOPE || !(SCOPE + sep).startsWith(VAULT + sep) && SCOPE !== VAULT) { console.error(`docs: ${folderArg} is not a folder inside ${relative(process.cwd(), VAULT) || 'docs'}/`); process.exit(2) }
if (only && !RULES.some(([name, emits]) => name === only || emits.includes(only))) { console.error(`docs: no rule ${only} (rules: ${RULES.map(([n, e]) => [n, ...e.filter((x) => x !== n)].join(', ')).join(', ')})`); process.exit(2) }
const WHOLE = SCOPE === VAULT

/* READING: every folder and doc under a dir (dot folders skipped), and one doc split into its parts */
const SKIP_DIR = (name) => name.startsWith('.') || name === 'node_modules'
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (SKIP_DIR(e.name) ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const dirsUnder = (dir) => [dir, ...readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !SKIP_DIR(e.name)).flatMap((e) => dirsUnder(join(dir, e.name)))]
const vaultFiles = walk(VAULT)
const docs = walk(SCOPE).filter((f) => f.endsWith('.md'))
const rel = (f) => relative(ROOT, f).split(sep).join('/')

const cache = new Map()
function read(file) {
  if (cache.has(file)) return cache.get(file)
  const lines = readFileSync(file, 'utf8').split('\n')
  /* each line: its text, whether it sits in frontmatter or a fenced block, its prose (inline code blanked), the heading above */
  const out = { file, lines: [], fm: {}, fmLine: {}, headings: [], h1: null }
  let fmEnd = lines[0] === '---' ? lines.indexOf('---', 1) : -1
  let fence = null, heading = '', historyLevel = 0, key = null
  lines.forEach((text, i) => {
    const inFm = fmEnd > 0 && i <= fmEnd
    if (inFm && i > 0 && i < fmEnd) {
      const kv = /^([\w-]+):\s*(.*)$/.exec(text)
      const item = /^\s+-\s+(.*)$/.exec(text)
      if (kv) { key = kv[1]; out.fmLine[key] = i + 1; out.fm[key] = kv[2] === '' ? [] : kv[2].startsWith('[') ? kv[2].slice(1, -1).split(',').map(unquote).filter(Boolean) : unquote(kv[2]) }
      else if (item && key && Array.isArray(out.fm[key])) out.fm[key].push(unquote(item[1]))
    }
    const fenceMark = /^\s*(```|~~~)/.exec(text)
    const inFence = !inFm && (fence !== null || !!fenceMark)
    if (!inFm && fenceMark) fence = fence === null ? fenceMark[1] : fence === fenceMark[1] ? null : fence
    const h = !inFm && !inFence ? /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(text) : null
    if (h) {
      heading = h[2]; out.headings.push(h[2])
      if (h[1].length === 1 && out.h1 === null) out.h1 = { text: h[2], line: i + 1 }
      if (historyLevel && h[1].length <= historyLevel) historyLevel = 0
      if (/^history\b/i.test(h[2])) historyLevel = h[1].length
    }
    out.lines.push({ n: i + 1, text, inFm, fmKey: inFm ? key : null, inFence, prose: text.replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length)), heading, inHistory: historyLevel > 0 && !h })
  })
  cache.set(file, out)
  return out
}
const unquote = (s) => s.trim().replace(/^(['"])(.*)\1$/, '$2')

/* FINDINGS */
const findings = []
const add = (rule, file, line, what) => findings.push({ file: rel(file) + (file.endsWith(sep) ? '/' : ''), line, rule, what })

/* WIKILINKS: [[target|display]] and ![[asset]], their target resolved to a file (null when it does not) */
const LINK = /(!?)\[\[([^\]\n]+)\]\]/g
function parseLink(raw) {
  const [target, ...display] = raw.replace(/\\\|/g, '|').split('|')
  const [path, anchor] = target.split('#')
  return { path: path.trim(), anchor: anchor?.trim(), display: display.join('|').trim() }
}
const assetsByName = new Map(vaultFiles.filter((f) => /[\\/]_(assets|files)[\\/]/.test(f)).map((f) => [basename(f), f]))
function resolveLink(from, { path }, embed) {
  if (!path) return from
  const near = [join(dirname(from), path), join(dirname(from), `${path}.md`)].find((p) => existsSync(p) && statSync(p).isFile())
  if (near) return near
  if (embed || /\.(?!md$)\w+$/.test(path)) return assetsByName.get(basename(path)) ?? null
  return null
}
const linksIn = (doc) => doc.lines.filter((l) => !l.inFence).flatMap((l) => [...l.text.replace(/`[^`\n]*`/g, '').matchAll(LINK)].map((m) => ({ line: l.n, embed: m[1] === '!', raw: m[2], ...parseLink(m[2]) })))

/* a record kept as written: status archived and a filename that starts with an ISO date. Its code paths and words are the day's own */
const keptAsWritten = (doc) => doc.fm.status === 'archived' && /^\d{4}-\d{2}-\d{2}/.test(basename(doc.file))

/* 1, dead-path */
function deadPath(doc) {
  if (keptAsWritten(doc)) return
  for (const l of doc.lines) {
    if (l.inFence) continue
    /* a backticked span, and in frontmatter also an item of the `sources:` list (a code path cited without backticks) */
    const spans = [...l.text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1])
    if (l.fmKey === 'sources' && /^\s+-\s/.test(l.text)) spans.push(unquote(l.text.replace(/^\s+-\s+/, '')))
    for (const span of spans) {
      const token = span.trim().split(/\s+/)[0]
      const isCode = CODE_DIRS.some((d) => token.startsWith(`${d}/`))
      if (!isCode && !ROOT_CONFIG.test(token)) continue
      const path = token.replace(/<[^>]+>/g, '*').replace(/[#?].*$/, '').replace(/:\d+(-\d+)?$/, '').replace(/[.,;:)]+$/, '')
      /* a root config also counts where a package root inside the repo carries its own (api/wrangler.toml) */
      const homes = isCode ? [ROOT] : [ROOT, ...CODE_DIRS.map((d) => join(ROOT, d))]
      if (!homes.some((home) => pathExists(home, path))) add('dead-path', doc.file, l.n, `\`${token}\` does not exist`)
    }
  }
}
function pathExists(home, path) {
  const expanded = expandBraces(path)
  return expanded.some((p) => {
    if (!p.includes('*')) return existsSync(join(home, p))
    const fixed = p.slice(0, p.indexOf('*')).replace(/[^/]*$/, '')
    if (!existsSync(join(home, fixed))) return false
    const re = new RegExp(`^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*')}/?$`)
    return walk(join(home, fixed)).concat(dirsUnder(join(home, fixed))).some((f) => re.test(relative(home, f).split(sep).join('/')) || re.test(`${relative(home, f).split(sep).join('/')}/`))
  })
}
const expandBraces = (p) => { const m = /\{([^{}]+)\}/.exec(p); return m ? m[1].split(',').flatMap((alt) => expandBraces(p.replace(m[0], alt))) : [p] }

/* 2, links: broken-link, bare-link, one-way-related */
function links(doc) {
  for (const link of linksIn(doc)) {
    const target = resolveLink(doc.file, link, link.embed)
    if (!target) {
      /* Obsidian would still find a unique file whose path ends with the target; said, so the fix is a relative path */
      const byPath = !link.embed && link.path && vaultFiles.filter((f) => f.endsWith(`${sep}${link.path}.md`) || f.endsWith(`${sep}${link.path}`))
      add('broken-link', doc.file, link.line, `[[${link.raw}]] resolves to no file relative to this doc${byPath?.length === 1 ? ` (Obsidian finds ${rel(byPath[0])} by path; write it relative)` : ''}`)
      continue
    }
    if (link.anchor && target.endsWith('.md') && !read(target).headings.includes(link.anchor)) add('broken-link', doc.file, link.line, `[[${link.raw}]] has no heading "${link.anchor}" in ${rel(target)}`)
    if (!link.embed && !link.display) add('bare-link', doc.file, link.line, `[[${link.raw}]] has no display text`)
  }
  for (const raw of relatedOf(doc)) {
    const target = resolveLink(doc.file, parseLink(raw), false)
    if (!target || target === doc.file || dirname(target) !== dirname(doc.file) || !target.endsWith('.md')) continue
    const back = relatedOf(read(target)).some((r) => resolveLink(target, parseLink(r), false) === doc.file)
    if (!back) add('one-way-related', doc.file, doc.fmLine.related, `related: lists ${basename(target)}, which does not list ${basename(doc.file)} back`)
  }
}
const relatedOf = (doc) => (Array.isArray(doc.fm.related) ? doc.fm.related : []).flatMap((r) => [...r.matchAll(LINK)].map((m) => m[2]))

/* 3, frontmatter */
function frontmatter(doc) {
  const { fm, fmLine } = doc
  const at = (key) => fmLine[key] ?? 1
  if (!Object.keys(fmLine).length) return add('frontmatter', doc.file, 1, 'no frontmatter')
  for (const key of REQUIRED) if (!(key in fm)) add('frontmatter', doc.file, 1, `no \`${key}\``)
  if ('type' in fm && !TYPES.includes(fm.type)) add('frontmatter', doc.file, at('type'), `type \`${fm.type}\` is not one of the 9 archetypes`)
  if ('status' in fm && !STATUSES.includes(fm.status)) add('frontmatter', doc.file, at('status'), `status \`${fm.status}\` is not one of ${STATUSES.join(', ')}`)
  if ('updated' in fm && !(/^\d{4}-\d{2}-\d{2}$/.test(fm.updated) && !Number.isNaN(Date.parse(fm.updated)))) add('frontmatter', doc.file, at('updated'), `updated \`${fm.updated}\` is not an ISO date`)
  if ('tags' in fm) {
    if (!Array.isArray(fm.tags) || !fm.tags.length) add('frontmatter', doc.file, at('tags'), 'tags is not a list')
    else {
      for (const tag of fm.tags) if (!TAG_TOPS.includes(tag.split('/')[0])) add('frontmatter', doc.file, at('tags'), `tag \`${tag}\` is outside the closed set`)
      if (!fm.tags.includes('project/kol-fxr')) add('frontmatter', doc.file, at('tags'), 'tags lack `project/kol-fxr`')
    }
  }
  if (typeof fm.title === 'string') {
    const h1 = doc.h1?.text
    if (!h1) add('frontmatter', doc.file, at('title'), 'no H1')
    else if (h1 !== fm.title && !(h1.startsWith(fm.title) && /^[\s:,(]/.test(h1.slice(fm.title.length)))) add('frontmatter', doc.file, doc.h1.line, `H1 "${h1}" is not the title "${fm.title}"`)
  }
  if (fm.type === 'playbook' && !doc.lines.some((l) => !l.inFence && /^## \d+\.\s/.test(l.text))) add('frontmatter', doc.file, at('type'), 'a playbook with no numbered `## N.` sections')
}

/* 4, structure (per folder, once a run) */
function structure() {
  const KEBAB = /^(\d{2}|\d{4}-\d{2}-\d{2})-[a-z0-9]+(-[a-z0-9]+)*$/
  for (const dir of dirsUnder(SCOPE)) {
    if (/^_(assets|files)$/.test(basename(dir)) || /[\\/]_(assets|files)[\\/]/.test(dir)) continue
    const entries = readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIP_DIR(e.name))
    const subdirs = entries.filter((e) => e.isDirectory() && !/^_(assets|files)$/.test(e.name)).map((e) => e.name)
    const mds = entries.filter((e) => e.isFile() && e.name.endsWith('.md')).map((e) => e.name)
    const holdsDocs = walk(dir).some((f) => f.endsWith('.md'))
    const at = `${dir}${sep}`
    if (holdsDocs && !mds.includes('INDEX.md')) add('structure', at, 1, `${rel(dir)}/ holds docs and has no INDEX.md`)
    const loose = mds.filter((n) => n !== 'INDEX.md')
    if (subdirs.length && loose.length) add('structure', at, 1, `${rel(dir)}/ mixes subfolders (${subdirs.join(', ')}) and loose docs (${loose.join(', ')})`)
    for (const n of subdirs) if (dir !== VAULT && !KEBAB.test(n)) add('structure', at, 1, `folder \`${n}\` is not kebab-case with an NN- or date prefix`)
    for (const n of loose) if (!META_NAMES.test(n) && !KEBAB.test(n.replace(/\.md$/, ''))) add('structure', join(dir, n), 1, `filename \`${n}\` is not kebab-case with an NN- or date prefix`)
    /* folders and files share one sequence (a folder holds one kind or the other; a mixed one is flagged above) */
    for (const [what, names] of [['entry', [...subdirs, ...loose]]]) {
      const nums = names.filter((n) => /^\d{2}-/.test(n)).map((n) => Number(n.slice(0, 2)))
      if (!nums.length) continue
      const seen = new Set()
      for (const x of nums) { if (seen.has(x)) add('structure', at, 1, `two ${what}s numbered ${String(x).padStart(2, '0')} in ${rel(dir)}/`); seen.add(x) }
      const start = Math.min(...nums)
      if (start > 1) add('structure', at, 1, `${what} numbering in ${rel(dir)}/ starts at ${String(start).padStart(2, '0')}, not 00 or 01`)
      for (let x = start; x <= Math.max(...nums); x++) if (!seen.has(x)) add('structure', at, 1, `${what} numbering in ${rel(dir)}/ skips ${String(x).padStart(2, '0')}`)
    }
  }
}

/* 5, coverage (whole vault only) */
function coverage() {
  const app = join(ROOT, 'src/App.jsx'), kolbox = join(ROOT, 'src/editor/KolboxView.jsx')
  const documentation = walk(join(VAULT, 'documentation')).filter((f) => f.endsWith('.md')).map(read)
  const docText = documentation.flatMap((d) => d.lines.map((l) => l.text)).join('\n')
  const tableCells = new Set(documentation.flatMap((d) => d.lines.filter((l) => /^\s*\|/.test(l.text)).flatMap((l) => l.text.split('|').map((c) => c.replace(/[*`_]/g, '').trim()))))
  const lineOf = (file, needle) => readFileSync(file, 'utf8').split('\n').findIndex((t) => t.includes(needle)) + 1
  if (existsSync(app)) {
    const text = readFileSync(app, 'utf8')
    const pages = /const PAGES = \{([^\n]*)\}/.exec(text)?.[1] ?? ''
    const old = /const OLD_PATHS = \[([^\]]*)\]/.exec(text)?.[1] ?? ''
    const routes = new Set([...pages.matchAll(/'(\/[\w-]+)'\s*:/g), ...old.matchAll(/'(\/[\w-]+)'/g)].map((m) => m[1]))
    for (const r of routes) if (!docText.includes(`#${r}`)) add('coverage', app, lineOf(app, `'${r}'`), `route \`#${r}\` is named nowhere in docs/documentation/`)
  }
  if (existsSync(kolbox)) {
    const text = readFileSync(kolbox, 'utf8')
    const strip = /const SPACES = \[([\s\S]*?)\n\]/.exec(text)?.[1] ?? ''
    for (const [, value, label] of strip.matchAll(/value: '([^']+)'[^}]*label: '([^']+)'/g)) {
      if (!docText.includes(`#${value}`) && !tableCells.has(label)) add('coverage', kolbox, lineOf(kolbox, `label: '${label}'`), `tile ${label} (\`#${value}\`) is in no table and its route is named nowhere in docs/documentation/`)
    }
  }
  /* the code's keys: literal or a same-file string constant, in a getItem / setItem / removeItem call */
  const srcFiles = existsSync(join(ROOT, 'src')) ? walk(join(ROOT, 'src')).filter((f) => /\.(jsx?|mjs|tsx?)$/.test(f)) : []
  const codeKeys = new Map()
  for (const file of srcFiles) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/\b(localStorage|sessionStorage)\s*\.\s*(?:getItem|setItem|removeItem)\(\s*([^,)]+)/g)) {
      const arg = m[2].trim()
      const literal = /^(['"`])([^'"`$]+)\1$/.exec(arg)?.[2] ?? new RegExp(`(?:const|let|var)\\s+${arg.replace(/[^\w$]/g, '')}\\s*=\\s*(['"\`])([^'"\`$]+)\\1`).exec(/^[\w$]+$/.test(arg) ? text : '')?.[2]
      if (literal && !codeKeys.has(literal)) codeKeys.set(literal, { file, line: text.slice(0, m.index).split('\n').length, store: m[1] })
    }
  }
  const vaultText = vaultFiles.filter((f) => f.endsWith('.md')).map((f) => readFileSync(f, 'utf8')).join('\n')
  for (const [key, { file, line, store }] of codeKeys) if (!vaultText.includes(key)) add('coverage', file, line, `${store} key \`${key}\` appears nowhere in the vault`)
  /* the vault's storage map: a table under a title or heading that says storage; its localStorage / sessionStorage rows */
  /* a key the map lists may be written by a KOL part fxr runs (ARCHITECTURE §2: the DS owns the UI), so its sources count */
  const kolDir = join(ROOT, 'node_modules', '@kolkrabbi')
  const kolFiles = existsSync(kolDir) ? readdirSync(kolDir).map((p) => join(kolDir, p, 'src')).filter((d) => existsSync(d)).flatMap(walk).filter((f) => /\.(jsx?|mjs|tsx?)$/.test(f)) : []
  const srcText = [...srcFiles, ...kolFiles].map((f) => readFileSync(f, 'utf8')).join('\n')
  for (const doc of vaultFiles.filter((f) => f.endsWith('.md')).map(read)) {
    let keyCol = 1
    for (const l of doc.lines) {
      if (l.inFence || !/^\s*\|/.test(l.text) || !(/storage/i.test(doc.fm.title ?? '') || /storage/i.test(l.heading))) continue
      const cells = l.text.split(/(?<!\\)\|/).slice(1, -1)
      if (cells.some((c) => /^\s*key\s*$/i.test(c))) { keyCol = cells.findIndex((c) => /^\s*key\s*$/i.test(c)); continue }
      if (!/\b(local|session)Storage\b/.test(l.text)) continue
      for (const [, key] of (cells[keyCol] ?? '').matchAll(/`([^`]+)`/g)) if (!srcText.includes(key)) add('coverage', doc.file, l.n, `storage map lists \`${key}\`, which is in no file under src/`)
    }
  }
}

/* 6, retired-word */
function retiredWord(doc) {
  if (keptAsWritten(doc)) return
  const archived = rel(doc.file).split('/').slice(0, -1).some((d) => d.endsWith('-research'))
  for (const l of doc.lines) {
    if (l.text.includes('\u00B7')) add('retired-word', doc.file, l.n, 'a middot')
    if (EMOJI.test(l.text)) add('retired-word', doc.file, l.n, `an emoji (${l.text.match(new RegExp(EMOJI.source, 'gu')).join(' ')})`)
    if (!l.inFm && !l.inFence) {
      const em = (l.prose.match(/\u2014/g) ?? []).length
      const en = (l.prose.match(/(?<![\p{L}\p{N}])\u2013|\u2013(?![\p{L}\p{N}])/gu) ?? []).length
      if (em) add('retired-word', doc.file, l.n, `an em dash as punctuation${em > 1 ? ` (${em})` : ''}`)
      if (en) add('retired-word', doc.file, l.n, `an en dash as punctuation${en > 1 ? ` (${en})` : ''}`)
    }
    if (archived || l.inHistory || l.inFence) continue
    for (const re of RETIRED) if (re.test(l.text)) add('retired-word', doc.file, l.n, `retired: ${re.source.replace(/\\b|\\/g, '')}`)
    if (!l.inFm && RETIRED_PROSE.some((re) => re.test(l.prose))) add('retired-word', doc.file, l.n, `"DS" as the design system's name (it is KOL)`)
  }
}

/* RUN */
const wants = (name) => !only || RULES.find(([n]) => n === name)[1].concat(name).includes(only)
for (const doc of docs.map(read)) {
  if (wants('dead-path')) deadPath(doc)
  if (wants('links')) links(doc)
  if (wants('frontmatter')) frontmatter(doc)
  if (wants('retired-word')) retiredWord(doc)
}
if (wants('structure')) structure()
if (wants('coverage') && WHOLE) coverage()
const shown = only ? findings.filter((f) => f.rule === only || RULES.find(([n]) => n === only)?.[1].includes(f.rule)) : findings
shown.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)

if (asJson) { console.log(JSON.stringify(shown, null, 2)); process.exit(shown.length ? 1 : 0) }
const scope = rel(SCOPE) || 'docs'
if (!shown.length) { console.log(`docs: ok, ${docs.length} docs in ${scope}/${only ? ` (${only})` : ''}${!WHOLE && wants('coverage') ? ', coverage skipped (runs on the whole vault only)' : ''}`); process.exit(0) }
let last = null
for (const f of shown) {
  if (f.file !== last) { if (last !== null) console.log(''); last = f.file }
  console.log(`${f.file}:${f.line}  ${f.rule}  ${f.what}`)
}
const counts = {}
for (const f of shown) counts[f.rule] = (counts[f.rule] ?? 0) + 1
console.log(`\ndocs: ${docs.length} docs in ${scope}/${!WHOLE && wants('coverage') ? ', coverage skipped (runs on the whole vault only)' : ''}`)
for (const [rule, n] of Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))) console.log(`  ${rule}  ${n}`)
console.log(`  total  ${shown.length}`)
process.exit(1)
