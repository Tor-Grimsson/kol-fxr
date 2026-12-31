import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, roleRGB, sampleInside, pc, maskOf } from '../common.js'
import { GRADIENT, FINISH } from '../palette.js'
import { PAINT } from '../../lib/paints.js'

// Schottky group. Disks come in pairs; the pair's Moebius map g(z) = c + k / (z - c') takes everything outside the
// partner c' into the disk c, with k = r r' e^(i phi). Applying every map to every disk but its own partner nests the
// whole picture inside each disk, and that again: what is left at the end is the limit set. phi turns the insides.
//
// THE PEARLS COLLIDE (plan 120 5.2, his: "they never collide, they just push"). They filled the form so closely that
// none had room to move, and a soft push kept them apart. Now they take half the room, each keeps its speed, and two
// that meet bounce as hard discs do, the heavier giving the lighter more of its speed than it takes.

const PARAMS = [
  { key: 'pairs', type: 'int', min: 2, max: 5, default: 4, label: 'disk pairs' },
  { key: 'radius', type: 'range', min: 0.5, max: 1.2, default: 1, step: 0.05, label: 'disk size' },
  { key: 'depth', type: 'int', min: 2, max: 6, default: 4, label: 'nesting depth' },
  { key: 'drift', type: 'range', min: 0, max: 2, default: 0.6, step: 0.05, label: 'drift speed' },
  { key: 'twist', type: 'range', min: 0, max: 2, default: 0.5, step: 0.05, label: 'inner turn' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  /* what a pearl is shaded with, light to rim (his ruling, 2026-12-31): the four colours stay the pearls' own */
  ...GRADIENT([[0, 'fg'], [0.22, 'fg'], [0.62, 'bg'], [1, 'bg']]),
]

const ORDER = ['dim', 'warm', 'accent', 'fg', 'warm', 'accent']
const CAP = 9000
/* a pearl's size as a share of the room each has: 0.56 packed them solid, 0.4 leaves them half the form to fly in */
const FILL = 0.4, BOUNCE = 0.96

export const r2_hyp_02_schottky = {
  id: 'r2-hyp-02-schottky',
  name: 'Schottky pearls',
  repo: "Mumford, Series and Wright, Indra's Pearls",
  summary: 'A Schottky group: paired disks whose Möbius maps nest the whole picture inside every disk, and again inside those. The disks drift and jostle, the maps turn, and the limit set is what the smallest pearls close in on.',
  helps: 'Every pearl holds all the others, so one push at the surface moves every level at once.',
  params: PARAMS,
  toneOnCanvas: 2, /* its Finish gradient is a share of every pearl, drawn on a canvas of its own (crisp.js unkey) */
  live: ['radius', 'depth', 'drift', 'twist', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer, probe }) {
    const sx = W / sdf.w, sy = H / sdf.h
    const N = 2 * num(params, 'pairs', 4)
    const mask = maskOf(sdf)
    let area = 0
    for (let i = 0; i < sdf.data.length; i += 7) if (sdf.data[i] < 0) area += 7
    area *= sx * sy
    const base = FILL * Math.sqrt(area / N)

    const X = new Float64Array(N), Y = new Float64Array(N), VX = new Float64Array(N), VY = new Float64Array(N)
    const own = new Float64Array(N), R = new Float64Array(N), hot = new Float64Array(N)
    const phase = new Float64Array(N)
    for (let i = 0; i < N; i++) {
      let best = -1
      for (let k = 0; k < 24; k++) {
        const [u, v] = sampleInside(sdf, rng)
        let near = 1e9
        for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot(u * sx - X[j], v * sy - Y[j]))
        if (near > best) { best = near; X[i] = u * sx; Y[i] = v * sy }
      }
      own[i] = 0.72 + 0.5 * rng()
      phase[i] = rng() * Math.PI * 2
      VX[i] = Math.cos(phase[i] * 3) * (W / 768); VY[i] = Math.sin(phase[i] * 3) * (W / 768)
    }
    const cx = new Float32Array(CAP), cy = new Float32Array(CAP), cr = new Float32Array(CAP)
    const tag = new Uint8Array(CAP), lev = new Uint8Array(CAP)

    /* one shaded pearl per role, redrawn only when the palette changes */
    const SP = 160
    const sprites = {}, shades = document.createElement('canvas')
    let sig = ''
    const mix = (a, b, k) => `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`
    const paint = () => {
      const bg = roleRGB('bg'), fg = roleRGB('fg')
      /* GRADIENT (plan 120 3.2, his: "clearly gradients or sort of highlights, but no controls"): its strength is how far a
         pearl runs from its own colour to the light and to the ground, flat at 0; its midpoint is where on the pearl the
         turn from light to shade sits */
      const str = FINISH.gradient, bias = Math.log(FINISH.gradientMid) / Math.log(0.5), far = (k) => Math.min(1, k * str), at = (x) => (bias === 1 ? x : Math.pow(x, bias))
      const now = ['bg', 'dim', 'warm', 'accent', 'fg'].map((r) => roleRGB(r).join()).join('|') + `|${str}|${bias}|${FINISH.tone}`
      if (now === sig) return
      sig = now
      for (const role of ['dim', 'warm', 'accent', 'fg']) {
        const c = (sprites[role] ??= document.createElement('canvas'))
        c.width = c.height = SP
        const g = c.getContext('2d'), col = roleRGB(role)
        const gr = g.createRadialGradient(SP * 0.36, SP * 0.32, SP * 0.02, SP * 0.5, SP * 0.5, SP * 0.5)
        if (FINISH.tone) {
          /* the Finish gradient takes the place of the light and the ground a pearl runs to: the pearl keeps the rest of its
             own colour, and the gradient's share is black here */
          for (const [x, k] of [[0, 0.75], [at(0.22), 0.15], [at(0.62), 0.25], [1, 0.78]]) gr.addColorStop(x, mix(col, [0, 0, 0], far(k)))
        } else {
          gr.addColorStop(0, mix(col, fg, far(0.75)))
          gr.addColorStop(at(0.22), mix(col, fg, far(0.15)))
          gr.addColorStop(at(0.62), mix(col, bg, far(0.25)))
          gr.addColorStop(1, mix(col, bg, far(0.78)))
        }
        g.fillStyle = gr
        g.beginPath(); g.arc(SP / 2, SP / 2, SP / 2 - 1, 0, Math.PI * 2); g.fill()
      }
      if (!FINISH.tone) return
      /* that share, one for every pearl: how much there is, and where on the gradient it stands, blue at its start to green at its end */
      const points = [[0, 0.75], [at(0.22), 0.15], [at(0.62), 0.25], [1, 0.78]].map(([x, k]) => [x, far(k)])
      shades.width = shades.height = SP
      const g = shades.getContext('2d'), gr = g.createRadialGradient(SP * 0.36, SP * 0.32, SP * 0.02, SP * 0.5, SP * 0.5, SP * 0.5)
      for (let i = 0; i <= 32; i++) {
        const x = i / 32, j = Math.max(1, points.findIndex(([q]) => q >= x)), [x0, k0] = points[j - 1], [x1, k1] = points[j]
        const much = 255 * (k0 + (k1 - k0) * (x1 > x0 ? (x - x0) / (x1 - x0) : 0))
        gr.addColorStop(x, `rgb(0,${Math.round(much * x)},${Math.round(much * (1 - x))})`)
      }
      g.fillStyle = gr
      g.beginPath(); g.arc(SP / 2, SP / 2, SP / 2 - 1, 0, Math.PI * 2); g.fill()
    }

    let prevT = null, prevDown = false, turn = 0, spinKick = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const size = num(params, 'radius', 1), drift = num(params, 'drift', 0.6), interact = num(params, 'interact', 1)
      const depth = Math.round(num(params, 'depth', 4))
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      const px = ptr ? ptr.x * sx : 0, py = ptr ? ptr.y * sy : 0

      /* each pearl flies: a slow stir bends its path, and its speed settles back to the drift speed over a few seconds */
      const pace = drift * 2.4 * (W / 768)
      let hit = -1, hitD = 1e9
      for (let i = 0; i < N; i++) {
        const a = phase[i] + t * 0.35 + 1.7 * Math.sin(X[i] / W * 3 + t * 0.2)
        VX[i] += Math.cos(a) * drift * 0.012 * (W / 768); VY[i] += Math.sin(a) * drift * 0.012 * (W / 768)
        const v = Math.hypot(VX[i], VY[i]), k = 1 + (0.012 * (pace - v)) / Math.max(v, 0.3)
        VX[i] *= k; VY[i] *= k
        if (ptr) {
          const dx = X[i] - px, dy = Y[i] - py, q = Math.hypot(dx, dy)
          if (q < hitD) { hitD = q; hit = i }
          if (edge && q > 1) { const f = Math.exp(-q / (base * 3)) * 9 * interact; VX[i] += (dx / q) * f; VY[i] += (dy / q) * f }
        }
      }
      for (let i = 0; i < N; i++) {
        hot[i] += ((i === hit && hitD < base * 1.5 ? 0.45 * Math.min(1.6, interact) : 0) - hot[i]) * 0.06
        const want = base * own[i] * size * (1 + 0.1 * Math.sin(t * 0.7 + phase[i]) + hot[i])
        R[i] = R[i] ? R[i] + (want - R[i]) * 0.08 : want
      }
      if (edge) spinKick = Math.min(8, spinKick + 3 * interact)
      spinKick *= 0.965
      turn += (num(params, 'twist', 0.5) * 0.8 + spinKick) * dt
      for (let i = 0; i < N; i++) {
        X[i] = Math.max(0, Math.min(W, X[i] + VX[i])); Y[i] = Math.max(0, Math.min(H, Y[i] + VY[i]))
        if (!Number.isFinite(X[i] + Y[i] + VX[i] + VY[i])) { X[i] = W / 2 + i; Y[i] = H / 2; VX[i] = VY[i] = 0 }
      }
      /* two that meet: moved apart to where they touch, the heavier moving less, and if they were closing in, their
         speeds along the line between them are swapped as two hard discs swap them. The wall of the form does the same. */
      for (let k = 0; k < 8; k++) {
        /* the wall first, the pearls last: where the two cannot both be met, pearls keep clear of each other and lean out of the form */
        for (let i = 0; i < N; i++) {
          const u = X[i] / sx, v = Y[i] / sy, room = sdf.sample(u, v) * sx + R[i] * 0.72
          if (room <= 0) continue
          const h = 3, gx = sdf.sample(u + h, v) - sdf.sample(u - h, v), gy = sdf.sample(u, v + h) - sdf.sample(u, v - h), m = Math.hypot(gx, gy) || 1
          const nx = gx / m, ny = gy / m, out = VX[i] * nx + VY[i] * ny
          X[i] -= nx * Math.min(room, R[i] * 0.2); Y[i] -= ny * Math.min(room, R[i] * 0.2)
          if (out > 0) { VX[i] -= nx * out * (1 + BOUNCE); VY[i] -= ny * out * (1 + BOUNCE) }
        }
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const dx = X[j] - X[i], dy = Y[j] - Y[i], q = Math.hypot(dx, dy) || 1, over = R[i] + R[j] - q
          if (over <= 0) continue
          const nx = dx / q, ny = dy / q, mi = R[i] * R[i], mj = R[j] * R[j], share = mj / (mi + mj)
          X[i] -= nx * over * share; Y[i] -= ny * over * share; X[j] += nx * over * (1 - share); Y[j] += ny * over * (1 - share)
          const closing = (VX[i] - VX[j]) * nx + (VY[i] - VY[j]) * ny
          if (closing <= 0) continue
          const push = ((1 + BOUNCE) * closing) / (mi + mj)
          VX[i] -= nx * push * mj; VY[i] -= ny * push * mj; VX[j] += nx * push * mi; VY[j] += ny * push * mi
        }
      }
      /* what is drawn never overlaps, or the maps stop nesting */
      for (let i = 0; i < N; i++) cr[i] = R[i]
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const q = Math.hypot(X[j] - X[i], Y[j] - Y[i]), k = (q * 0.985) / (cr[i] + cr[j])
        if (k < 1) { cr[i] *= k; cr[j] *= k }
      }
      let count = N, from = 0
      for (let i = 0; i < N; i++) { cx[i] = X[i]; cy[i] = Y[i]; tag[i] = i; lev[i] = 0 }
      for (let l = 1; l < depth; l++) {
        const to = count
        for (let i = 0; i < N; i++) {
          const j = i ^ 1, a = turn * (i % 4 < 2 ? 1 : -1) + (i >> 1), kr = cr[i] * cr[j]
          const kx = kr * Math.cos(a), ky = kr * Math.sin(a)
          for (let m = from; m < to && count < CAP; m++) {
            if (tag[m] === j) continue
            const ux = cx[m] - cx[j], uy = cy[m] - cy[j], den = ux * ux + uy * uy - cr[m] * cr[m]
            if (den < 1e-3) continue
            const r = (kr * cr[m]) / den
            if (r < 1.6) continue
            const vx = ux / den, vy = -uy / den
            cx[count] = cx[i] + kx * vx - ky * vy; cy[count] = cy[i] + kx * vy + ky * vx
            cr[count] = r; tag[count] = i; lev[count] = l; count++
          }
        }
        from = to
      }

      if (probe) Object.assign(probe, { X, Y, R, VX, VY, N })
      paint()
      clear(ctx, W, H)
      for (let m = 0; m < count; m++) {
        const r = cr[m]
        ctx.drawImage(sprites[ORDER[lev[m] % ORDER.length]], cx[m] - r, cy[m] - r, r * 2, r * 2)
      }
      /* a thin rim on the pearls big enough to carry one */
      ctx.strokeStyle = pc('fg', 0.35)
      ctx.lineWidth = Math.max(1, W * 0.002)
      ctx.beginPath()
      for (let m = 0; m < count; m++) if (cr[m] > 10) { ctx.moveTo(cx[m] + cr[m], cy[m]); ctx.arc(cx[m], cy[m], cr[m], 0, Math.PI * 2) }
      ctx.stroke()
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
      /* the gradient's share, over the same pearls in the same order, under the same rims */
      const now = FINISH.tone ? PAINT.now : null
      if (now) {
        const s = now.ctx
        s.clearRect(0, 0, W, H)
        for (let m = 0; m < count; m++) s.drawImage(shades, cx[m] - cr[m], cy[m] - cr[m], cr[m] * 2, cr[m] * 2)
        s.strokeStyle = 'rgba(0, 0, 0, 0.35)'
        s.lineWidth = Math.max(1, W * 0.002)
        s.beginPath()
        for (let m = 0; m < count; m++) if (cr[m] > 10) { s.moveTo(cx[m] + cr[m], cy[m]); s.arc(cx[m], cy[m], cr[m], 0, Math.PI * 2) }
        s.stroke()
        s.globalCompositeOperation = 'destination-in'
        s.drawImage(mask, 0, 0, W, H)
        s.globalCompositeOperation = 'source-over'
        now.drawn = true
      }
    })
  },
}
