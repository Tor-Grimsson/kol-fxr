/* pnpm checks: the *.check.mjs under src/ whose files changed since each last passed, each in its own node, four at a
   time. One that fails is run again alone (some hold a time limit, which the others running beside it can break); what
   still fails is printed with its output, and the exit is 1.
     pnpm checks            what changed          pnpm checks --list    what would run, and nothing runs
     pnpm checks morph      by a word in its path  pnpm checks --all     everything (his to ask for)
   A check covers what it imports, as far as the imports go, the files it names, the folders they load whole, all of src/ when the check lists folders, and
   the version of each package it reaches. One with no record on this machine is recorded as it stands and not run. */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'

const STAMP = 'node_modules/.cache/fxr-checks.json'
const args = process.argv.slice(2), all = args.includes('--all'), words = args.filter((a) => !a.startsWith('--'))
const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.check.mjs')).sort().map((f) => join('src', f))

const isFile = (p) => existsSync(p) && statSync(p).isFile()
const asFile = (p) => [p, `${p}.js`, `${p}.jsx`, `${p}.mjs`, `${p}/index.js`, `${p}/index.jsx`].find(isFile)
const text = new Map(), links = new Map(), hashes = new Map(), versions = new Map()
const read = (f) => text.get(f) ?? text.set(f, readFileSync(f, 'utf8')).get(f)
const hashOf = (f) => hashes.get(f) ?? hashes.set(f, createHash('sha1').update(readFileSync(f)).digest('hex')).get(f)
const version = (name) => {
  if (!versions.has(name)) { const f = `node_modules/${name}/package.json`; versions.set(name, isFile(f) ? JSON.parse(readFileSync(f, 'utf8')).version : null) }
  return versions.get(name)
}
const linksOf = (f) => {
  if (links.has(f)) return links.get(f)
  const out = { files: new Set(), packages: new Set() }
  links.set(f, out)
  if (!/\.(jsx?|mjs)$/.test(f)) return out
  const check = f.endsWith('.check.mjs')
  const found = check ? read(f).matchAll(/['"`]([^'"`\n]+)['"`]/g) : read(f).matchAll(/(?:from\s*|import\s*\(?\s*)['"]([^'"\n]+)['"]/g)
  for (const [, at] of found) {
    if (/^\.\.?\//.test(at)) { const p = asFile(resolve(dirname(f), at)) ?? (check && asFile(resolve(at))); if (p) out.files.add(p); continue }
    const own = check && /^\/?(src|scripts|docs|public)\//.test(at) && asFile(resolve(at.replace(/^\//, '')))
    if (own) { out.files.add(own); continue }
    const name = at.match(/^(@[\w-]+\/[\w.-]+|[\w-][\w.-]*)(\/|$)/)?.[1]
    if (name && !at.includes(' ') && version(name)) out.packages.add(name)
  }
  for (const [, at] of read(f).matchAll(/import\.meta\.glob\(\s*\[?\s*['"]([^'"*]+)/g)) {
    const folder = at.startsWith('/') ? resolve(at.slice(1)) : resolve(dirname(f), at)
    if (existsSync(folder) && statSync(folder).isDirectory()) for (const x of readdirSync(folder, { recursive: true })) if (isFile(join(folder, x))) out.files.add(join(folder, x))
  }
  return out
}
const everything = () => readdirSync('src', { recursive: true }).map((f) => join('src', f)).filter(isFile).sort()
const stateOf = (check) => {
  const seen = new Set([resolve(check)]), packages = new Set()
  for (const f of seen) { const l = linksOf(f); l.files.forEach((x) => seen.add(x)); l.packages.forEach((x) => packages.add(x)) }
  if (/readdirSync/.test(read(resolve(check)))) everything().forEach((f) => seen.add(resolve(f)))
  const hash = createHash('sha1')
  for (const f of [...seen].sort()) hash.update(hashOf(f))
  for (const p of [...packages].sort()) hash.update(`${p}@${version(p)}`)
  return hash.digest('hex')
}

const kept = existsSync(STAMP) ? JSON.parse(readFileSync(STAMP, 'utf8')) : {}
const now = Object.fromEntries(files.map((f) => [f, stateOf(f)]))
const keep = () => { mkdirSync(dirname(STAMP), { recursive: true }); writeFileSync(STAMP, JSON.stringify(kept, null, 1)) }
const due = words.length ? files.filter((f) => words.some((w) => f.includes(w))) : files.filter((f) => all || (kept[f] && kept[f] !== now[f]))
if (words.length && !due.length) { console.error(`no check with ${words.join(' or ')} in its path`); process.exit(1) }
if (args.includes('--list')) { console.log(due.length ? `would run ${due.length} of ${files.length}:\n${due.join('\n')}` : 'nothing to run'); process.exit(0) }
const fresh = all || words.length ? [] : files.filter((f) => !kept[f])
fresh.forEach((f) => { kept[f] = now[f] })
if (fresh.length) { keep(); console.log(`no record here yet, recorded and NOT run: ${fresh.length} checks`) }
if (!due.length) { console.log('pnpm checks: nothing a check covers has changed since it last passed'); process.exit(0) }

const run = (f) => new Promise((done) => {
  let out = ''
  const p = spawn('node', [f])
  p.stdout.on('data', (d) => { out += d }); p.stderr.on('data', (d) => { out += d })
  p.on('close', (code) => { if (!code) kept[f] = now[f]; done({ f, code, out }) })
})
const queue = [...due], again = [], failed = []
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const r = await run(queue.shift()); if (r.code) again.push(r.f) } }))
for (const f of again.sort()) { const r = await run(f); if (r.code) failed.push(r) }
keep()
for (const { f, out } of failed) console.log(`FAIL ${f}\n${out.split('\n').filter((l) => !/^\s+at /.test(l)).slice(0, 14).join('\n')}\n`)
console.log(failed.length ? `${failed.length} of ${due.length} checks failed` : `all ${due.length} checks green, ${files.length - due.length} not needed`)
process.exit(failed.length ? 1 : 0)
