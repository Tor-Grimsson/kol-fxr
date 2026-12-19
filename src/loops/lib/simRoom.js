/* HOW MANY SIMULATIONS ARE KEPT (plan 105 3.7). A sim is a layer's history, and its buffers are big, so a loop keeps a few and
   drops the oldest. Labs' grid draws nine at once and asks for room for them while it is open. */
let room = 4
export const simRoom = () => room
export const setSimRoom = (n) => { room = n }

/* one set of state per key, the module's own variables swapped in and out: `save()` hands them over, `load(state | null)`
   takes a kept set back or starts afresh. Two layers of one loop each keep their own. */
export function simBank(save, load) {
  const kept = new Map()
  let at
  return (key) => {
    if (key === at) return
    kept.set(at, save())
    load(kept.get(key) ?? null)
    kept.delete(key)
    at = key
    while (kept.size >= room) kept.delete(kept.keys().next().value)
  }
}

/* the share of its size a sim's own buffer is drawn at: 1, or the screen's share where the piece is shown small (the grid) */
export const bufferScale = (ctx) => { const a = ctx.getTransform?.().a ?? 1; return a < 0.7 ? a : 1 }
