// Lissajous knot: x, y and z are three cosines with whole, coprime frequencies, so the curve closes on itself in
// space. It is drawn as a rope with its flat shadow below.
// The phases drift, and every time two strands pass through each other the knot becomes another one.
//
// THE ROPE IS ONE ROUND TUBE (plan 120 4.2). It was 40 slabs of depth, each a stroke that cut a gap into whatever lay
// behind it: two strands side by side ate each other, and the shade stepped from slab to slab. Now every pixel of the
// rope is worked out: how far it is from the rope's middle line gives the height of the tube there, the nearest height
// wins, and the light falls on that. Two strands that pass through each other meet in a clean line, and nothing is cut.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, roleRGB, maskOf } from '../common.js'
import { GRADIENT, FINISH, grade } from '../palette.js'

const PARAMS = [
  { key: 'nx', type: 'int', min: 1, max: 7, default: 3, step: 1, label: 'frequency across' },
  { key: 'ny', type: 'int', min: 1, max: 7, default: 4, step: 1, label: 'frequency down' },
  { key: 'nz', type: 'int', min: 1, max: 9, default: 7, step: 1, label: 'frequency in depth' },
  { key: 'omega', type: 'range', min: 0, max: 1, default: 0.25, step: 0.05, label: 'knot spin' },
  { key: 'drift', type: 'range', min: 0, max: 1, default: 0.2, step: 0.05, label: 'phase drift' },
  { key: 'rope', type: 'range', min: 8, max: 60, default: 30, step: 2, label: 'rope width' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'dist', type: 'range', min: 0.4, max: 2.5, default: 1, step: 0.05, label: 'view distance' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  ...GRADIENT([[0, 'dim'], [0.67, 'accent'], [1, 'accent']], ['dim', 'accent']),
]

const STEPS = 640, TAU = Math.PI * 2
const KNOTS = [3, 4, 7, 2, 3, 7, 3, 5, 7, 2, 5, 3, 4, 3, 5]
/* the light, from the upper left and in front; SHADE and SHINE are what a place gets by how squarely it faces it */
const LX = -0.3, LY = -0.36, LZ = Math.sqrt(1 - LX * LX - LY * LY)
const ROOM = 900000
const SHADE = new Float32Array(257), SHINE = new Float32Array(257)
for (let i = 0; i <= 256; i++) { const v = i / 256; SHADE[i] = 0.3 + 0.7 * v * v; SHINE[i] = Math.pow(v, 30) * 0.8 }

export const r2_spec_02_lissajous_knot = {
  id: 'r2-spec-02-lissajous-knot',
  name: 'Lissajous knot',
  repo: 'Cromwell 2004, en.wikipedia.org/wiki/Lissajous_knot',
  summary: 'Three cosines tie one closed rope in space, shown with its crossings and the shadow it throws. Its phases drift, so it keeps passing through itself into new knots. The pointer turns it like a thing with weight, a press ties the next knot.',
  helps: 'Real over and under without a 3D pipeline: the form cuts the rope.',
  params: PARAMS,
  toneOnCanvas: 1, /* its Finish gradient is drawn between two keys on a canvas (host.js) */
  skip: ['resolution'], /* a curve drawn at the layer's own size: the baked size never reaches the picture */
  live: ['nx', 'ny', 'nz', 'omega', 'drift', 'rope', 'yaw', 'pitch', 'dist', 'interact'],
  sub: 'Pattern & Signal',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'dist' }, /* the view is three live settings, so the camera tool turns and zooms it */
  is3d: true,
  init({ ctx, sdf, W, H, rng, params, clock, pointer, probe }) {
    const N = STEPS + 1, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), PX = new Float32Array(N), PY = new Float32Array(N)
    const D = new Float32Array(N), ZP = new Float32Array(N), order = new Uint16Array(STEPS)
    const p0 = rng() * TAU, p1 = rng() * TAU, U = Math.min(W, H) / 768
    const mask = maskOf(sdf)
    /* the rope is worked out on at most ROOM pixels and drawn up to the layer: a larger layer costs no more */
    const Q = Math.min(1, Math.sqrt(ROOM / (W * H))), RW = Math.max(1, Math.round(W * Q)), RH = Math.max(1, Math.round(H * Q))
    const cv = document.createElement('canvas')
    cv.width = RW; cv.height = RH
    const g = cv.getContext('2d')
    const img = g.createImageData(RW, RH), out = img.data, high = new Float32Array(RW * RH)
    /* the rope's own colour from far to near, 256 steps of each channel */
    const bodyR = new Float32Array(257), bodyG = new Float32Array(257), bodyB = new Float32Array(257), gloss = new Float32Array(257)
    let sig = '', bg = [0, 0, 0], fg = [0, 0, 0]
    const paint = () => {
      const alpha = (role, a) => { const m = /,\s*([\d.]+)\)$/.exec(pc(role, a)); return m ? Number(m[1]) : 1 }
      const dim = roleRGB('dim'), accent = roleRGB('accent'), dimA = alpha('dim', 1), accentA = alpha('accent', 1), fgA = alpha('fg', 1)
      bg = roleRGB('bg'); fg = roleRGB('fg')
      const now = [bg, dim, accent, fg, dimA, accentA, fgA, FINISH.tone].join('|')
      if (now === sig) return
      sig = now
      for (let k = 0; k <= 256; k++) {
        /* far is the dim colour, near the accent, as the rope always was */
        const f = k / 256, near = Math.min(1, f * 1.5) * accentA
        /* the Finish gradient runs far to near: its two ends are dim and accent (crisp.js unkey) */
        const mix = FINISH.tone ? (j) => dim[j] + (accent[j] - dim[j]) * f : (j) => { const far = bg[j] + (dim[j] - bg[j]) * dimA; return far + (accent[j] - far) * near }
        bodyR[k] = mix(0); bodyG[k] = mix(1); bodyB[k] = mix(2)
        gloss[k] = fgA * Math.max(0, Math.min(1, (f - 0.15) * 2))
      }
    }
    let yaw = 0.4, vel = 0, pitch = 0, last = clock.nowSeconds(), ph = 0, prevX = null, prevDown = false, tie = -1, snap = 0, first = true, spread = 1, lift = 0.9

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), ptr = k > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { tie = (tie + 1) % (KNOTS.length / 3); snap = 1; vel += 0.05 * k }
      if (ptr && prevX != null) vel += ((ptr.x - prevX) / sdf.w) * 0.5 * k
      prevX = ptr ? ptr.x : null
      vel = Math.max(-0.12, Math.min(0.12, vel * 0.965))
      yaw += dt * num(params, 'omega', 0.25) * 2 + vel
      pitch += ((ptr ? (ptr.y / sdf.h - 0.5) * 0.6 * Math.min(2, k) : 0.19 * Math.sin(t * 0.37)) - pitch) * 0.05
      ph += dt * num(params, 'drift', 0.2)
      const nx = tie < 0 ? num(params, 'nx', 3) : KNOTS[tie * 3], ny = tie < 0 ? num(params, 'ny', 4) : KNOTS[tie * 3 + 1], nz = tie < 0 ? num(params, 'nz', 7) : KNOTS[tie * 3 + 2]
      // a new knot is reached by easing every point of the old one to its place
      snap *= 0.985
      const ease = first ? 1 : snap > 0.02 ? 0.07 : 0.4
      first = false
      // the view: its yaw and pitch add to the turn and the nod the piece has by itself, its distance scales the whole
      const ya = yaw + (num(params, 'yaw', 0) * Math.PI) / 180, pa = pitch + (num(params, 'pitch', 0) * Math.PI) / 180, dist = Math.max(0.2, num(params, 'dist', 1))
      const cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pa), sp = Math.sin(pa), ax = (W * 0.41) / dist, ay = (H * 0.42) / dist
      let far = 0, tall = 0
      for (let i = 0; i < N; i++) {
        const u = (i / STEPS) * TAU
        X[i] += (Math.cos(nx * u + p0 + ph * 0.7) - X[i]) * ease
        Y[i] += (Math.cos(ny * u + p1 - ph * 0.45) - Y[i]) * ease
        Z[i] += (Math.cos(nz * u + ph) - Z[i]) * ease
        const x = X[i] * cy + Z[i] * 0.75 * sy, z = Z[i] * 0.75 * cy - X[i] * sy
        const y = Y[i] * cp - z * sp, zz = z * cp + Y[i] * sp, w = 1 / (1 - zz * 0.16)
        far = Math.max(far, Math.abs(x * w)); tall = Math.max(tall, Math.abs(y * w))
        PX[i] = W / 2 + x * ax * w * spread; PY[i] = H / 2 + y * ay * w * lift
        D[i] = Math.max(0, Math.min(1, (zz / 1.7) * 0.5 + 0.5)); ZP[i] = zz * ax * w * spread
      }
      spread += (Math.min(1.45, 1.08 / Math.max(0.5, far)) - spread) * 0.05
      lift += (Math.min(1.3, 1.04 / Math.max(0.5, tall)) - lift) * 0.05
      const rope = num(params, 'rope', 30) * U
      paint()

      out.fill(0); high.fill(-1e9)
      for (let i = 0; i < STEPS; i++) order[i] = i
      /* nearest first: what lies behind a pixel that is already full is left at once */
      order.sort((a, b) => ZP[b] + ZP[b + 1] - ZP[a] - ZP[a + 1])
      const bgR = bg[0], bgG = bg[1], bgB = bg[2], fgR = fg[0], fgG = fg[1], fgB = fg[2], thick = rope * Q
      for (let n = 0; n < STEPS; n++) {
        const i = order[n], ax0 = PX[i] * Q, ay0 = PY[i] * Q, ex = PX[i + 1] * Q - ax0, ey = PY[i + 1] * Q - ay0, inv = 1 / (ex * ex + ey * ey || 1)
        const r0 = thick * (0.31 + 0.275 * D[i]), r1 = thick * (0.31 + 0.275 * D[i + 1]) - r0, z0 = ZP[i] * Q, z1 = ZP[i + 1] * Q - z0, f0 = D[i], f1 = D[i + 1] - f0
        const R = r0 + Math.max(0, r1) + 1, j = (i + 1) % STEPS, nx = PX[j + 1] - PX[j], ny = PY[j + 1] - PY[j]
        const ya = Math.max(0, Math.floor(Math.min(ay0, ay0 + ey) - R)), yb = Math.min(RH - 1, Math.ceil(Math.max(ay0, ay0 + ey) + R))
        for (let y = ya; y <= yb; y++) {
          /* the part of the stretch this row can reach, and so the pixels of the row worth a look */
          let ta = 0, tb = 1
          if (Math.abs(ey) > 1e-6) {
            const u = (y + 0.5 - R - ay0) / ey, v = (y + 0.5 + R - ay0) / ey
            ta = Math.max(0, Math.min(u, v)); tb = Math.min(1, Math.max(u, v))
            if (ta > tb) continue
          }
          const xa = Math.max(0, Math.floor(ax0 + ex * (ex > 0 ? ta : tb) - R)), xb = Math.min(RW - 1, Math.ceil(ax0 + ex * (ex > 0 ? tb : ta) + R))
          for (let x = xa, p = y * RW + xa; x <= xb; x++, p++) {
            const px = x + 0.5 - ax0, py = y + 0.5 - ay0
            let t = (px * ex + py * ey) * inv
            /* past its end a stretch owns only the wedge a bend opens before the next one starts */
            if (t < 0) continue
            if (t > 1) { if ((px - ex) * nx + (py - ey) * ny >= 0) continue; t = 1 }
            const qx = px - ex * t, qy = py - ey * t, d2 = qx * qx + qy * qy, r = r0 + r1 * t
            if (d2 >= (r + 0.5) * (r + 0.5)) continue
            /* how high the tube stands over this pixel. Within a pixel of the highest so far the two are mixed, so the
               line where two strands meet is as soft as the rope's edge; lower than that it shows only through an edge. */
            const o = p * 4, was = out[o + 3], zc = z0 + z1 * t
            if (was === 255 && zc + r - high[p] <= -1) continue
            const up = d2 < r * r ? Math.sqrt(r * r - d2) : 0, z = zc + up, dz = z - high[p]
            if (dz <= -1 && was === 255) continue
            const cover = d2 < (r - 0.5) * (r - 0.5) ? 1 : r + 0.5 - Math.sqrt(d2)
            let lit = (qx * LX + qy * LY + up * LZ) / r
            lit = lit < 0 ? 0 : lit > 1 ? 256 : (lit * 256) | 0
            const k = (grade(f0 + f1 * t) * 256) | 0, sh = SHADE[lit] * (0.62 + 0.38 * Math.min(1, (up / r) * 2.2)), sp = SHINE[lit] * gloss[k]
            let cr = bgR + (bodyR[k] - bgR) * sh, cg = bgG + (bodyG[k] - bgG) * sh, cb = bgB + (bodyB[k] - bgB) * sh
            cr += (fgR - cr) * sp; cg += (fgG - cg) * sp; cb += (fgB - cb) * sp
            if (dz > 0) high[p] = z
            if (!was) { out[o] = cr; out[o + 1] = cg; out[o + 2] = cb; out[o + 3] = cover * 255; continue }
            /* over what is there by `a`, under it by the rest of its own cover */
            const a = dz >= 1 ? cover : dz <= -1 ? 0 : cover * (dz + 1) * 0.5, old = was / 255
            const top = a, mid = old * (1 - a), low = (cover - a) * (1 - old), all = top + mid + low
            out[o] = (cr * (top + low) + out[o] * mid) / all; out[o + 1] = (cg * (top + low) + out[o + 1] * mid) / all; out[o + 2] = (cb * (top + low) + out[o + 2] * mid) / all
            out[o + 3] = all * 255
          }
        }
      }
      g.putImageData(img, 0, 0)
      if (probe) Object.assign(probe, { PX, PY, D, ZP, high, STEPS, rope, Q, RW })

      clear(ctx, W, H)
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'
      ctx.strokeStyle = pc('dim', 0.06)
      ctx.lineWidth = rope * 1.1
      ctx.beginPath()
      ctx.moveTo(PX[0] + rope * 0.9, PY[0] + rope * 1.3)
      for (let i = 1; i < STEPS; i++) ctx.lineTo(PX[i] + rope * 0.9, PY[i] + rope * 1.3)
      ctx.closePath()
      ctx.stroke()
      ctx.drawImage(cv, 0, 0, W, H)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
    })
  },
}
