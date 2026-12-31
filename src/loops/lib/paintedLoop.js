/* A GRADIENT ON A FLAT PIECE'S COLOUR (plan 121 1.3). The piece knows nothing of it: it is drawn once with its painted
 * colours black, and once more for each with that one white. What lies between the two is how much of the colour stands at
 * each pixel, so its gradient goes exactly there and every other colour, the piece's own black and white and its shading
 * included, stays as it was (`layColour`, penrose/crisp.js). `paintKeys` on a def (registry.js) are its colours by key,
 * five at most, the background first; `paintParams` gives the settings under which its colour rows act. */
import { holdClock } from '../../editor/params/clock.js'
import { layColour } from '../penrose/crisp.js'
import { isPaint, paintKey, paintSet } from './paints.js'

const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v)
const kept = new Map()
function canvasFor(id, W, H) {
  let c = kept.get(id)
  if (c) kept.delete(id); else c = document.createElement('canvas')
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
  kept.set(id, c)
  if (kept.size > 24) kept.delete(kept.keys().next().value)
  return c
}

/* does the layer hold a gradient this piece draws? */
export const loopPainted = (loop, p) => !!loop?.paintKeys?.some((k) => k && isPaint(p[paintKey(k)]))

/* draws the piece with its gradients and says so, or does nothing and says false. `frame(ctx, params)` draws one frame. */
export function drawPaintedLoop(ctx, loop, w, h, layer, frame) {
  if (typeof document === 'undefined' || !loopPainted(loop, layer)) return false
  const p = loop.paintParams?.(layer) ?? layer
  /* the background switched off arrives as a clear colour: no gradient there, and what is not drawn stays clear */
  const ground = !!loop.paintGround && isHex(p[loop.paintGround])
  const roles = loop.paintKeys.map((k) => (k && isHex(p[k]) ? k : null)), set = paintSet(p, w, h, p, [], roles)
  if (!set) return false
  const painted = roles.map((k, i) => [k, i]).filter(([k]) => k && isPaint(p[paintKey(k)]))
  const m = ctx.getTransform?.(), sx = m ? Math.hypot(m.a, m.b) || 1 : 1, sy = m ? Math.hypot(m.c, m.d) || 1 : 1
  const W = Math.max(1, Math.round(w * sx)), H = Math.max(1, Math.round(h * sy))
  const black = { ...p, ...Object.fromEntries(painted.map(([k]) => [k, '#000000'])) }
  /* a shape's older Fill makes a gradient of its own between two colours: one gradient at a time */
  if (loop.params.some((q) => q.key === 'fill' && q.options?.some((o) => o.value === 'solid'))) black.fill = 'solid'
  const shot = (name, q) => {
    const c = canvasFor(`${layer.id}|${loop.id}|${name}`, W, H), g = c.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, W, H)
    g.setTransform(W / w, 0, 0, H / h, 0, 0)
    /* a piece whose colours stay in a trail of its own (`paintTrail`) keeps one for each time it is drawn */
    frame(g, loop.paintTrail ? { ...q, id: `${layer.id}|${name}` } : q)
    return c
  }
  /* the clock stands while the frame is drawn more than once, so a piece that moves by it moves once */
  holdClock(() => {
    const off = shot('off', black)
    let sofar = off
    for (const [k, i] of painted) {
      const laid = layColour(off, shot(`on ${k}`, { ...black, [k]: '#ffffff' }), sofar, set, i, ground)
      sofar = canvasFor(`${layer.id}|${loop.id}|sofar`, W, H)
      const g = sofar.getContext('2d')
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, W, H)
      g.drawImage(laid, 0, 0)
    }
    if (!ground) ctx.clearRect(0, 0, w, h)
    ctx.drawImage(sofar, 0, 0, w, h)
  })
  return true
}
