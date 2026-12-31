// node src/editor/labs/buttonVariants.check.mjs: a placed Button takes KOL's default (plan 120 2.8). Every `variant=`
// on a Button under src/editor/labs, src/pages and the Labs screen has its reason beside it (a comment that opens
// `variant <name>:`) and its row in the Labs doc's "Button variants" table. And no control there passes a `size` the
// Editor does not pass for the same control, but for the three named below.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
const DOC = 'docs/documentation/05-generative/07-labs.md'
const jsx = (d) => (statSync(d).isFile() ? [d] : readdirSync(d, { recursive: true }).map((f) => join(d, f))).filter((f) => f.endsWith('.jsx'))
const LABS = ['src/editor/labs', 'src/pages', 'src/editor/pages/Labs.jsx'].flatMap(jsx)
const EDITOR = ['src/editor/shell', 'src/editor/ui', 'src/editor/pages/Editor.jsx'].flatMap(jsx)
const doc = readFileSync(DOC, 'utf8')
const table = doc.slice(doc.indexOf('### Button variants')).split('\n## ')[0].split('\n').filter((l) => l.startsWith('| `'))
const bad = []
let buttons = 0, kept = 0
for (const f of LABS) {
  const lines = readFileSync(f, 'utf8').split('\n')
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/<Button\b(?:[^<>]|=>)*/g)) {
      buttons++
      const v = /\bvariant=(?:"([a-z]+)"|\{([^}]+)\})/.exec(m[0])
      if (!v) continue
      kept++
      const names = v[1] ? [v[1]] : [...v[2].matchAll(/'([a-z]+)'/g)].map((x) => x[1])
      const at = `${f}:${i + 1}`
      const near = `${lines[i - 2] ?? ''}\n${lines[i - 1] ?? ''}\n${line}`
      for (const n of names) {
        if (n === 'primary' || n === 'secondary' && !/ghost/.test(v[0])) bad.push(`${at}: variant ${n} is KOL's default or the old habit, drop it`)
        if (!new RegExp(`variant ${n}[^\\n]*:`).test(near)) bad.push(`${at}: variant ${n} has no reason beside it`)
        if (!table.some((row) => row.includes(f.split('/').pop()) && row.includes(`\`${n}\``))) bad.push(`${at}: variant ${n} has no row in ${DOC}`)
      }
    }
  })
}
/* sizes: what the Editor passes, by control */
const sizesOf = (files) => { const out = new Map(); for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/<([A-Z][A-Za-z]*)\b((?:[^<>]|=>)*?)\bsize=(?:"([a-z]+)"|\{[^}]*'([a-z]+)'[^}]*\})/g)) { const k = `${m[1]} ${m[3] ?? m[4]}`; out.set(k, [...(out.get(k) ?? []), f]) } return out }
const editor = sizesOf(EDITOR)
/* the Editor has no twin to copy the size from: the switch is xs on every desk (2.4), the response curve is the rail's
   one Bezier, the Effects or Generative chips are the rail head's (plan 115 4.2), the 3D mark is a Badge (plan 120 4.1) */
const OWN = new Set(['Switch xs', 'Bezier xs', 'TabsRow xs', 'Badge xs'])
for (const [k, files] of sizesOf(LABS)) if (!editor.has(k) && !OWN.has(k)) bad.push(`${files[0]}: ${k} is a size the Editor does not pass for that control`)
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log(`button variants ok: ${buttons} buttons, ${kept} keep a variant, each with its reason and its row`)
