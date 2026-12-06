/* AUTO LAYOUT (plan 59 4.3, plan 60 4.1, built as Figma's). A frame or a group with `autoLayout` lays its members (a
 * frame's, the layers carrying its `frameId`; a group's, its children; in list order, bottom first: Figma's first
 * child) out as a stack, in its own turned box when it is turned:
 *
 *   autoLayout: { direction: 'horizontal' | 'vertical' | 'wrap' | 'grid' (plan 95 1.7: `cols` columns, row-major, each
 *                 column as wide as its widest member and each row as tall as its tallest; a fixed size shares the
 *                 room evenly), gapMode: 'auto' (Figma's Auto gap: the members spread over a fixed main size, first
 *                 and last at the padding), stacking: 'first' (Figma's First on top: the list's top member is laid
 *                 first), gap, lineGap (wrap's gap between lines; unset is gap), padding: { top, right, bottom, left },
 *                 alignX, alignY: 0 | 0.5 | 1 (the nine-dot grid, left or top first), sizeW, sizeH: 'fixed' | 'hug' }
 *   a member:   layoutW, layoutH: 'fixed' | 'hug' | 'fill' (unset is fixed)
 *
 * `layoutStack` is the one piece of maths (container and children in, child boxes and the container's size out);
 * `reflowAutoLayout` runs it for every auto layout container after each layer write (state.jsx setLayersTracked, the one
 * place every write passes), so adding, removing, resizing and reordering a member reflow with no per-caller code.
 * ponytail: a container's flip is not read; a flipped auto layout frame lays out as if unflipped. */
import { scalePathNodes } from './path-math'

export const AUTO_LAYOUT = { direction: 'horizontal', gap: 0, padding: { top: 0, right: 0, bottom: 0, left: 0 }, alignX: 0, alignY: 0, sizeW: 'hug', sizeH: 'hug' }
export const autoLayoutOf = (f) => ((f?.type === 'frame' || f?.type === 'group') && f.autoLayout ? { ...AUTO_LAYOUT, ...f.autoLayout, padding: { ...AUTO_LAYOUT.padding, ...f.autoLayout.padding } } : null)

/* box { w, h }, al (autoLayoutOf), kids [{ w, h, layoutW, layoutH }] → { w, h, kids: [{ x, y, w, h }] }, kids'
   x and y relative to the container's top left */
export function layoutStack(box, al, kids) {
  const p = al.padding
  if (al.direction === 'grid') return layoutGrid(box, al, kids)
  const horiz = al.direction !== 'vertical'
  /* main and cross, read as the horizontal case */
  const M = horiz ? 'w' : 'h', C = horiz ? 'h' : 'w'
  const mainHug = (horiz ? al.sizeW : al.sizeH) === 'hug'
  const crossHug = (horiz ? al.sizeH : al.sizeW) === 'hug'
  const padM0 = horiz ? p.left : p.top, padM1 = horiz ? p.right : p.bottom
  const padC0 = horiz ? p.top : p.left, padC1 = horiz ? p.bottom : p.right
  const alignM = horiz ? al.alignX : al.alignY, alignC = horiz ? al.alignY : al.alignX
  const fillM = (k) => (horiz ? k.layoutW : k.layoutH) === 'fill' && !mainHug
  const fillC = (k) => (horiz ? k.layoutH : k.layoutW) === 'fill' && !crossHug
  const gap = al.gap ?? 0, lineGap = al.lineGap ?? gap
  const innerM = box[M] - padM0 - padM1

  /* the lines: one, or (wrap, a fixed width) as many as the members break into */
  const sized = kids.map((k) => ({ m: k[M] ?? 0, c: k[C] ?? 0, k }))
  const lines = []
  if (al.direction === 'wrap' && !mainHug) {
    let line = []
    let used = 0
    for (const s of sized) {
      if (line.length && used + gap + s.m > innerM) { lines.push(line); line = []; used = 0 }
      used += (line.length ? gap : 0) + s.m
      line.push(s)
    }
    if (line.length) lines.push(line)
  } else lines.push(sized)

  /* each line's main sizes (fill shares the leftover) and its cross extent */
  for (const line of lines) {
    const fills = al.direction === 'wrap' ? [] : line.filter((s) => fillM(s.k))
    const fixed = line.reduce((t, s) => t + (fills.includes(s) ? 0 : s.m), 0) + gap * Math.max(0, line.length - 1)
    const share = fills.length ? Math.max(0, innerM - fixed) / fills.length : 0
    for (const s of fills) s.m = share
    /* Auto gap: a fixed main size, more than one member, none filling: the leftover is the gap */
    line.gap = gap
    if (al.gapMode === 'auto' && !mainHug && al.direction !== 'wrap' && !fills.length && line.length > 1) {
      const own = line.reduce((t, s) => t + s.m, 0)
      line.gap = Math.max(0, (innerM - own) / (line.length - 1))
      line.used = own + line.gap * (line.length - 1)
    } else line.used = fixed + share * fills.length
    line.cross = Math.max(0, ...line.filter((s) => !fillC(s.k)).map((s) => s.c))
  }
  const contentM = Math.max(0, ...lines.map((l) => l.used))
  const contentC = lines.reduce((t, l) => t + l.cross, 0) + lineGap * Math.max(0, lines.length - 1)
  const outM = mainHug ? padM0 + contentM + padM1 : box[M]
  const outC = crossHug ? padC0 + contentC + padC1 : box[C]
  const roomM = outM - padM0 - padM1, roomC = outC - padC0 - padC1
  /* one line fills the cross room (Figma's single row); wrapped lines stack and the block takes the alignment */
  if (lines.length === 1) lines[0].cross = roomC

  const boxes = new Map()
  let c = padC0 + (lines.length > 1 ? (roomC - contentC) * alignC : 0)
  for (const line of lines) {
    let m = padM0 + (roomM - line.used) * alignM
    for (const s of line) {
      const cs = fillC(s.k) ? line.cross : s.c
      const cc = c + (line.cross - cs) * alignC
      boxes.set(s, horiz ? { x: m, y: cc, w: s.m, h: cs } : { x: cc, y: m, w: cs, h: s.m })
      m += s.m + line.gap
    }
    c += line.cross + lineGap
  }
  return { w: horiz ? outM : outC, h: horiz ? outC : outM, kids: sized.map((s) => boxes.get(s)) }
}

/* the grid: `cols` columns, members row-major; a hugging axis takes its tracks' own sizes, a fixed one shares its room
   evenly; each member keeps its size (fill takes its cell) and sits in its cell by the alignment */
function layoutGrid(box, al, kids) {
  const p = al.padding, gap = al.gap ?? 0, rowGap = al.lineGap ?? gap
  const cols = Math.max(1, Math.round(al.cols ?? 2)), rows = Math.max(1, Math.ceil(kids.length / cols))
  const hugW = al.sizeW === 'hug', hugH = al.sizeH === 'hug'
  const colW = Array.from({ length: cols }, (_, c) => (hugW ? Math.max(0, ...kids.filter((_, i) => i % cols === c).map((k) => k.w ?? 0)) : Math.max(0, (box.w - p.left - p.right - gap * (cols - 1)) / cols)))
  const rowH = Array.from({ length: rows }, (_, r) => (hugH ? Math.max(0, ...kids.slice(r * cols, r * cols + cols).map((k) => k.h ?? 0)) : Math.max(0, (box.h - p.top - p.bottom - rowGap * (rows - 1)) / rows)))
  const at = (sizes, g, i) => sizes.slice(0, i).reduce((t, v) => t + v + g, 0)
  const out = kids.map((k, i) => {
    const c = i % cols, r = Math.floor(i / cols)
    const w = k.layoutW === 'fill' ? colW[c] : k.w ?? 0, h = k.layoutH === 'fill' ? rowH[r] : k.h ?? 0
    return { x: p.left + at(colW, gap, c) + (colW[c] - w) * al.alignX, y: p.top + at(rowH, rowGap, r) + (rowH[r] - h) * al.alignY, w, h }
  })
  return {
    w: hugW ? p.left + at(colW, gap, cols) - (cols ? gap : 0) + p.right : box.w,
    h: hugH ? p.top + at(rowH, rowGap, rows) - (rows ? rowGap : 0) + p.bottom : box.h,
    kids: out,
  }
}

const near = (a, b) => Math.abs((a ?? 0) - (b ?? 0)) < 1e-6
/* a box write on a member: a path's nodes follow its new size, as a resize scales them */
function placed(l, b) {
  if (near(l.x, b.x) && near(l.y, b.y) && near(l.w, b.w) && near(l.h, b.h)) return l
  const out = { ...l, x: b.x, y: b.y, w: b.w, h: b.h }
  if (l.type === 'path' && Array.isArray(l.nodes) && (!near(l.w, b.w) || !near(l.h, b.h))) {
    const sx = b.w / Math.max(1e-6, l.w), sy = b.h / Math.max(1e-6, l.h)
    out.nodes = scalePathNodes(l.nodes, sx, sy)
    if (l.holes?.length) out.holes = l.holes.map((r) => scalePathNodes(r, sx, sy))
  }
  return out
}

/* a container's turn: page points into its unturned box and back, about its centre */
const turnOf = (f) => { const r = ((Number(f.rotation) || 0) * Math.PI) / 180; return { cos: Math.cos(r), sin: Math.sin(r), cx: f.x + f.w / 2, cy: f.y + f.h / 2 } }
const unturn = (t, x, y) => ({ x: t.cx + (x - t.cx) * t.cos + (y - t.cy) * t.sin, y: t.cy - (x - t.cx) * t.sin + (y - t.cy) * t.cos })
const returnTo = (t, x, y) => ({ x: t.cx + (x - t.cx) * t.cos - (y - t.cy) * t.sin, y: t.cy + (x - t.cx) * t.sin + (y - t.cy) * t.cos })

/* one container's stack after a write: `f` the container, `pf` it before (or undefined), `members` its members as
   written, `prevOf(id)` a member as it was if it was one then, `existed(id)` whether the layer was on the page at all.
   A frame's members stand on the page (its turn applied to each); a group's children stand in the group's own box
   (its turn is the group's). Returns { f, members }, the same objects where nothing moved. */
function settle(f, pf, members, prevOf, existed, live) {
  const group = f.type === 'group'
  if (pf?.autoLayout) {
    const al = f.autoLayout
    const w = al.sizeW === 'hug' && pf.autoLayout.sizeW === 'hug' && !near(f.w, pf.w)
    const h = al.sizeH === 'hug' && pf.autoLayout.sizeH === 'hug' && !near(f.h, pf.h)
    if (w || h) f = { ...f, autoLayout: { ...al, ...(w ? { sizeW: 'fixed' } : {}), ...(h ? { sizeH: 'fixed' } : {}) } }
  }
  members = members.map((m) => {
    const pm = prevOf(m.id)
    if (!pm) return m
    const fw = m.layoutW === 'fill' && !near(m.w, pm.w), fh = m.layoutH === 'fill' && !near(m.h, pm.h)
    return fw || fh ? { ...m, ...(fw ? { layoutW: 'fixed' } : {}), ...(fh ? { layoutH: 'fixed' } : {}) } : m
  })
  const toFill = (k) => members.some((m) => { const pm = prevOf(m.id); return pm && m[k] === 'fill' && pm[k] !== 'fill' })
  if (f.autoLayout.sizeW === 'hug' && toFill('layoutW')) f = { ...f, autoLayout: { ...f.autoLayout, sizeW: 'fixed' } }
  if (f.autoLayout.sizeH === 'hug' && toFill('layoutH')) f = { ...f, autoLayout: { ...f.autoLayout, sizeH: 'fixed' } }
  const al = autoLayoutOf(f)
  /* a member's centre in the container's unturned box (a group's children already stand in it) */
  const t0 = group || !f.rotation ? null : turnOf(f)
  const ox = group ? 0 : f.x, oy = group ? 0 : f.y
  const centre = (m) => { const x = m.x + m.w / 2, y = m.y + m.h / 2; return t0 ? unturn(t0, x, y) : { x, y } }
  const inside = (c) => c.x >= ox && c.x <= ox + f.w && c.y >= oy && c.y <= oy + f.h
  let free = null
  /* one member moved (its size kept) or one layer joined with its centre in the box, the container still: it takes
     its place by its centre along the main axis. A layer joining from outside the box (the layers list) keeps its place
     in the order. */
  if (pf && near(pf.x, f.x) && near(pf.y, f.y)) {
    const moved = members.filter((m) => { const pm = prevOf(m.id); return pm && (!near(pm.x, m.x) || !near(pm.y, m.y)) && near(pm.w, m.w) && near(pm.h, m.h) })
    const joined = members.filter((m) => !prevOf(m.id) && existed(m.id) && inside(centre(m)))
    if (moved.length + joined.length === 1) {
      const k = al.direction === 'vertical' ? 'y' : 'x'
      members = members.map((m, i) => ({ m, i, c: centre(m)[k] })).sort((a, b) => a.c - b.c || a.i - b.i).map((e) => e.m)
      if (al.stacking === 'first') members.reverse()
      if (live) free = moved[0] ?? joined[0]
    }
  }
  const away = free && !inside(centre(free))
  const stack = away ? members.filter((m) => m !== free) : members
  /* a member turned against the container (a layer dropped into a turned frame keeps its own turn, as Figma) takes its
     turned footprint in the stack and keeps its own size; its centre goes to its slot's centre */
  const rel = (m) => (((Number(m.rotation) || 0) - (group ? 0 : Number(f.rotation) || 0)) % 360 + 360) % 360
  const foot = (m) => {
    const r = (rel(m) * Math.PI) / 180, cos = Math.abs(Math.cos(r)), sin = Math.abs(Math.sin(r))
    return sin < 1e-9 ? m : { w: m.w * cos + m.h * sin, h: m.w * sin + m.h * cos }
  }
  /* First on top: the list's last (top) member is laid first */
  const order = al.stacking === 'first' ? [...stack].reverse() : stack
  const out = layoutStack(f, al, order.map(foot))
  /* a turned container grows from its own top left corner, as it lies on the page */
  let fNext = f
  if (!near(f.w, out.w) || !near(f.h, out.h)) {
    fNext = { ...f, w: out.w, h: out.h }
    if (f.rotation) {
      const t = turnOf(f), dx = (out.w - f.w) / 2, dy = (out.h - f.h) / 2
      fNext.x = t.cx + dx * t.cos - dy * t.sin - out.w / 2
      fNext.y = t.cy + dx * t.sin + dy * t.cos - out.h / 2
    }
  }
  const t1 = group || !fNext.rotation ? null : turnOf(fNext)
  const ox1 = group ? 0 : fNext.x, oy1 = group ? 0 : fNext.y
  const laid = members.map((m) => {
    const i = order.indexOf(m)
    if (m === free) return m
    const k = out.kids[i], x = ox1 + k.x, y = oy1 + k.y
    const c = t1 ? returnTo(t1, x + k.w / 2, y + k.h / 2) : null
    if (foot(m) !== m) { const o = c ?? { x: x + k.w / 2, y: y + k.h / 2 }; return placed(m, { x: o.x - m.w / 2, y: o.y - m.h / 2, w: m.w, h: m.h }) }
    return placed(m, { x: c ? c.x - k.w / 2 : x, y: c ? c.y - k.h / 2 : y, w: k.w, h: k.h })
  })
  return { f: fNext, members: laid }
}

const hasStack = (list) => list.some((l) => (l.type === 'frame' && l.autoLayout) || (l.type === 'group' && (l.autoLayout || (Array.isArray(l.children) && hasStack(l.children)))))
const isMember = (l) => l.visible !== false && typeof l.x === 'number'

/* every group's stack in `list` (inner ones first: a hugging group inside another sizes before it is laid) */
function settleGroups(list, prevList, existed, live) {
  let out = list
  list.forEach((l, i) => {
    if (l.type !== 'group' || !Array.isArray(l.children)) return
    const pl = prevList?.find((p) => p.id === l.id)
    let g = l
    const inner = settleGroups(l.children, pl?.children, existed, live)
    if (inner !== l.children) g = { ...g, children: inner }
    if (g.autoLayout) {
      const slots = []
      g.children.forEach((c, j) => { if (isMember(c)) slots.push(j) })
      const was = new Map((pl?.children ?? []).map((c) => [c.id, c]))
      const r = settle(g, pl, slots.map((j) => g.children[j]), (id) => was.get(id), existed, live)
      if (r.f !== g || r.members.some((m, n) => m !== g.children[slots[n]])) {
        const children = [...g.children]
        slots.forEach((j, n) => { children[j] = r.members[n] })
        g = { ...r.f, children }
      }
    }
    if (g !== l) { if (out === list) out = [...list]; out[i] = g }
  })
  return out
}

/* after a write `prev` → `next` (the open page's flat list): every auto layout container's members laid out (a frame's,
   the layers carrying its `frameId`; a group's, its children), and what the write meant read as Figma reads it:
     one member moved (a drag on the stage) takes the place in the order its centre reached, and so does a layer
     dropped into the container;
     a hugging container resized by hand turns fixed on that axis, a filling member resized by hand turns fixed;
     a member set to fill on an axis its container hugs turns the container fixed there (Figma's).
   A turned container lays its members out in its own turned box.
   `live` (a gesture under way, state.jsx's transaction): the one moved member follows the pointer, its box as written,
   the others make room for it, and none for it once its centre is outside the container; the transaction's commit
   settles the stack (a call with prev and next the same). Nothing to lay out, or nothing that moves: the same array. */
export function reflowAutoLayout(prev, next, { live = false } = {}) {
  if (!Array.isArray(next) || !hasStack(next)) return next
  const was = new Map(prev.map((l) => [l.id, l]))
  const ids = new Set()
  const walk = (list) => list.forEach((l) => { ids.add(l.id); if (Array.isArray(l.children)) walk(l.children) })
  walk(prev)
  const existed = (id) => ids.has(id)
  let list = settleGroups(next, prev, existed, live)
  for (const f0 of list) {
    if (f0.type !== 'frame' || !f0.autoLayout) continue
    const f = list.find((l) => l.id === f0.id)
    const slots = []
    list.forEach((l, i) => { if (l.frameId === f.id && isMember(l)) slots.push(i) })
    const prevOf = (id) => { const pm = was.get(id); return pm && pm.frameId === f.id ? pm : undefined }
    const r = settle(f, was.get(f.id), slots.map((i) => list[i]), prevOf, existed, live)
    const changed = r.f !== f || r.members.some((m, i) => m !== list[slots[i]])
    if (!changed) continue
    list = list.map((l) => (l.id === f.id ? r.f : l))
    slots.forEach((at, i) => { list[at] = r.members[i] })
  }
  return list
}

/* SHIFT+A ON LAYERS (Figma's Add auto layout): the stack read off how they lie. Direction is the axis they spread
   along, the order is their order along it, the gap the mean of the gaps between them (0 at least), no padding; the
   frame hugs them where they are. */
export function inferStack(items) {
  const cx = items.map((l) => l.x + l.w / 2), cy = items.map((l) => l.y + l.h / 2)
  const horiz = Math.max(...cx) - Math.min(...cx) >= Math.max(...cy) - Math.min(...cy)
  const k = horiz ? 'x' : 'y', s = horiz ? 'w' : 'h'
  const order = [...items].sort((a, b) => a[k] - b[k])
  const gaps = order.slice(1).map((l, i) => l[k] - (order[i][k] + order[i][s]))
  const gap = gaps.length ? Math.max(0, Math.round(gaps.reduce((t, g) => t + g, 0) / gaps.length)) : 0
  return { order, autoLayout: { ...AUTO_LAYOUT, direction: horiz ? 'horizontal' : 'vertical', gap } }
}
