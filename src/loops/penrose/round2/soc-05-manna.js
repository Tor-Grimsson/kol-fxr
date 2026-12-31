// Manna's sandpile: a site holding two grains or more throws two, each to a neighbour picked at random. The dice break the
// order of the BTW pile, so its avalanches wander and fork. Every throw is drawn as the link it crossed: an avalanche
// writes a thicket of short rules on the lattice, hot at the head and cooling behind.

import { num, str } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 36, max: 96, default: 64, step: 4, label: 'lattice' },
  { key: 'drops', type: 'range', min: 0.1, max: 6, default: 0.3, step: 0.1, label: 'grains per frame' },
  { key: 'speed', type: 'int', min: 1, max: 6, default: 2, step: 1, label: 'avalanche speed' },
  { key: 'cool', type: 'range', min: 0.9, max: 0.995, default: 0.97, step: 0.005, label: 'cooling' },
  { key: 'colorMode', type: 'select', options: ['links', 'links and grains'], default: 'links and grains', label: 'draw' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const LEVELS = 8

export const r2_soc_05_manna = {
  id: 'r2-soc-05-manna',
  name: 'Manna sandpile',
  repo: 'Manna 1991',
  summary: 'A sandpile with dice in it: an overfull site throws two grains to random neighbours. Avalanches fork and wander over the lattice, and every throw leaves a cooling line.',
  helps: 'The same self tuning as the BTW pile in another universality class: tangled where that one is crisp.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['drops', 'speed', 'cool', 'colorMode', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(1.6, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const k = (num(params, 'res', 64) * fine) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(6, Math.round(sdf.w * k)) + 2, gh = Math.max(6, Math.round(sdf.h * k)) + 2, N = gw * gh
    const Z = new Int32Array(N), isIn = new Uint8Array(N), hr = new Float32Array(N), hd = new Float32Array(N) /* heat of the link to the right and down */
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) if (sdf.sample((x - 0.5) / k, (y - 0.5) / k) < 0) { isIn[y * gw + x] = 1; cells[n++] = y * gw + x }
    cells = cells.slice(0, n)
    let now = new Int32Array(N), next = new Int32Array(N), nn = 0
    const mark = new Uint8Array(N)

    /* one generation: everything that is overfull throws at once, so an avalanche takes time to travel */
    function generation() {
      let m = 0
      const add = (j) => { if (isIn[j]) { Z[j]++; if (Z[j] > 1 && !mark[j]) { mark[j] = 1; next[m++] = j } } }
      for (let c = 0; c < nn; c++) { mark[now[c]] = 0 }
      for (let c = 0; c < nn; c++) {
        const i = now[c]
        if (Z[i] < 2) continue
        Z[i] -= 2
        for (let g = 0; g < 2; g++) {
          const d = (rng() * 4) | 0, j = d === 0 ? i - 1 : d === 1 ? i + 1 : d === 2 ? i - gw : i + gw
          if (d === 0) hr[j] = 1; else if (d === 1) hr[i] = 1; else if (d === 2) hd[j] = 1; else hd[i] = 1
          add(j)
        }
        if (Z[i] > 1 && !mark[i]) { mark[i] = 1; next[m++] = i }
      }
      const s = now; now = next; next = s; nn = m
    }
    const drop = (i, q) => { if (!isIn[i]) return; Z[i] += q; if (Z[i] > 1 && !mark[i]) { mark[i] = 1; now[nn++] = i } }
    /* start just under the critical density, 0.68 grains a site */
    for (let c = 0; c < n; c++) drop(cells[c], rng() < 0.7 ? 1 : 0)
    for (let it = 0; it < 400; it++) { drop(cells[(rng() * n) | 0] ?? 0, 1); generation() }

    let prevDown = false, owed = 0
    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      const hx = 1 + (ptr ? ptr.x * k : (gw - 2) * (0.5 + 0.4 * Math.sin(t * 0.61))), hy = 1 + (ptr ? ptr.y * k : (gh - 2) * (0.5 + 0.4 * Math.sin(t * 0.43 + 1)))
      const by = (r, q) => { const x = (hx + (rng() - 0.5) * r) | 0, y = (hy + (rng() - 0.5) * r) | 0; if (x > 0 && y > 0 && x < gw - 1 && y < gh - 1) drop(y * gw + x, q) }
      owed += num(params, 'drops', 0.3)
      while (owed >= 1) { owed--; if (rng() < 0.5) drop(cells[(rng() * n) | 0] ?? 0, 1); else by(4, 1) }
      if (ptr) for (let j = 0; j < Math.round(2 * interact); j++) by(5, 1)
      if (down && !prevDown) by(1, Math.round(220 * interact))
      prevDown = down
      const speed = num(params, 'speed', 2), cool = num(params, 'cool', 0.97)
      for (let it = 0; it < speed; it++) generation()

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const ux = W / (gw - 2), uy = H / (gh - 2), u = Math.min(ux, uy)
      ctx.lineCap = 'square'
      if (str(params, 'colorMode', 'links and grains') !== 'links') {
        ctx.fillStyle = pc('dim', 0.13)
        ctx.beginPath()
        for (let c = 0; c < n; c++) { const i = cells[c]; if (Z[i] < 1) continue; const x = ((i % gw) - 0.5) * ux, y = (((i / gw) | 0) - 0.5) * uy, r = u * 0.13; ctx.rect(x - r, y - r, r * 2, r * 2) }
        ctx.fill()
      }
      for (let l = 0; l < LEVELS; l++) {
        const lo = 0.06 + (l / LEVELS) * 0.94, hi = l === LEVELS - 1 ? 2 : 0.06 + ((l + 1) / LEVELS) * 0.94
        ctx.beginPath()
        for (let c = 0; c < n; c++) {
          const i = cells[c], a = hr[i], b = hd[i]
          if (a >= lo && a < hi && isIn[i + 1]) { const x = ((i % gw) - 0.5) * ux, y = (((i / gw) | 0) - 0.5) * uy; ctx.moveTo(x, y); ctx.lineTo(x + ux, y) }
          if (b >= lo && b < hi && isIn[i + gw]) { const x = ((i % gw) - 0.5) * ux, y = (((i / gw) | 0) - 0.5) * uy; ctx.moveTo(x, y); ctx.lineTo(x, y + uy) }
        }
        const h = (l + 1) / LEVELS
        ctx.strokeStyle = l === LEVELS - 1 ? pc('fg', 1) : l > 3 ? pc('accent', 0.4 + 0.6 * h) : pc('dim', 0.05 + 0.3 * h)
        ctx.lineWidth = u * (0.14 + 0.3 * h)
        ctx.stroke()
      }
      for (let i = 0; i < N; i++) { hr[i] *= cool; hd[i] *= cool }
    })
  },
}
