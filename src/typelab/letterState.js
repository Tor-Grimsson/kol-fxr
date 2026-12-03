/* A LETTER'S OWN STATE (plan 87 3.2, 3.2b): its layers (versions of itself, Glyphs' layers) and the transforms the rail
 * applies to it. Pure functions over the project; the screen holds the state and the undo.
 *
 * What a letter carries of its own is `overrides[ch]` (its centre-line edits, its knots' nibs, its drawn outline) and
 * `own[ch]` (its side-bearings `sbL` and `sbR` and any Shape value it holds apart from the font's). Those two are always
 * the ACTIVE layer, so everything that draws or exports reads the active layer unchanged. `layers[ch]` keeps the others:
 * { active, list: [{ id, name, ghost?, override?, own? }] }, a snapshot on each inactive layer. A letter never given a
 * second layer has no entry: it is its one layer, "Version 1". */

const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)))
const FIRST = { id: 'v1', name: 'Version 1' }

export const layersOf = (project, ch) => project.layers?.[ch] || { active: FIRST.id, list: [FIRST] }

/* the live or drawn state of a letter as it stands (a mark on its layer and its tile) */
export const stateOf = (override) => (override?.kind === 'outline' ? 'drawn' : 'live')

const put = (obj, ch, v) => { const next = { ...(obj || {}) }; if (v == null) delete next[ch]; else next[ch] = v; return next }

/* the active layer's data written into its snapshot, so a switch keeps it */
function stash(project, ch) {
  const L = layersOf(project, ch)
  return { ...L, list: L.list.map((l) => (l.id === L.active ? { ...l, override: clone(project.overrides?.[ch]) ?? null, own: clone(project.own?.[ch]) ?? null } : l)) }
}

export function duplicateLayer(project, ch) {
  const L = stash(project, ch)
  const at = L.list.find((l) => l.id === L.active)
  let n = L.list.length + 1
  while (L.list.some((l) => l.name === `Version ${n}`)) n++
  const id = `v${Date.now().toString(36)}`
  const list = [...L.list, { id, name: `Version ${n}`, override: clone(at.override), own: clone(at.own) }]
  return { ...project, layers: put(project.layers, ch, { active: id, list }) }
}

export function activateLayer(project, ch, id) {
  const L = stash(project, ch)
  const to = L.list.find((l) => l.id === id)
  if (!to || id === layersOf(project, ch).active) return project
  return {
    ...project,
    overrides: put(project.overrides, ch, clone(to.override)),
    own: put(project.own, ch, clone(to.own)),
    layers: put(project.layers, ch, { active: id, list: L.list.map((l) => (l.id === id ? { ...l, ghost: false } : l)) }),
  }
}

export function removeLayer(project, ch, id) {
  const L = layersOf(project, ch)
  if (L.list.length < 2) return project
  const next = id === L.active ? activateLayer(project, ch, L.list.find((l) => l.id !== id).id) : project
  const M = layersOf(next, ch)
  const list = M.list.filter((l) => l.id !== id)
  return { ...next, layers: put(next.layers, ch, list.length > 1 ? { ...M, list } : null) }
}

export const renameLayer = (project, ch, id, name) => {
  const L = layersOf(project, ch)
  return { ...project, layers: put(project.layers, ch, { ...L, list: L.list.map((l) => (l.id === id ? { ...l, name } : l)) }) }
}

export const toggleGhost = (project, ch, id) => {
  const L = layersOf(project, ch)
  return { ...project, layers: put(project.layers, ch, { ...L, list: L.list.map((l) => (l.id === id ? { ...l, ghost: !l.ghost } : l)) }) }
}

/* the inactive layers shown behind their letter: [{ ch, id, override, own }] */
export const ghostsOf = (project) => Object.entries(project.layers || {}).flatMap(([ch, L]) => L.list.filter((l) => l.ghost && l.id !== L.active).map((l) => ({ ch, id: l.id, override: l.override, own: l.own })))

/* ---------- transforms ---------- */

/* a 2x2 matrix [a, b, c, d] about a centre: x' = cx + a(x-cx) + b(y-cy), y' = cy + c(x-cx) + d(y-cy) */
export const MATRIX = {
  scale: (s) => [s, 0, 0, s],
  rotate: (deg) => { const r = (deg * Math.PI) / 180; return [Math.cos(r), -Math.sin(r), Math.sin(r), Math.cos(r)] },
  slant: (deg) => [1, Math.tan((deg * Math.PI) / 180), 0, 1],
  flipH: () => [-1, 0, 0, 1],
  flipV: () => [1, 0, 0, -1],
}
const apply = ([a, b, c, d], cx, cy) => (q) => ({ ...q, x: Math.round(cx + a * (q.x - cx) + b * (q.y - cy)), y: Math.round(cy + c * (q.x - cx) + d * (q.y - cy)) })
const node = (f) => (n) => ({ ...f(n), ...(n.hin && { hin: f(n.hin) }), ...(n.hout && { hout: f(n.hout) }) })

export function boxOf(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  points.forEach((p) => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y) })
  return Number.isFinite(x0) ? { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } : null
}

/* contours (outline nodes with handles), only the nodes whose "c:n" key is in `sel` when one is given; about the
   centre of what moves. A flip of a whole closed contour reverses nothing: the fill rule is nonzero both ways round
   for a mirrored letter's counters, which mirror with it */
export function transformContours(contours, m, sel) {
  const keys = sel?.length ? new Set(sel) : null
  const moving = contours.flatMap((c, ci) => c.filter((_, ni) => !keys || keys.has(`${ci}:${ni}`)))
  const b = boxOf(moving)
  if (!b) return contours
  const f = node(apply(m, b.cx, b.cy))
  return contours.map((c, ci) => c.map((n, ni) => (!keys || keys.has(`${ci}:${ni}`) ? f(n) : n)))
}

/* a live letter's centre lines (its knots), about their centre, so the letter stays live; `k` scales the widths a knot
   holds of its own (its stroke width, its nib), as a Scale scales the pen with the line */
export function transformStrokes(strokes, m, k = 1) {
  const b = boxOf(strokes.flatMap((s) => s.knots))
  if (!b) return strokes
  const f = apply(m, b.cx, b.cy)
  const widths = (q) => (k === 1 ? q : { ...q, ...(q.w != null && { w: q.w * k }), ...(q.nib && { nib: { ...q.nib, w: q.nib.w * k, h: q.nib.h * k } }) })
  return strokes.map((s) => ({ ...s, knots: s.knots.map((q) => widths(f(q))) }))
}

/* align the selected nodes on the edge or centre of their box (Glyphs' align row) */
export function alignContours(contours, sel, how) {
  const keys = new Set(sel)
  const b = boxOf(contours.flatMap((c, ci) => c.filter((_, ni) => keys.has(`${ci}:${ni}`))))
  if (!b) return contours
  const to = { left: ['x', b.x0], hcenter: ['x', b.cx], right: ['x', b.x1], top: ['y', b.y1], vcenter: ['y', b.cy], bottom: ['y', b.y0] }[how]
  return contours.map((c, ci) => c.map((n, ni) => {
    if (!keys.has(`${ci}:${ni}`)) return n
    const d = Math.round(to[1] - n[to[0]])
    const sh = (q) => q && { ...q, [to[0]]: q[to[0]] + d }
    return { ...n, [to[0]]: n[to[0]] + d, ...(n.hin && { hin: sh(n.hin) }), ...(n.hout && { hout: sh(n.hout) }) }
  }))
}
