// gradient's checks (plan 59 W3.1): run with `node src/editor/compose/gradient.check.mjs`
import assert from 'node:assert/strict'
import { colorAt, gradientOf, gradientSvg, gradientT, defaultHandles } from './gradient.js'

const bw = [{ pos: 0, color: '#000000' }, { pos: 1, color: '#FFFFFF' }]
const grey = (t) => parseInt(colorAt(bw, t).hex.slice(1, 3), 16)

// the acceptance's ramp: a black to white linear fill on a 200-wide box, left under 20, right over 235, middle 118 to 138
const lin = gradientOf({ kind: 'linear', stops: bw })
const at = (g, x, y) => grey(Math.max(0, Math.min(1, gradientT(g, 200, 100, x, y))))
assert.ok(at(lin, 1, 50) < 20 && at(lin, 199, 50) > 235 && at(lin, 100, 50) >= 118 && at(lin, 100, 50) <= 138)

// the frame: radial is 0 at the centre and 1 on the box's edge; diamond is 1 at an edge middle; angular turns from the first axis
const rad = gradientOf({ kind: 'radial', stops: bw })
assert.ok(Math.abs(gradientT(rad, 200, 100, 100, 50)) < 1e-9 && Math.abs(gradientT(rad, 200, 100, 200, 50) - 1) < 1e-9 && Math.abs(gradientT(rad, 200, 100, 100, 100) - 1) < 1e-9)
const dia = gradientOf({ kind: 'diamond', stops: bw })
assert.ok(Math.abs(gradientT(dia, 200, 100, 150, 75) - 1) < 1e-9)
const ang = gradientOf({ kind: 'angular', stops: bw })
assert.ok(Math.abs(gradientT(ang, 200, 100, 150, 50)) < 1e-9 && Math.abs(gradientT(ang, 200, 100, 100, 99) - 0.25) < 1e-9 && Math.abs(gradientT(ang, 200, 100, 50, 50) - 0.5) < 1e-9)

// old fields read as two stops, conical as angular, elliptical as radial
const old = gradientOf({ kind: 'conical', from: '#FF0000', to: '#0000FF', angle: 90 })
assert.equal(old.kind, 'angular'); assert.equal(old.stops[0].color, '#FF0000'); assert.equal(gradientOf({ kind: 'elliptical' }).kind, 'radial')
assert.deepEqual(defaultHandles('linear', 0), [[0, 0.5], [1, 0.5], [0.5, 0]])

// stops between: three stops, opacity interpolates
const three = [{ pos: 0, color: '#000000' }, { pos: 0.5, color: '#FF0000', opacity: 0.5 }, { pos: 1, color: '#FFFFFF' }]
assert.equal(colorAt(three, 0.5).hex, '#FF0000'); assert.ok(Math.abs(colorAt(three, 0.25).opacity - 0.75) < 1e-9)

// the angular wedges: the wedge holding a point is painted the colour of the point's t, within one 8-bit level
const svg = gradientSvg({ kind: 'angular', stops: bw }, 200, 100)
const wedges = [...svg.matchAll(/fill="(#[0-9A-F]{6})"/g)].map((m) => m[1])
assert.equal(wedges.length, 360)
for (const t of [0.1, 0.37, 0.5, 0.9]) assert.ok(Math.abs(parseInt(wedges[Math.floor(t * 360)].slice(1, 3), 16) - grey(t)) <= 1)
// each kind writes a frame and a paint; a collapsed frame writes the first stop
for (const kind of ['linear', 'radial', 'diamond']) assert.match(gradientSvg({ kind, stops: bw }, 200, 100, 'x'), /matrix\(.*url\(#x-0\)/)
assert.match(gradientSvg({ kind: 'linear', stops: bw, handles: [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] }, 200, 100), /^<rect width="200" height="100" fill="#000000"\/>$/)
console.log('gradient checks pass')
