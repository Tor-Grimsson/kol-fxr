import { uniform, cylinder, streamline, strokeLine, orbitAt } from '../../loops/flow/fieldCore.js'
import { readInk, readPointer, stillWanted } from './ink.js'

/* Labs' Obstacle flow with one more circle, the pointer: the lines bend round it and the other circles make room. With
   reduced motion the circles stand and only the pointer moves them */
export default function flow(canvas) {
  const ctx = canvas.getContext('2d')
  const still = stillWanted()
  const off = []
  let raf = 0, to = null, at = null, size = 0, ink = null
  const offInk = readInk(canvas, (next) => { ink = next })
  const offPointer = readPointer(canvas, (p) => { to = p && [p.x, p.y]; if (p) at ??= to })
  const frame = (ms) => {
    raf = requestAnimationFrame(frame)
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1)
    if (!w || !h) return
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const small = w < 768
    const p = small ? { lines: 32, radius: 0.16, weight: 2 } : { lines: 40, radius: 0.19, weight: 1.25 }
    const m = Math.min(w, h), R = Math.min(p.radius * m, w * 0.115), n = 3, rings = 6, drift = 0.2
    const u = still ? 0.3 : (0.08 + ms / 24000) % 1
    if (to) at = [at[0] + (to[0] - at[0]) * 0.14, at[1] + (to[1] - at[1]) * 0.14]
    size += ((to ? 1 : 0) - size) * 0.1
    if (!to && size < 0.02) { size = 0; at = null }
    const mine = R * size
    const balls = Array.from({ length: n }, (_, i) => {
      const [x, y] = orbitAt(u, w * (i + 0.5) / n, h * (0.3 + 0.4 * ((i * 0.618) % 1)), drift * w * 0.5, drift * h, 1, 1 + (i % 2), i * 2.4)
      const o = (off[i] ??= [0, 0]); let wx = 0, wy = 0
      if (at) { const dx = x - at[0], dy = y - at[1], d = Math.hypot(dx, dy) || 1, push = Math.max(0, R + mine * 1.35 - d); wx = dx / d * push; wy = dy / d * push }
      o[0] += (wx - o[0]) * 0.12; o[1] += (wy - o[1]) * 0.12
      return [x + o[0], y + o[1], R]
    })
    if (at && mine > 1) balls.push([at[0], at[1], mine])
    const field = [uniform(1, 0), ...balls.map(([x, y, r]) => cylinder(x, y, r, 1))]
    const inside = (x, y) => balls.some(([bx, by, r]) => (x - bx) ** 2 + (y - by) ** 2 < r * r * 1.02)
    ctx.fillStyle = ink.bg; ctx.fillRect(0, 0, w, h)
    ctx.lineWidth = p.weight * m / 900 * Math.max(1, 700 / m); ctx.strokeStyle = ink.fg
    for (let i = 0; i < p.lines; i++) strokeLine(ctx, streamline(field, 0, (i + 0.5) * h / p.lines, { step: m / 110, maxSteps: 1400, w, h, stop: inside }))
    ctx.strokeStyle = ink.accent
    for (const [x, y, r] of balls) for (let k = 0; k <= rings; k++) { ctx.beginPath(); ctx.arc(x, y, r * (1 - k / (rings + 1)), 0, Math.PI * 2); ctx.stroke() }
  }
  raf = requestAnimationFrame(frame)
  return () => { cancelAnimationFrame(raf); offInk(); offPointer() }
}
