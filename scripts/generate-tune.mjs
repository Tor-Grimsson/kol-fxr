#!/usr/bin/env node
/* plan 52 — fit a Generate preset's numbers to its reference by hill-climbing.
 *
 *   node scripts/generate-tune.mjs <presetId> [key …] [--iter 400] [--scale 4]
 *
 * Rasterises the marks in-process (scanline fill, 1/scale size) and scores agreement against the
 * reference at the same size. Varies only numeric params — the keys named, or every numeric key the
 * preset sets except the style's look (`hold` on the style: fill, hairline …). Bounds come from the
 * style's schema. Prints the best params; `--write` puts them into presets.js. generate-match.mjs is
 * the score of record. */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderGenerate, paramsFor, schemaFor, styleById } from '../src/generate/index.js'
import { PRESETS } from '../src/generate/presets.js'
import { raster } from '../src/generate/raster.js'
import { registerAll } from './generate-fonts.mjs'
registerAll()

const REFS = process.env.STYLESET ?? '/Users/kolkrabbi/dev/bucket-proxy/kol-media-print-active/web/styleset'
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args.splice(i, 2)[1]) : d }
const WRITE = args.includes('--write') && args.splice(args.indexOf('--write'), 1)
const ITER = opt('--iter', 400), SC = opt('--scale', 4)
const [id, ...keys] = args
const pr = PRESETS.find((x) => x.id === id)
if (!pr) { console.error(`no preset ${id}`); process.exit(1) }
const [W, H] = pr.size
const w = Math.round(W / SC), h = Math.round(H / SC)
const ref = execFileSync('magick', [join(REFS, `${pr.ref}.png`), '-resize', `${w}x${h}!`, '-colorspace', 'gray', '-threshold', '50%', '-depth', '8', 'gray:-'], { maxBuffer: 1 << 26 })

const score = (p) => {
  const b = raster(renderGenerate(p, W, H), w, h, SC)
  /* agreement, minus a penalty for drawing more or less white than the reference: plain agreement alone
     is won by drawing nothing on a mostly-black sheet (slipstream fell to 138 dots at 93 %); balanced
     accuracy alone floods it (interference at 10× the white). |ln cover| keeps the coverage honest. */
  let same = 0, wr = 0, wm = 0
  for (let i = 0; i < b.length; i++) {
    const a = b[i] > 127, r = ref[i] > 127
    if (a === r) same++
    if (r) wr++
    if (a) wm++
  }
  const cover = Math.max(0.05, wr ? wm / wr : 1)
  /* + the composition (coarse density correlation), so a fit cannot pass by drawing a different picture */
  const cs = Math.max(1, Math.round(w / 24)), gw = Math.floor(w / cs), gh = Math.floor(h / cs)
  const A = new Float64Array(gw * gh), B = new Float64Array(gw * gh)
  for (let y = 0; y < gh * cs; y++) for (let x = 0; x < gw * cs; x++) { const k = Math.floor(y / cs) * gw + Math.floor(x / cs); if (b[y * w + x] > 127) A[k]++; if (ref[y * w + x] > 127) B[k]++ }
  let ma = 0, mb = 0; for (let i = 0; i < A.length; i++) { ma += A[i]; mb += B[i] } ma /= A.length; mb /= B.length
  let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < A.length; i++) { const x = A[i] - ma, y = B[i] - mb; sab += x * y; saa += x * x; sbb += y * y }
  const comp = saa && sbb ? sab / Math.sqrt(saa * sbb) : 0
  return same / b.length - 0.25 * Math.abs(Math.log(cover)) + 0.3 * comp
}

const schema = Object.fromEntries(schemaFor(pr.style).map((r) => [r.key, r]))
let best = paramsFor(pr.style, pr.id)
const hold = new Set(['inset', ...(styleById(pr.style).hold ?? [])])
const vary = (keys.length ? keys : Object.keys(pr.params).filter((k) => !hold.has(k))).filter((k) => typeof best[k] === 'number' && schema[k]?.type === 'range')
let bestS = score(best)
console.error(`${id}: start ${(bestS * 100).toFixed(1)}% · varying ${vary.join(' ')}`)
/* COORDINATE SEARCH: each number up and down by its step, the better kept; a round with no gain halves
   every step. Thorough where the old random walk stalled in the first valley it found. ITER caps evals. */
const step = Object.fromEntries(vary.map((k) => [k, (schema[k].max - schema[k].min) * 0.08]))
const snap = (k, v) => {
  const r = schema[k]
  v = Math.min(r.max, Math.max(r.min, v))
  return Number((r.step >= 1 ? Math.round(v) : Math.round(v / r.step) * r.step).toFixed(4))
}
let evals = 0
while (evals < ITER) {
  let gained = false
  for (const k of vary) {
    for (const dir of [1, -1]) {
      const v = snap(k, best[k] + dir * step[k])
      if (v === best[k]) continue
      const cand = { ...best, [k]: v }
      const sc = score(cand); evals++
      if (sc > bestS) { best = cand; bestS = sc; gained = true; break }
    }
    if (evals >= ITER) break
  }
  if (!gained) {
    let live = false
    for (const k of vary) { step[k] /= 2; if (step[k] >= schema[k].step) live = true }
    if (!live) break
  }
}
console.error(`${id}: best ${(bestS * 100).toFixed(1)}%`)
const out = Object.fromEntries(Object.keys(pr.params).map((k) => [k, best[k]]))
console.log(JSON.stringify(out))
if (WRITE) {
  /* rewrite this preset's `params: { ...F, … }` body in place — F's keys stay in F */
  const file = new URL('../src/generate/presets.js', import.meta.url)
  const src = readFileSync(file, 'utf8')
  const at = src.indexOf(`id: '${id}'`), open = src.indexOf('params: {', at), close = src.indexOf('} },', open)
  const lit = (v) => (typeof v === 'string' ? `'${v}'` : String(v))
  const body = Object.entries(out).filter(([k]) => !['inset', 'color', 'bg'].includes(k)).map(([k, v]) => `${k}: ${lit(v)}`).join(', ')
  writeFileSync(file, src.slice(0, open) + `params: { ...F,\n    ${body} ` + src.slice(close))
  console.error(`${id}: written`)
}
