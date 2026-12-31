// The sandpile identity. Stable piles on a region form a group: add two, topple, and the result is stable again. Its zero is
// no empty table but a fractal that fits the region: with S for toppling to rest and m for three grains on every cell,
//   e = S(2m - S(2m)).
// Both topplings run in view, from the rim inward. Then sand is poured on, the pattern takes it, and the count begins again.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, roleRGB, stampGrid } from '../common.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 60, max: 180, default: 120, step: 10, label: 'grid' },
  { key: 'sweeps', type: 'int', min: 5, max: 80, default: 40, step: 5, label: 'toppling speed' },
  { key: 'pour', type: 'int', min: 0, max: 40, default: 10, step: 1, label: 'sand poured on top' },
  { key: 'hold', type: 'range', min: 1, max: 15, default: 6, step: 0.5, label: 'seconds before it starts over' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_soc_02_identity = {
  id: 'r2-soc-02-identity',
  name: 'Sandpile identity',
  repo: 'Levine, Pegden & Smart 2016',
  summary: 'The identity element of the sandpile group, computed in view: a four colour fractal that fits the region exactly, then bends under new sand and is worked out again.',
  helps: 'Every outline has its own identity, so every letter gets its own carpet.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['sweeps', 'pour', 'hold', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const k = num(params, 'res', 120) / Math.max(sdf.w, sdf.h)
    /* odd both ways, so the symmetry has a middle; one empty rim cell is the sink */
    const gw = (Math.max(8, Math.round(sdf.w * k)) | 1) + 2, gh = (Math.max(8, Math.round(sdf.h * k)) | 1) + 2, N = gw * gh
    const Z = new Int32Array(N), M = new Int32Array(N), isIn = new Uint8Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x
      if (sdf.sample(((x - 0.5) / (gw - 2)) * (sdf.w - 1), ((y - 0.5) / (gh - 2)) * (sdf.h - 1)) < 0) { isIn[i] = 1; cells[n++] = i }
    }
    cells = cells.slice(0, n)

    /* one sweep; a tall cell sends all it can at once, which changes nothing in the end (the group is abelian) */
    function sweep(back) {
      let moved = 0
      for (let c = 0; c < n; c++) {
        const i = cells[back ? n - 1 - c : c], z = Z[i]
        if (z < 4) continue
        const q = z >> 2
        Z[i] = z & 3; Z[i - 1] += q; Z[i + 1] += q; Z[i - gw] += q; Z[i + gw] += q
        moved++
      }
      return moved
    }
    /* stage 0 topples 2m, 1 topples 2m - S(2m), 2 is the identity under new sand */
    let stage = 0, since = 0
    const fill = () => { for (let c = 0; c < n; c++) Z[cells[c]] = 6; stage = 0 }
    const second = () => { for (let c = 0; c < n; c++) { const i = cells[c]; Z[i] = 6 - Z[i] } stage = 1 }
    fill()
    /* the first count is done before the first frame */
    for (let it = 0; it < 30000 && sweep(it & 1); it++);
    M.set(Z)
    second()
    for (let it = 0; it < 500; it++) sweep(it & 1)

    const buf = document.createElement('canvas')
    buf.width = gw - 2; buf.height = gh - 2
    const bc = buf.getContext('2d'), img = bc.createImageData(gw - 2, gh - 2), px = new Uint32Array(img.data.buffer)
    const pack = (c) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0
    const at = { x: 0, y: 0 }
    let prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1), sweeps = num(params, 'sweeps', 40)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      /* the hand pours a thin stream; a press drops a load that has to find its way out to the rim */
      const pour = ptr ? Math.round(4 + 10 * interact) : stage === 2 ? num(params, 'pour', 10) : 0
      const hx = 1 + (ptr ? ptr.x / sdf.w : 0.5 + 0.3 * Math.sin(t * 0.5)) * (gw - 2), hy = 1 + (ptr ? ptr.y / sdf.h : 0.5 + 0.34 * Math.cos(t * 0.37)) * (gh - 2)
      for (let j = 0; j < pour; j++) {
        const x = (hx + (rng() - 0.5) * 5) | 0, y = (hy + (rng() - 0.5) * 5) | 0, i = y * gw + x
        if (x > 0 && y > 0 && x < gw - 1 && y < gh - 1 && isIn[i]) Z[i]++
      }
      if (down && !prevDown) { at.x = hx; at.y = hy; stampGrid(gw, gh, at, 3 + 4 * interact, (i, w) => { if (isIn[i]) Z[i] += Math.round(60 * w * interact) }) }
      prevDown = down

      let moved = 1
      for (let it = 0; it < sweeps && moved; it++) moved = sweep(it & 1)
      if (stage === 0 && !moved) second()
      else if (stage === 1 && !moved) { stage = 2; since = t }
      else if (stage === 2 && t - since > num(params, 'hold', 6)) {
        /* the kept S(2m) is taken off twice the full table again, so the fractal is always one toppling away */
        for (let c = 0; c < n; c++) Z[cells[c]] = 6 - M[cells[c]]
        stage = 1
      }

      const tone = [pack(roleRGB('bg')), pack(roleRGB('dim')), pack(roleRGB('accent')), pack(roleRGB('warm'))], hot = pack(roleRGB('fg'))
      for (let y = 1, o = 0; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++, o++) {
        const i = y * gw + x
        px[o] = !isIn[i] ? 0 : Z[i] > 3 ? hot : tone[Z[i] < 0 ? 0 : Z[i]]
      }
      bc.putImageData(img, 0, 0)
      clear(ctx, W, H)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(buf, 0, 0, W, H)
      ctx.imageSmoothingEnabled = true
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
