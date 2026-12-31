// THE 3D SHAPES (plan 120 1.3): the one list the 3D scene's Primitive dropdown draws, and the maths of the shapes the
// engine does not get from three.js. Two groups: the shapes built here, and the model files in the media bucket.
// No three.js and no React in this file: the catalog reads it for the pickers, the engine for the geometry, and a check
// runs it in node.

const TAU = Math.PI * 2

/* Group one: the shapes the engine builds. `mesh` is the model the layer carries in `meshSrc` (the default file, or one
   the FX source hands in), so a saved file's Model still opens. */
export const PRIMITIVES = [
  { id: 'box', label: 'Cube' },
  { id: 'sphere', label: 'Sphere' },
  { id: 'torus', label: 'Torus' },
  { id: 'torusKnot', label: 'Torus knot' },
  { id: 'torusLink', label: 'Torus link' },
  { id: 'dehnTwist', label: 'Dehn twist' },
  { id: 'cone', label: 'Cone' },
  { id: 'cylinder', label: 'Cylinder' },
  { id: 'icosahedron', label: 'Icosahedron' },
  { id: 'octahedron', label: 'Octahedron' },
  { id: 'dodecahedron', label: 'Dodecahedron' },
  { id: 'mesh', label: 'Model' },
]

/* Group two: a model in the bucket is the value `mesh:<url>`, so the layer holds the file's address itself and opens
   with no list read. */
const MODEL = 'mesh:'
export const MODEL_FILE = /\.(glb|gltf|obj|stl)$/i
export const MODEL_BUCKET = 'r2'
export const MODEL_PREFIX = 'kol-3d/'
export const modelValue = (url) => MODEL + url
export const modelUrlOf = (primitive) => (typeof primitive === 'string' && primitive.startsWith(MODEL) ? primitive.slice(MODEL.length) : null)
/* the engine's own id for a dropdown value: every bucket model is the `mesh` geometry */
export const primitiveIdOf = (primitive) => (modelUrlOf(primitive) ? 'mesh' : primitive)
const labelOf = (key) => { const s = key.split('/').pop().replace(MODEL_FILE, '').replace(/[-_]+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1) }

/* the bucket's rows as dropdown options; rows that are not a model file are left out */
export function modelOptions(rows, urlOf) {
  return rows.filter((r) => MODEL_FILE.test(r.key)).map((r) => ({ value: modelValue(urlOf(r)), label: labelOf(r.key) }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

const FIRST = PRIMITIVES.map((p) => ({ value: p.id, label: p.label }))
let options = FIRST
let asked = false
const heard = new Set()

/* The whole dropdown as a store a rail can subscribe to: group one at once, group two after a divider when the bucket
   has answered. The bucket is read once, on the first subscriber. A list that cannot be read (no network, a store that
   wants a sign-in) leaves group two out, without an error; Model in group one still loads the default file. */
export const shapeOptions = {
  get: () => options,
  subscribe(fn) {
    heard.add(fn)
    if (!asked) { asked = true; readBucket() }
    return () => heard.delete(fn)
  },
}
async function readBucket() {
  try {
    const { getMediaClient } = await import('../../editor/library/mediaLibrary.js')
    const client = getMediaClient()
    const rows = await client.listMedia(MODEL_PREFIX, { bucket: MODEL_BUCKET })
    const models = modelOptions(rows, (r) => client.mediaUrl(r, MODEL_BUCKET))
    if (!models.length) return
    options = [...FIRST, { divider: true }, ...models]
    for (const fn of heard) fn()
  } catch { /* group two stays empty */ }
}

/* THE HOST'S SEAM. `shapeGeom`: the settings that rebuild the geometry, under the engine's names. `shapeLive`: the ones
   the engine reads every frame. Both take the layer's flat params. */
export function shapeGeom(params) {
  return {
    tube: params.tube ?? 0.32, p: params.pWinds ?? 2, q: params.qWinds ?? 3, detail: params.detail ?? 0, knotTube: params.knotTube ?? 0.26,
    linkP: params.linkP ?? 3, linkQ: params.linkQ ?? 6, linkWidth: params.linkWidth ?? 0.55, linkTube: params.linkTube ?? 0.46,
    dehnTube: params.dehnTube ?? 0.6, collar: params.collar ?? 0.45,
  }
}
export function shapeLive(params) {
  return {
    stripeColor: params.stripeColor, ropeStripes: params.ropeStripes ?? 0, stripes: params.stripes ?? 14,
    twist: params.twist ?? 2, twistSwing: params.twistSwing ?? 1, linkRoll: params.linkRoll ?? 1,
  }
}

const gcd = (a, b) => { while (b) { const s = b; b = a % b; a = s } return a }
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

/* TORUS LINK T(p, q). With d = gcd(p, q) the curve falls into d closed loops, each a T(p/d, q/d) moved 2 pi k / p round
   the tube; no two can be pulled apart. Each loop is a ribbon lying in the torus: a flat ellipse in section, its long
   axis along normal x tangent, so it is a closed solid with a smooth normal everywhere. */
export const LINK_ALONG = 720   /* steps along all the loops together */
export const LINK_ROUND = 12    /* steps round a ribbon's section */
const LINK_SIZE = 0.92          /* the outer radius, inside the default camera on an upright frame */
export function linkCounts(p, q) {
  p = Math.max(1, Math.round(p)); q = Math.max(1, Math.round(q))
  const d = gcd(p, q)
  const n = Math.floor(LINK_ALONG / d)
  return { p, q, d, pd: p / d, qd: q / d, n, verts: d * n * LINK_ROUND }
}
/* Writes position, normal and stripe (three floats a vertex each) for vertex (s, i, j) at ((s * n) + i) * LINK_ROUND + j.
   `shift` rolls every ribbon round the tube. stripe.x is the loop's place in the set, 0 to 1. */
export function fillLink(pos, nor, stripe, { p, q, width = 0.55, tube = 0.46 }, shift = 0) {
  const c = linkCounts(p, q)
  const R = LINK_SIZE / (1 + tube), r = R * tube
  /* the ribbons share the tube: at full width they just touch */
  const half = (Math.PI * r * width) / c.p / Math.sqrt(1 + ((c.qd * r) / (c.pd * R)) ** 2)
  const thick = Math.min(half * 0.5, r * 0.1)
  let o = 0
  for (let s = 0; s < c.d; s++) {
    const turn = (TAU * s) / c.p + shift, level = c.d > 1 ? s / (c.d - 1) : 0
    for (let i = 0; i < c.n; i++) {
      const u = (i / c.n) * TAU, th = c.pd * u, ph = c.qd * u + turn
      const ct = Math.cos(th), st = Math.sin(th), cf = Math.cos(ph), sf = Math.sin(ph), ring = R + r * cf
      const nx = cf * ct, ny = cf * st, nz = sf
      let tx = -ring * c.pd * st - r * c.qd * sf * ct, ty = ring * c.pd * ct - r * c.qd * sf * st, tz = r * c.qd * cf
      const tl = 1 / Math.hypot(tx, ty, tz); tx *= tl; ty *= tl; tz *= tl
      const wx = ny * tz - nz * ty, wy = nz * tx - nx * tz, wz = nx * ty - ny * tx
      const px = ring * ct, py = ring * st, pz = r * sf
      for (let j = 0; j < LINK_ROUND; j++) {
        const a = (j / LINK_ROUND) * TAU, ca = Math.cos(a), sa = Math.sin(a)
        pos[o] = px + wx * half * ca + nx * thick * sa
        pos[o + 1] = py + wy * half * ca + ny * thick * sa
        pos[o + 2] = pz + wz * half * ca + nz * thick * sa
        let gx = wx * thick * ca + nx * half * sa, gy = wy * thick * ca + ny * half * sa, gz = wz * thick * ca + nz * half * sa
        const gl = 1 / Math.hypot(gx, gy, gz); gx *= gl; gy *= gl; gz *= gl
        nor[o] = gx; nor[o + 1] = gy; nor[o + 2] = gz
        if (stripe) { stripe[o] = level; stripe[o + 1] = 0; stripe[o + 2] = 0 }
        o += 3
      }
    }
  }
  return c
}
export function linkIndex(c) {
  const out = new Uint32Array(c.d * c.n * LINK_ROUND * 6)
  let k = 0
  for (let s = 0; s < c.d; s++) for (let i = 0; i < c.n; i++) for (let j = 0; j < LINK_ROUND; j++) {
    const at = (ii, jj) => (s * c.n + (ii % c.n)) * LINK_ROUND + (jj % LINK_ROUND)
    const a = at(i, j), b = at(i, j + 1), e = at(i + 1, j), f = at(i + 1, j + 1)
    out[k++] = a; out[k++] = b; out[k++] = e
    out[k++] = b; out[k++] = f; out[k++] = e
  }
  return out
}
/* a roll of one whole step carries every ribbon onto itself, so a loop of whole steps is seamless */
export const linkRollStep = (p, q) => TAU / linkCounts(p, q).pd

/* DEHN TWIST. A torus whose stripes run the long way, sheared round the tube by a turn that grows round the ring:
   (u, v) -> (u, v + T f(u)), f rising from 0 to 1. The surface itself never moves; only where the stripes lie does.
   A stripe pattern closes at the cut only when T times the stripe pairs is a whole number, and no smooth family of
   closed patterns joins two such numbers. So the stripes here always carry the nearest whole number K: over the ring
   they follow T, and in a short collar at the cut they bend by the rest, at most half a pair, to meet. When T passes
   half way between two whole numbers the collar's pattern for K fades into the one for K + 1, which differ only inside
   the collar. At the cut both close, so no wedge is drawn at any T.
   A vertex carries stripe = (v as 0 to 1, f(u), c(u)); the phase in stripe pairs is their dot with dehnPhase's a or b. */
export const DEHN_RING = 192    /* steps round the ring */
export const DEHN_TUBE = 96     /* steps round the tube */
const DEHN_SIZE = 0.92
const DEHN_COLLAR = 0.07        /* the collar's reach either side of the cut, as a part of the ring */
/* the shear's share at u: the flat piece's own, `hold` gathering it away from the cut */
export function dehnShear(u, hold = 0.45) {
  const soft = u * u * u * (u * (u * 6 - 15) + 10)
  return u + (soft - u) * hold
}
/* the collar's share at u: -0.5 at the cut's near side, 0 over the ring, 0.5 at its far side */
export function dehnCollar(u) {
  if (u < DEHN_COLLAR) return smooth((u + DEHN_COLLAR) / (2 * DEHN_COLLAR)) - 1
  if (u > 1 - DEHN_COLLAR) return smooth((u - (1 - DEHN_COLLAR)) / (2 * DEHN_COLLAR))
  return 0
}
/* the two patterns at twist T (in turns) and their blend: mix 0 is all `a`, and at the half way point both sit at 0.5 */
export function dehnPhase(T, stripes) {
  const pairs = Math.max(1, Math.round(stripes / 2))
  const s = pairs * T, K = Math.round(s), rest = s - K, side = rest < 0 ? -1 : 1
  return { pairs, a: [pairs, -s, rest], b: [pairs, -s, rest - side], mix: 0.5 * smooth((Math.abs(rest) - 0.3) / 0.2) }
}
export const dehnCounts = () => ({ verts: (DEHN_RING + 1) * (DEHN_TUBE + 1) })
export function fillDehn(pos, nor, stripe, { tube = 0.6, collar = 0.45 }) {
  const R = DEHN_SIZE / (1 + tube), r = R * tube
  let o = 0
  for (let i = 0; i <= DEHN_RING; i++) {
    const u = i / DEHN_RING, ct = Math.cos(u * TAU), st = Math.sin(u * TAU), f = dehnShear(u, collar), c = dehnCollar(u)
    for (let j = 0; j <= DEHN_TUBE; j++) {
      const v = j / DEHN_TUBE, cf = Math.cos(v * TAU), sf = Math.sin(v * TAU), ring = R + r * cf
      pos[o] = ring * ct; pos[o + 1] = ring * st; pos[o + 2] = r * sf
      nor[o] = cf * ct; nor[o + 1] = cf * st; nor[o + 2] = sf
      stripe[o] = v; stripe[o + 1] = f; stripe[o + 2] = c
      o += 3
    }
  }
}
export function dehnIndex() {
  const out = new Uint32Array(DEHN_RING * DEHN_TUBE * 6), row = DEHN_TUBE + 1
  let k = 0
  for (let i = 0; i < DEHN_RING; i++) for (let j = 0; j < DEHN_TUBE; j++) {
    const a = i * row + j, b = a + row, c = a + 1, e = b + 1
    out[k++] = a; out[k++] = b; out[k++] = c
    out[k++] = c; out[k++] = b; out[k++] = e
  }
  return out
}
/* the twist at the loop's place u: it starts full, swings to the other hand and back a whole number of times a loop,
   so the loop is seamless; 0 swings holds it */
export const dehnTwistAt = (u, twist, swings) => (Math.round(swings) > 0 ? twist * Math.cos(TAU * u * Math.round(swings)) : twist)
