/* pnpm checks: every *.check.mjs under src/, each in its own node, four at a time. All of them run. One that fails is run
   again alone (some hold a time limit, which the others running beside it can break); what still fails is printed with
   its output, and the exit is 1 (plan 105 5.1: it used to stop at the first failure and hide the rest). */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { spawn } from 'node:child_process'

const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.check.mjs')).sort().map((f) => join('src', f))
const run = (f) => new Promise((done) => {
  let out = ''
  const p = spawn('node', [f])
  p.stdout.on('data', (d) => { out += d }); p.stderr.on('data', (d) => { out += d })
  p.on('close', (code) => done({ f, code, out }))
})
const queue = [...files], again = [], failed = []
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const r = await run(queue.shift()); if (r.code) again.push(r.f) } }))
for (const f of again.sort()) { const r = await run(f); if (r.code) failed.push(r) }
for (const { f, out } of failed) console.log(`FAIL ${f}\n${out.split('\n').filter((l) => !/^\s+at /.test(l)).slice(0, 14).join('\n')}\n`)
console.log(failed.length ? `${failed.length} of ${files.length} checks failed` : `all ${files.length} checks green`)
process.exit(failed.length ? 1 : 0)
