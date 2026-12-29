/* THE LAYER TREE AS THE CANVAS WALKS IT (plan 106 W2). A group's and a boolean's layers live in its `children`, in its
 * own coordinates, turned and mirrored about its middle; a frame's layers stay on the page and carry its `frameId`.
 * Pure: the canvas, the keys and the store read it, tree.check.mjs holds it. */

/* the shapes that can become a path */
export const CONVERTIBLE_KINDS = new Set(['rect', 'ellipse', 'triangle', 'polygon', 'star', 'line'])

/* [outermost container, …, the layer], or null */
export function pathTo(list, id) {
  for (const l of list) {
    if (l.id === id) return [l]
    if (Array.isArray(l.children)) { const p = pathTo(l.children, id); if (p) return [l, ...p] }
  }
  return null
}
export const layerAt = (list, id) => pathTo(list, id)?.at(-1) ?? null
/* the groups round a layer, outermost first */
export const containersOf = (list, id) => pathTo(list, id)?.slice(0, -1) ?? []

const turned = (c) => !!(c.rotation || c.flipX || c.flipY)
const mid = (c) => [(c.w ?? 0) / 2, (c.h ?? 0) / 2]
const rad = (c) => ((c.rotation ?? 0) * Math.PI) / 180
/* a step or a point from the page into the containers' own space, outermost first */
export function localStep(containers, dx, dy) {
  for (const c of containers) {
    const r = -rad(c), x = dx * Math.cos(r) - dy * Math.sin(r), y = dx * Math.sin(r) + dy * Math.cos(r)
    dx = c.flipX ? -x : x; dy = c.flipY ? -y : y
  }
  return [dx, dy]
}
export function localPoint(containers, x, y) {
  for (const c of containers) {
    const [mx, my] = mid(c), [dx, dy] = localStep([c], x - (c.x ?? 0) - mx, y - (c.y ?? 0) - my)
    x = dx + mx; y = dy + my
  }
  return [x, y]
}
/* a layer's box on the page */
export function pageBox(list, id) {
  const path = pathTo(list, id)
  if (!path) return null
  const l = path.at(-1)
  let { x = 0, y = 0, w = 0, h = 0, rotation = 0 } = l
  for (const c of path.slice(0, -1).reverse()) {
    const [mx, my] = mid(c), r = rad(c)
    const dx = (x + w / 2 - mx) * (c.flipX ? -1 : 1), dy = (y + h / 2 - my) * (c.flipY ? -1 : 1)
    x = (c.x ?? 0) + mx + dx * Math.cos(r) - dy * Math.sin(r) - w / 2
    y = (c.y ?? 0) + my + dx * Math.sin(r) + dy * Math.cos(r) - h / 2
    rotation = (c.rotation ?? 0) + rotation * (!!c.flipX !== !!c.flipY ? -1 : 1)
  }
  return { x, y, w, h, rotation }
}
export const isTurned = (containers) => containers.some(turned)

const free = (l) => !l.locked && l.visible !== false
/* what Enter goes into: a frame's or a container's free layers */
export const insideOf = (list, id) => {
  const l = layerAt(list, id)
  if (l?.type === 'frame') return list.filter((m) => m.frameId === id && free(m)).map((m) => m.id)
  return (l?.children ?? []).filter(free).map((m) => m.id)
}
/* what Shift+Enter goes out to: the container, else the frame */
export const outsideOf = (list, id) => {
  const path = pathTo(list, id)
  if (!path) return null
  if (path.length > 1) return path.at(-2).id
  const f = path[0].frameId
  return f && list.some((l) => l.id === f) ? f : null
}
/* the layers beside one, itself included, bottom first; with no id the page's outer ones */
export const besideOf = (list, id) => {
  const path = id ? pathTo(list, id) : null
  if (path?.length > 1) return path.at(-2).children
  const f = path ? outsideOf(list, id) : null
  return list.filter((l) => (f ? l.frameId === f : l.type === 'frame' || !l.frameId || !list.some((m) => m.id === l.frameId)))
}
export const freeBeside = (list, id) => besideOf(list, id).filter(free).map((l) => l.id)

/* WHICH LAYER A PRESS PICKS, from the ones under it, outermost first: the outermost, until something inside a group is
   selected, when that group is open and its own layers are picked; `deep` (Cmd) picks the innermost */
export function pickOf(chain, selectedIds, list, deep = false) {
  if (!chain.length) return null
  if (deep) return chain.at(-1)
  const open = new Set(selectedIds.flatMap((id) => containersOf(list, id).map((c) => c.id)))
  let i = 0
  while (i < chain.length - 1 && open.has(chain[i])) i++
  return chain[i]
}

/* A GROUP HUGS ITS LAYERS: one whose layers changed since `prev` takes their box again, nothing moving on the page */
export function refitGroups(prev, next) {
  if (prev === next) return next
  const was = new Map()
  const note = (list) => list.forEach((l) => { if (l.children) { was.set(l.id, l.children); note(l.children) } })
  note(prev)
  const walk = (list) => {
    let hit = false
    const out = list.map((l) => {
      if (!Array.isArray(l.children) || !was.has(l.id) || was.get(l.id) === l.children) return l
      const children = walk(l.children)
      const boxes = children.filter((c) => typeof c.x === 'number' && c.w != null)
      const g = children === l.children ? l : { ...l, children }
      if (l.type !== 'group' || !boxes.length) { if (g !== l) hit = true; return g }
      const x0 = Math.min(...boxes.map((c) => c.x)), y0 = Math.min(...boxes.map((c) => c.y))
      const w = Math.max(...boxes.map((c) => c.x + c.w)) - x0, h = Math.max(...boxes.map((c) => c.y + (c.h ?? 0))) - y0
      if (Math.abs(x0) < 1e-6 && Math.abs(y0) < 1e-6 && Math.abs(w - l.w) < 1e-6 && Math.abs(h - l.h) < 1e-6) { if (g !== l) hit = true; return g }
      hit = true
      const m = pageBox([{ ...l, children: [{ id: 'fit', x: x0, y: y0, w, h }] }], 'fit')
      return { ...l, x: m.x, y: m.y, w, h, children: children.map((c) => (typeof c.x === 'number' ? { ...c, x: c.x - x0, y: c.y - y0 } : c)) }
    })
    return hit ? out : list
  }
  return walk(next)
}

/* what a move of `ids` carries: each free layer with where it starts and the groups it is in, a frame with its free
   layers; a layer in a picked group rides with the group */
export function movedWith(list, ids) {
  const all = new Set(ids)
  for (const id of ids) if (list.find((l) => l.id === id)?.type === 'frame') list.forEach((m) => m.frameId === id && all.add(m.id))
  return [...all].flatMap((id) => {
    const path = pathTo(list, id), l = path?.at(-1)
    if (!l || l.locked || typeof l.x !== 'number' || typeof l.y !== 'number' || path.slice(0, -1).some((c) => all.has(c.id))) return []
    return [{ id, startBox: { x: l.x, y: l.y }, within: path.slice(0, -1) }]
  })
}
