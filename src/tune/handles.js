/* HANDLES YOU CAN READ (plan 113 2.5): a handle's mark says its kind by shape (size a square, angle a diamond, place a
   circle), and handles that would land within 20px of each other on screen are set apart along their own axis, a line
   back to the true point. Board units in, `k` screen pixels to a unit. Pure, so the check can run it in Node. */
export const MIN_PX = 20

/* a kind's shape on KOL's OverlayMark */
export const SHAPES = { size: 'square', angle: 'diamond', place: 'round' }

/* the System's six handles: the kind and the axis each moves along (system.js systemDrag) */
export const SYSTEM_HANDLES = {
  y: { kind: 'size', axis: [1, 0], name: 'y, the first radius' }, axisAt: { kind: 'place', axis: [1, 0], name: 'axis' },
  x: { kind: 'size', axis: [0, 1], name: 'x, the step' }, angle: { kind: 'angle', axis: [0, 1], name: 'angle' },
  footAt: { kind: 'place', axis: [1, 0], name: 'foot at' }, footSize: { kind: 'size', axis: [1, 0], name: 'foot size' },
}

/* `hs`: [{ k, p: [x, y], axis: [ax, ay] }] → the same with `at`, where each is drawn; `p` stays the true point */
export function spread(hs, k = 1, min = MIN_PX) {
  const gap = min / k, placed = []
  const clear = (q) => placed.every((o) => Math.hypot(o.at[0] - q[0], o.at[1] - q[1]) >= gap)
  for (const h of hs) {
    const [ax, ay] = h.axis ?? [1, 0], len = Math.hypot(ax, ay) || 1, u = [ax / len, ay / len]
    let at = h.p
    for (let n = 1; n < 40 && !clear(at); n++) {
      const s = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (gap + 2 / k)
      at = [h.p[0] + u[0] * s, h.p[1] + u[1] * s]
    }
    placed.push({ ...h, at })
  }
  return placed
}
/* the closest two drawn handles, in screen pixels */
export const closest = (hs, k = 1) => {
  let best = Infinity
  for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) best = Math.min(best, Math.hypot(hs[i].at[0] - hs[j].at[0], hs[i].at[1] - hs[j].at[1]) * k)
  return best
}
