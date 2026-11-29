#!/usr/bin/env node
/* plan 52 — score every Generate preset against its reference PNG.
 *
 *   node scripts/generate-match.mjs [presetId …]
 *
 * Renders each preset at its reference's frame (1×) with the plain scanline rasteriser (raster.js — the
 * same one the tuner uses), thresholds the reference to 1-bit at that size, and counts the pixels that
 * agree. Agreement = same / pixels; the bar is 0.90 (plan 52 § W2), AND white coverage within 0.75–1.33×
 * of the reference's, so a sparse reference cannot be matched by drawing nothing. ImageMagick only draws the
 * side-by-side picture. Writes `<id>.svg`, `<id>.png` and a side-by-side `<id>-vs.png` (reference left)
 * into _local/tmp/064-generate-match/. Exit 1 when any preset is under the bar. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderGenerate, paramsFor } from '../src/generate/index.js'
import { PRESETS } from '../src/generate/presets.js'
import { marksSvg, marksCount } from '../src/generate/geom.js'
import { raster } from '../src/generate/raster.js'
import { registerAll } from './generate-fonts.mjs'
registerAll()

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const REFS = process.env.STYLESET ?? '/Users/kolkrabbi/dev/bucket-proxy/kol-media-print-active/web/styleset'
const OUT = join(ROOT, '_local/tmp/064-generate-match')
const BAR = 0.9
const COMP = 0.75
mkdirSync(OUT, { recursive: true })

const only = process.argv.slice(2)
const rows = []
for (const pr of PRESETS) {
  if (!pr.ref || (only.length && !only.includes(pr.id))) continue
  const refPng = join(REFS, `${pr.ref}.png`)
  if (!existsSync(refPng)) { rows.push({ id: pr.id, err: 'no reference' }); continue }
  const [W, H] = pr.size
  const p = paramsFor(pr.style, pr.id)
  const t0 = performance.now()
  const m = renderGenerate(p, W, H, { rings: pr.rings ?? null })
  const ms = performance.now() - t0
  const svg = join(OUT, `${pr.id}.svg`), png = join(OUT, `${pr.id}.png`), ref = join(OUT, `${pr.id}-ref.png`)
  writeFileSync(svg, marksSvg(m, W, H, { color: '#fff', bg: '#000' }))
  const bw = ['-colorspace', 'gray', '-threshold', '50%', '-type', 'bilevel']
  execFileSync('magick', ['-density', '144', svg, '-resize', `${W}x${H}!`, ...bw, png])
  execFileSync('magick', [refPng, '-resize', `${W}x${H}!`, ...bw, ref])
  const refBits = execFileSync('magick', [ref, '-depth', '8', 'gray:-'], { maxBuffer: 1 << 26 })
  const bits = raster(m, W, H, 1)
  let same = 0, wr = 0, wm = 0
  for (let i = 0; i < bits.length; i++) {
    const a = bits[i] > 127, r = refBits[i] > 127
    if (a === r) same++
    if (r) wr++
    if (a) wm++
  }
  const agree = same / bits.length
  /* COMPOSITION: both pictures averaged down to a coarse density map (cells of 1/24 the width) and
     correlated — pixel agreement alone passes a sparse sheet that is mostly black (carrier, afterimage
     at 91 % with the wrong picture); this asks whether the shapes sit where his do */
  const cw = Math.max(1, Math.round(W / 24)), gw = Math.floor(W / cw), gh = Math.floor(H / cw)
  const dens = (b) => { const d = new Float64Array(gw * gh); for (let y = 0; y < gh * cw; y++) for (let x = 0; x < gw * cw; x++) if (b[y * W + x] > 127) d[Math.floor(y / cw) * gw + Math.floor(x / cw)]++; return d }
  const A = dens(bits), B = dens(refBits)
  const mean = (d) => d.reduce((a, v) => a + v, 0) / d.length
  const ma = mean(A), mb = mean(B)
  let sab = 0, saa = 0, sbb = 0
  for (let i = 0; i < A.length; i++) { const a = A[i] - ma, b = B[i] - mb; sab += a * b; saa += a * a; sbb += b * b }
  /* an even texture (his density nearly flat: coefficient of variation < 0.35) has no composition to
     correlate — the check stands aside (n/a) and pixel agreement decides */
  const cv = mb ? Math.sqrt(sbb / B.length) / mb : 0
  const comp = cv < 0.35 ? 1 : saa && sbb ? sab / Math.sqrt(saa * sbb) : 0
  /* coverage: our white ÷ the reference's — a preset that matches by drawing nothing fails here */
  const cover = wr ? wm / wr : 1
  execFileSync('magick', [ref, png, '-resize', 'x500', '-background', '#777', '-splice', '6x0', '+append', join(OUT, `${pr.id}-vs.png`)])
  rows.push({ id: pr.id, agree, cover, comp, marks: marksCount(m), ms })
}
let fail = 0
for (const r of rows) {
  if (r.err) { console.log(`${r.id.padEnd(14)} ${r.err}`); fail++; continue }
  const ok = r.agree >= BAR && r.cover >= 0.75 && r.cover <= 1.33 && r.comp >= COMP
  if (!ok) fail++
  console.log(`${ok ? '✓' : '✗'} ${r.id.padEnd(14)} ${(r.agree * 100).toFixed(1).padStart(5)}%  cover ${r.cover.toFixed(2)}  comp ${r.comp.toFixed(2)}  ${String(r.marks).padStart(6)} marks  ${r.ms.toFixed(0).padStart(4)} ms`)
}
console.log(`${rows.length - fail}/${rows.length} at ≥ ${BAR * 100}%`)
process.exit(fail ? 1 : 0)
