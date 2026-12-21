/* ERROR DIFFUSION (plan 110 3.2): each pixel takes the palette colour nearest it, and what it missed by goes on to the
   pixels not yet visited, in each method's shares. On the CPU, at the frame's size over the point size. */

/* [dx, dy, share] and the divisor */
export const KERNELS = {
  'floyd-steinberg': { div: 16, taps: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]] },
  atkinson: { div: 8, taps: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]] },
  'jarvis-judice-ninke': { div: 48, taps: [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]] },
  stucki: { div: 42, taps: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]] },
  burkes: { div: 32, taps: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2]] },
  sierra: { div: 32, taps: [[1, 0, 5], [2, 0, 3], [-2, 1, 2], [-1, 1, 4], [0, 1, 5], [1, 1, 4], [2, 1, 2], [-1, 2, 2], [0, 2, 3], [1, 2, 2]] },
}

let work = null
/* px: RGBA bytes, w by h, rows in any order (the kernel runs down them); pal: [[r, g, b] 0 to 1]; out: RGBA bytes */
export function diffuse(px, w, h, method, pal, { gamma = 1, out } = {}) {
  const k = KERNELS[method] ?? KERNELS['floyd-steinberg']
  const n = w * h
  if (!work || work.length < n * 3) work = new Float32Array(n * 3)
  const g = 1 / Math.max(0.05, gamma)
  for (let i = 0; i < n; i++) {
    work[i * 3] = Math.pow(px[i * 4] / 255, g)
    work[i * 3 + 1] = Math.pow(px[i * 4 + 1] / 255, g)
    work[i * 3 + 2] = Math.pow(px[i * 4 + 2] / 255, g)
  }
  const res = out && out.length === n * 4 ? out : new Uint8Array(n * 4)
  const P = pal.length ? pal : [[0, 0, 0], [1, 1, 1]]
  const taps = k.taps.map(([dx, dy, s]) => [dx, dy, s / k.div])
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 3
      const r = work[j], gg = work[j + 1], b = work[j + 2]
      let best = 0, bd = Infinity
      for (let c = 0; c < P.length; c++) {
        const dr = r - P[c][0], dg = gg - P[c][1], db = b - P[c][2]
        const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11
        if (d < bd) { bd = d; best = c }
      }
      const q = P[best]
      res[i * 4] = q[0] * 255; res[i * 4 + 1] = q[1] * 255; res[i * 4 + 2] = q[2] * 255; res[i * 4 + 3] = 255
      const er = r - q[0], eg = gg - q[1], eb = b - q[2]
      for (const [dx, dy, s] of taps) {
        const xx = x + dx, yy = y + dy
        if (xx < 0 || xx >= w || yy >= h) continue
        const t = (yy * w + xx) * 3
        work[t] += er * s; work[t + 1] += eg * s; work[t + 2] += eb * s
      }
    }
  }
  return res
}
