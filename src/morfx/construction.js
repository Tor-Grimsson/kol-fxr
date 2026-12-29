/* THE FIELD'S CONSTRUCTION, drawn over the frame (never exported): the point with its two lines, the diagonal to the far
   corner, the field's contours (the frame drawn smaller towards the point) and a handle where a contour meets the
   diagonal. The handles are the falloff curve's own inner points and the reach, so the drawing and the right rail move
   the same settings. */
import { isBinding } from '../editor/params/resolve.js'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const BLUE = '#1d72c2'

/* the corner of the larger side each way */
export const farCorner = (P, w, h) => ({ x: P.x > w / 2 ? 0 : w, y: P.y > h / 2 ? 0 : h })

/* `k` is a contour's size against the frame, 0 to 1: what the handle's percent says */
export function handles(m) {
  const inner = [...new Set(m.curve.map((p) => p.x))].filter((x) => x > 0.001 && x < 0.999)
  return [...inner.map((x) => ({ id: `curve:${x}`, k: (1 - x) * m.reach })), { id: 'reach', k: m.reach }].sort((a, b) => a.k - b.k)
}

/* how far along the diagonal a place is: 0 at the point, 1 at the corner */
export function alongDiagonal(place, P, w, h) {
  const c = farCorner(P, w, h), dx = c.x - P.x, dy = c.y - P.y
  return ((place.x - P.x) * dx + (place.y - P.y) * dy) / (dx * dx + dy * dy)
}

/* a handle dragged to `k`: the settings it changes and the id it has now (a curve point keeps between its neighbours) */
export function dragHandle(m, id, k) {
  if (id === 'reach') return { id, patch: isBinding(m.reach) ? {} : { reach: Math.round(clamp(k, 0.05, 1) * 100) / 100 } }
  const from = Number(id.slice(6))
  const xs = [...new Set(m.curve.map((p) => p.x))].sort((a, b) => a - b), i = xs.indexOf(from)
  if (i < 1) return { id, patch: {} }
  const x = clamp(1 - k / m.reach, xs[i - 1] + 0.02, xs[i + 1] - 0.02)
  return { id: `curve:${x}`, patch: { curve: m.curve.map((p) => (p.x === from ? { ...p, x } : p)) } }
}

export function construction(m, P, w, h) {
  const c = farCorner(P, w, h), u = Math.max(w, h) / 1350
  const rect = (k, attrs) => `<rect x="${(P.x * (1 - k)).toFixed(1)}" y="${(P.y * (1 - k)).toFixed(1)}" width="${(w * k).toFixed(1)}" height="${(h * k).toFixed(1)}" ${attrs}/>`
  const list = handles(m)
  const glow = Array.from({ length: 8 }, (_, i) => rect(((i + 1) / 8) * 0.7 * m.reach, `fill="${BLUE}" opacity="0.02"`)).join('')
  const quiet = [0.5, 0.75].map((k) => rect(k * m.reach, 'opacity="0.35"')).join('')
  const side = c.x > P.x ? 1 : -1
  const dots = list.map(({ id, k }) => {
    const x = P.x + (c.x - P.x) * k, y = P.y + (c.y - P.y) * k, flip = x + 90 * u > w
    return `<g data-morfx-handle="${id}" style="cursor:${side * (c.y > P.y ? 1 : -1) > 0 ? 'nwse' : 'nesw'}-resize"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${26 * u}" fill="transparent" stroke="none"/>
<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${7 * u}" fill="#fff" stroke-width="${3 * u}"/>
<text x="${(x + (flip ? -14 : 14) * u).toFixed(1)}" y="${(y + (y < 40 * u ? 26 : -9) * u).toFixed(1)}" text-anchor="${flip ? 'end' : 'start'}" font-family="system-ui, sans-serif" font-weight="600" font-size="${17 * u}" fill="${BLUE}" stroke="none" style="user-select:none">${Math.round(k * 100)}%</text></g>`
  }).join('')
  return `<g fill="none" stroke="none">${glow}</g><g fill="none" stroke="${BLUE}" stroke-width="${2 * u}" data-morfx-construction="">
<rect x="${u}" y="${u}" width="${w - 2 * u}" height="${h - 2 * u}" stroke-width="${3 * u}"/>
<g stroke-dasharray="${7 * u} ${5 * u}">${quiet}${list.map(({ k }) => rect(k, 'opacity="0.8"')).join('')}</g>
<path d="M${P.x.toFixed(1)} 0V${h}M0 ${P.y.toFixed(1)}H${w}M${P.x.toFixed(1)} ${P.y.toFixed(1)}L${c.x} ${c.y}" opacity="0.7"/>
<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${10 * u}" fill="${BLUE}"/>${dots}</g>`
}
