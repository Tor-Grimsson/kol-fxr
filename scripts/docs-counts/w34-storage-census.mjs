// w34: counts every localStorage / sessionStorage key and IndexedDB database the code under src/ uses.
// usage: node _tmp/2026-11-29-plan74/notes/w34-storage-census.mjs [--check docs/documentation/03-files-and-accounts/<map doc>]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
const ROOT = process.cwd()
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(join(ROOT, 'src')).filter((f) => /\.(jsx?|mjs|tsx?)$/.test(f))
const keys = new Map(), unresolved = [], idb = new Map()
const add = (store, key, f, line) => { const k = `${store}\t${key}`; if (!keys.has(k)) keys.set(k, []); keys.get(k).push(`${relative(ROOT, f)}:${line}`) }
for (const f of files) {
  const t = readFileSync(f, 'utf8')
  const lineOf = (i) => t.slice(0, i).split('\n').length
  for (const m of t.matchAll(/\b(localStorage|sessionStorage)\s*\.\s*(?:getItem|setItem|removeItem)\(\s*([^,)]+)/g)) {
    const arg = m[2].trim()
    let lit = /^(['"`])([^'"`$]+)\1$/.exec(arg)?.[2]
    if (!lit && /^[\w$]+$/.test(arg)) lit = new RegExp(`(?:const|let|var)\\s+${arg}\\s*=\\s*(['"\`])([^'"\`$]+)\\1`).exec(t)?.[2]
    if (lit) add(m[1], lit, f, lineOf(m.index)); else unresolved.push(`${m[1]} ${arg}  ${relative(ROOT, f)}:${lineOf(m.index)}`)
  }
  for (const m of t.matchAll(/indexedDB\.open\(\s*([^,)]+)/g)) idb.set(m[1].trim(), `${relative(ROOT, f)}:${lineOf(m.index)}`)
}
// keys the call sites name through a variable another file defines (draftKey, OUTPUT_SNAPSHOT_KEY, workspace SAVED_KEY, firstVisit default)
const INDIRECT = [['localStorage', 'kol.editor.labs-draft', 'src/editor/labs/useLabsBoot.js:41'], ['localStorage', 'kolbox.editor.seeded', 'src/editor/app/draft.js:11'], ['localStorage', 'kol.editor.workspaces', 'src/editor/state/workspace.js:23']]
for (const [s, k, w] of INDIRECT) { const kk = `${s}\t${k}`; if (!keys.has(kk)) keys.set(kk, [w + ' (indirect)']) }
const out = { local: [], session: [] }
for (const [k, v] of keys) { const [s, key] = k.split('\t'); out[s === 'localStorage' ? 'local' : 'session'].push([key, v]) }
console.log('localStorage', out.local.length, 'sessionStorage', out.session.length, 'indexedDB opens', idb.size)
for (const s of ['local', 'session']) { console.log('--', s); for (const [k, v] of out[s].sort()) console.log(k, '  ', v.join(' ')) }
console.log('-- unresolved (name by variable)'); unresolved.forEach((u) => console.log(u))
console.log('-- indexedDB'); for (const [k, v] of idb) console.log(k, v)

// idb: the two databases by their DB constants
const dbs = files.flatMap((f) => { const x = readFileSync(f, 'utf8'); return /indexedDB\.open\(/.test(x) ? [...x.matchAll(/const DB\s*=\s*'([^']+)'/g)].map((m) => m[1]) : [] })
console.log('indexedDB databases', dbs.length, dbs.join(', '))
const ci = process.argv.indexOf('--check')
if (ci > 0) {
  const doc = readFileSync(process.argv[ci + 1], 'utf8')
  const rows = (store) => new Set([...doc.matchAll(new RegExp('^\\|\\s*`([^`]+)`\\s*\\|\\s*' + store + '\\s*\\|', 'gm'))].map((m) => m[1]))
  const dl = rows('localStorage'), ds = rows('sessionStorage')
  const cl = new Set(out.local.map((x) => x[0])), cs = new Set(out.session.map((x) => x[0]))
  const diff = (a, b) => [...a].filter((x) => !b.has(x))
  console.log('doc localStorage', dl.size, 'code', cl.size, 'missing in doc', diff(cl, dl), 'gone from code', diff(dl, cl))
  console.log('doc sessionStorage', ds.size, 'code', cs.size, 'missing in doc', diff(cs, ds), 'gone from code', diff(ds, cs))
  const dbRows = new Set([...doc.matchAll(/^\|\s*`(kol[^`]+)`\s*\|\s*`[a-z]+`\s*\|/gm)].map((m) => m[1]))
  console.log('doc indexedDB', dbRows.size, 'code', dbs.length, 'equal', dbs.length === dbRows.size && dbs.every((d) => dbRows.has(d)))
}
