import { TAU } from '../../editor/lib/util.js'

// The interface board's pixels: every widget draws whole pixels into one small buffer of ink numbers (0 the ground, 1 ink,
// 2 dim), and `flush` paints the buffer over the layer's box. The buffer's size comes from the board, never the screen, so
// the picture is the same live, in the Editor and in an export; the edges snap to the canvas's own pixels.
export const INK = 1
export const DIM = 2

const BAYER8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]
export const bayer = (x, y) => (BAYER8[y & 7][x & 7] + 0.5) / 64

/* a number 0 to 1 from three whole numbers: the only chance a widget has */
export function hash(seed, a, b = 0) {
  let h = Math.imul((seed | 0) + 1, 2654435761) ^ Math.imul(a + 11, 374761393) ^ Math.imul(b + 101, 668265263)
  h = Math.imul(h ^ (h >>> 15), 2246822519)
  h = Math.imul(h ^ (h >>> 13), 3266489917)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export const frac = (x) => x - Math.floor(x)
/* `k` whole turns over the loop, so it closes */
export const osc = (u, k, phase = 0) => Math.sin(TAU * (k * u + phase))
/* a level 0 to 1 that wanders and comes back to its start */
export function level(u, i, seed, speed) {
  const s = Math.max(1, Math.round(speed))
  const v = 0.55 * osc(u, s, hash(seed, i, 1)) + 0.3 * osc(u, s * 2 + (i % 2), hash(seed, i, 2)) + 0.15 * osc(u, s * 3 + 1, hash(seed, i, 3))
  return 0.5 + 0.5 * v
}
/* the mark a level leaves behind it: the highest of the moments just gone, each lower the longer ago it was */
export function peak(u, i, seed, speed) {
  let top = 0
  for (let k = 0; k < 16; k++) top = Math.max(top, level(u - k / 96, i, seed, speed) - k * 0.03)
  return top
}

/* 3 by 5 letters, a row an octal digit */
const FONT = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152',
  K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222',
  U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71111', 8: '75757', 9: '75717',
  ':': '02020', '-': '00700', '.': '00002',
}
/* one letter as its five rows of three bits, for a widget that draws it larger; an unknown one is blank */
export const letterRows = (c) => [...(FONT[c] ?? '00000')].map(Number)
export const textWidth = (s) => Math.max(0, String(s).length * 4 - 1)
/* a text the pixel letters hold whole */
export const lettered = (s) => [...String(s).toUpperCase()].every((c) => c === ' ' || FONT[c])

/* `script`: the board's script (scripts.js), or nothing for Latin, the pixel letters. A script's text is ink set from
   the machine's font; where there is no canvas to set it on, the pixel letters stand in. */
export function pixelBoard(W, H, script = null) {
  const buf = new Uint8Array(W * H)
  /* the slot being drawn: its corner, and the size nothing leaves */
  let ox = 0, oy = 0, cw = W, ch = H
  const dot = (x, y, ink = INK) => {
    x = Math.round(x); y = Math.round(y)
    if (x < 0 || y < 0 || x >= cw || y >= ch) return
    buf[(oy + y) * W + ox + x] = ink
  }
  const g = {
    dot,
    script,
    /* how high a line of text is */
    high: script?.cell ?? 5,
    wide: (s, by = script) => by?.ink(s)?.w ?? textWidth(s),
    /* a number in the script's digits */
    count: (s) => script?.count(s) ?? String(s),
    /* ink set elsewhere, `{ w, h, bits }`, its corner at x, y */
    stamp(set, x, y, ink = INK) {
      for (let j = 0; j < set.h; j++) for (let i = 0; i < set.w; i++) if (set.bits[j * set.w + i]) dot(x + i, y + j, ink)
    },
    within(r) { ox = r.x; oy = r.y; cw = r.w; ch = r.h },
    rect(x, y, w, h, ink = INK) {
      const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y))
      const x1 = Math.min(cw, Math.round(x) + Math.round(w)), y1 = Math.min(ch, Math.round(y) + Math.round(h))
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) buf[(oy + j) * W + ox + i] = ink
    },
    line(x0, y0, x1, y1, ink = INK) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
      for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * (i / n), y0 + (y1 - y0) * (i / n), ink)
    },
    /* a ring `t` wide inside radius `r`; `t` as wide as `r` fills it */
    ring(cx, cy, r, t = 1, ink = INK) {
      const R = Math.ceil(r), out = (r + 0.4) ** 2, inn = Math.max(0, r - t + 0.4) ** 2
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const d = x * x + y * y
        if (d <= out && (d > inn || t >= r)) dot(cx + x, cy + y, ink)
      }
    },
    text(s, x, y, ink = INK, by = script) {
      const set = by?.ink(s)
      if (set) { g.stamp(set, x, y, ink); return }
      String(s).toUpperCase().split('').forEach((c, i) => {
        const rows = FONT[c]
        if (!rows) return
        for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) if ((Number(rows[j]) >> (2 - k)) & 1) dot(x + i * 4 + k, y + j, ink)
      })
    },
    flush(ctx, w, h, inks) {
      const m = ctx.getTransform?.()
      const flat = m && !m.b && !m.c && m.a && m.d
      const X = Array.from({ length: W + 1 }, (_, i) => (flat ? (Math.round(m.a * ((i * w) / W) + m.e) - m.e) / m.a : (i * w) / W))
      const Y = Array.from({ length: H + 1 }, (_, i) => (flat ? (Math.round(m.d * ((i * h) / H) + m.f) - m.f) / m.d : (i * h) / H))
      for (const ink of [DIM, INK]) {
        ctx.fillStyle = inks[ink]
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            if (buf[y * W + x] !== ink) continue
            const from = x
            while (x + 1 < W && buf[y * W + x + 1] === ink) x++
            ctx.fillRect(X[from], Y[y], X[x + 1] - X[from], Y[y + 1] - Y[y])
          }
        }
      }
    },
  }
  return g
}
