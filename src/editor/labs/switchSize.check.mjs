// node src/editor/labs/switchSize.check.mjs: every Switch fxr places says its size, and on a desk that size is KOL's
// `xs` (plan 120 2.4). A phone keeps KOL's own, so a call reads `size={phone ? undefined : 'xs'}` or plain `size="xs"`.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
const bad = []
let n = 0
for (const f of readdirSync('src', { recursive: true }).filter((x) => x.endsWith('.jsx'))) {
  const text = readFileSync(join('src', f), 'utf8')
  /* a file that wraps KOL's Switch under the name (Type's rail) sets the size once, in the wrapper */
  const own = /\bconst Switch = /.test(text)
  for (const m of text.matchAll(/<(Kol)?Switch\b[\s\S]*?\/>/g)) {
    if (own && !m[1]) continue
    n++
    /* a switch drawn on a phone only says no size: KOL's own is the phone's */
    const phoneOnly = /if \(phone\) return[^\n]*$/.test(text.slice(0, m.index).split('\n').pop())
    if (!phoneOnly && !/\bsize=(?:"xs"|\{[^}]*'xs'[^}]*\})/.test(m[0])) bad.push(`src/${f}: ${m[0].slice(0, 90)}`)
  }
}
if (bad.length) { console.error(`${bad.length} of ${n} switches set no xs size:\n${bad.join('\n')}`); process.exit(1) }
console.log(`switch sizes ok: ${n} switches, each xs on a desk`)
