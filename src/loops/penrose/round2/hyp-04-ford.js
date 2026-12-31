import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Ford circles and the Farey tessellation, zoomed for ever. The Moebius map (z - phi) / (z + 1/phi) puts the golden
// ratio at 0 and its conjugate at infinity: p/q lands at x = N / s^2 with diameter sqrt(5) / s^2, where s = p + q/phi
// and N = p^2 - pq - q^2. Multiplying p + q/phi by phi permutes the fractions and scales the picture by -1/phi^2, so
// the list for s in [1, phi) drawn at every power is the whole picture, and the zoom closes on itself.

const PHI = (1 + Math.sqrt(5)) / 2
const S5 = Math.sqrt(5)

const PARAMS = [
  { key: 'zoom', type: 'range', min: -2, max: 2, default: 0.6, step: 0.05, label: 'zoom speed' },
  { key: 'rings', type: 'int', min: 1, max: 5, default: 3, label: 'rings per circle' },
  { key: 'minR', type: 'range', min: 1, max: 8, default: 2, step: 0.5, label: 'smallest circle' },
  { key: 'horizon', type: 'range', min: 0.3, max: 0.9, default: 0.62, step: 0.02, label: 'line height' },
  { key: 'stroke', type: 'range', min: 0.5, max: 3, default: 1, step: 0.1, label: 'arc weight' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b))

export const r2_hyp_04_ford = {
  id: 'r2-hyp-04-ford',
  name: 'Ford circles',
  repo: 'Ford 1938; Stern-Brocot tree; Farey tessellation',
  summary: 'One circle rests on the line at every fraction p/q and none overlap. Below the line, an arc joins every pair whose circles touch. The view falls toward the golden ratio, where the pattern repeats at every power, so the zoom never ends.',
  helps: 'Number theory as landscape: a horizon with beads standing on it and the fan of their kinships hanging under.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* circles from a formula: no chance in it, and no grid to refine */
  live: ['zoom', 'rings', 'minR', 'horizon', 'stroke', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const bx = [], bd = [], bk = [], a1 = [], a2 = [], ak = []
    for (let q = -420; q <= 420; q++) for (let p = Math.ceil(1 - q / PHI); p + q / PHI < PHI; p++) {
      if (gcd(p, q) !== 1) continue
      const s = p + q / PHI, N = p * p - p * q - q * q
      bx.push(N / (s * s)); bd.push(S5 / (s * s)); bk.push(Math.abs(N) % 3)
      if (Math.abs(q) > 60) continue
      /* the neighbours w: p qw - q pw = 1, and every w + k v */
      let pw = 0, qw = 0
      find: for (let u = -130; u <= 130; u++) for (let r = -130; r <= 130; r++) if (p * r - q * u === 1) { pw = u; qw = r; break find }
      if (p * qw - q * pw !== 1) continue
      const near = Math.round(-(pw + qw / PHI) / s)
      for (let k = near - 14; k <= near + 14; k++) {
        const u = pw + k * p, r = qw + k * q, sw = u + r / PHI
        if (Math.abs(sw) < s) continue
        a1.push(N / (s * s)); a2.push((u * u - u * r - r * r) / (sw * sw)); ak.push(Math.min(2, Math.abs(k - near) >> 1))
      }
    }
    const nb = bx.length, na = a1.length
    let z = 0, ox = W / 2, rate = 0, kick = 0, prevT = null, prevDown = false
    const ROLE = ['accent', 'dim', 'warm'], ARC = ['fg', 'accent', 'dim']

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1), rings = Math.round(num(params, 'rings', 3)), minR = num(params, 'minR', 2)
      const line = H * num(params, 'horizon', 0.62), weight = num(params, 'stroke', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      /* the hand holds the point it falls to; high is in, low is out */
      const k = Math.min(1, interact)
      const wantX = ptr ? W / 2 + ((ptr.x / sdf.w) * W - W / 2) * k : W * (0.5 + 0.16 * Math.sin(t * 0.3))
      const wantR = ptr ? (0.5 - ptr.y / sdf.h) * 3 * interact + num(params, 'zoom', 0.6) * 0.4 : num(params, 'zoom', 0.6)
      ox += (wantX - ox) * 0.06
      rate += (wantR - rate) * 0.05
      if (edge) kick = Math.min(6, kick + 4 * interact)
      kick *= 0.955
      const turn = 4 * Math.log(PHI)
      z = (((z + (rate + (rate < 0 ? -kick : kick)) * dt * 0.8) % turn) + turn) % turn
      if (!Number.isFinite(z + ox + rate)) { z = 0; ox = W / 2; rate = 0 }

      clear(ctx, W, H)
      const top = W * 40 * Math.exp(z)
      const levels = Math.ceil(Math.log((top * S5) / minR) / (2 * Math.log(PHI))) + 1
      const reach = Math.max(ox, W - ox)
      const gap = Math.max(1.5, W * 0.0035)

      for (let ring = 0; ring < rings; ring++) for (let c = 0; c < 3; c++) {
        const shrink = 1 - ring / (rings + 0.35)
        ctx.beginPath()
        for (let l = 0; l < levels; l++) {
          const s = top * Math.pow(PHI, -2 * l) * (l & 1 ? -1 : 1), as = Math.abs(s)
          for (let i = 0; i < nb; i++) {
            if (bk[i] !== c) continue
            const R = bd[i] * as * 0.5
            if (R < minR || R > W * 60 || (ring && R * shrink < 2.5)) continue
            const x = bx[i] * s
            if (Math.abs(x) - R > reach) continue
            const r = Math.max(0.5, R * shrink - (ring ? 0 : Math.min(gap, R * 0.12)))
            const cx = ox + x, cy = line - R * shrink
            ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2)
          }
        }
        const role = ROLE[(c + ring) % 3]
        ctx.fillStyle = pc(role, role === 'dim' ? 0.18 : 0.92)
        ctx.fill()
      }

      ctx.lineCap = 'butt'
      for (let c = 2; c >= 0; c--) {
        ctx.beginPath()
        for (let l = 0; l < levels; l++) {
          const s = top * Math.pow(PHI, -2 * l) * (l & 1 ? -1 : 1)
          for (let i = 0; i < na; i++) {
            if (ak[i] !== c) continue
            const x1 = a1[i] * s, x2 = a2[i] * s, r = Math.abs(x2 - x1) * 0.5, m = (x1 + x2) * 0.5
            if (r < minR * 1.5 || r > W * 30 || Math.abs(m) - r > reach) continue
            ctx.moveTo(ox + m + r, line); ctx.arc(ox + m, line, r, 0, Math.PI)
          }
        }
        ctx.strokeStyle = pc(ARC[c], ARC[c] === 'dim' ? 0.2 : 0.9)
        ctx.lineWidth = Math.max(1.4, W * 0.0042) * weight * (1.3 - c * 0.25)
        ctx.stroke()
      }
      ctx.fillStyle = pc('fg', 1)
      ctx.fillRect(0, line - W * 0.002, W, Math.max(2, W * 0.005))

      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
