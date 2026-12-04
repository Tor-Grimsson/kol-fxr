/* Letter skeletons from parameters, font units, y up, origin at the
 * left edge of the ink (side-bearings are added by the engine).
 * Each letter returns { strokes: [{ knots, closed }] }. */

/* Shared measures for the lowercase. */
export function measures(p) {
  const W = p.weight
  const hair = Math.max(8, W * (1 - p.contrast))
  const counter = 300 * p.width
  return { W, hair, counter, over: p.overshoot, xh: p.xHeight }
}

/* DRAWN FROM DYLGJUR (plan 91 12.1). A letter's centre line as knots fitted over TG Dylgjur's own outline at the
 * defaults, each [u, v, f, type, tag?]: x = u · (stem + counter), so width and weight move it; y = v · x-height up to
 * 1, on from the x-height to the ascender between 1 and 2, down to the descender between 0 and -1, so the metrics move
 * it; the width there f of the way from the stem's weight to the hairline, so weight and contrast move it. A tag lets
 * a parameter move the knot: 'arch' (where an arch leaves its stem) by arch, 'ap' (a terminal) by aperture. A closed
 * line's curve knots stand out from its middle by roundness. `sb` is the letter's side-bearings over the font's, as
 * Dylgjur spaces it */
const yOf = (v, p) => (v <= 0 ? -v * p.descender : v <= 1 ? v * p.xHeight : p.xHeight + (v - 1) * (p.ascender - p.xHeight))
export function fromSpec(spec, p) {
  const m = measures(p)
  const U = m.W + m.counter
  const strokes = spec.strokes.map(({ closed, k }) => {
    let knots = k.map(([u, v, f, type, tag]) => {
      const vv = tag === 'arch' ? v * (p.arch / 0.7) : tag === 'ap' ? v + (p.aperture - 0.5) * 0.3 : v
      return { x: u * U, y: yOf(vv, p), type, w: m.W + (m.hair - m.W) * f }
    })
    if (closed) {
      const cx = knots.reduce((a, q) => a + q.x, 0) / knots.length, cy = knots.reduce((a, q) => a + q.y, 0) / knots.length
      const s = 1 + (p.roundness - 0.85) * 0.12
      knots = knots.map((q) => (q.type === 'g4' ? { ...q, x: cx + (q.x - cx) * s, y: cy + (q.y - cy) * s } : q))
    }
    return { closed, knots }
  })
  return { strokes, sb: spec.sb }
}

/* each fitted with _local/tmp/030-type-letter/fit.mjs; the IoU of ink over Dylgjur at the defaults is in plan 91 12.1 */
const SPEC = {
  a: {strokes: [{closed: false,k: [[0.16,0.74,0.7,'open','ap'],[0.49,0.92,0.5,'g4'],[0.807,1,0.9,'g4'],[1.1,0.723,0,'left'],[1.39,-0.011,0,'open_end']]},{closed: false,k: [[0.568,0.599,1,'open'],[0.475,0.48,0.95,'g4'],[0.315,0.083,0.2,'g4'],[0.477,0.05,0,'g4'],[0.833,0.21,0.45,'g4'],[1.044,0.487,0.85,'open_end']]}],sb: [1,10]},
  b: {strokes: [{closed: false,k: [[0.102,0,0.05,'corner'],[0.105,1.67,0,'corner']]},{closed: true,k: [[0.66,0.943,0,'g4'],[0.315,0.838,0.92,'g4'],[0.092,0.34,0.98,'g4'],[0.113,0.042,1,'g4'],[0.562,0.06,1,'g4'],[0.978,0.305,0.85,'g4'],[0.937,0.365,0.3,'g4'],[0.85,0.805,0,'g4']]}],sb: [9,2]},
  c: {strokes: [{closed: false,k: [[0.995,0.72,0,'open','ap'],[0.589,0.997,0.98,'g4'],[0.254,0.843,0.52,'g4'],[0.102,0.5,0,'g4'],[0.278,0.127,0,'g4'],[0.603,0.03,0.29,'g4'],[0.946,0.166,0.86,'open_end']]}],sb: [1,1]},
  d: {strokes: [{closed: true,k: [[0.618,0.943,0.22,'g4'],[0.308,0.85,0,'g4'],[0.192,0.553,0.5,'g4'],[0.353,0.229,0.4,'g4'],[0.827,0.045,1,'g4'],[0.955,0.147,0.6,'g4'],[0.997,0.515,0.3,'g4'],[0.865,0.748,1,'g4']]},{closed: false,k: [[1.028,0,0.28,'corner'],[1.019,1.716,0.05,'corner']]}],sb: [1,2]},
  e: {strokes: [{closed: false,k: [[0.616,0.546,1,'open'],[0.926,0.47,1,'g4'],[1.108,0.367,0.9,'g4'],[0.928,0.146,0.8,'g4'],[0.71,0.045,0.49,'g4'],[0.428,0.056,0.1,'g4'],[0.277,0.127,0,'g4'],[0.165,0.256,0,'g4'],[0.102,0.518,0,'g4'],[0.139,0.677,0.21,'g4'],[0.229,0.824,0.45,'g4'],[0.39,0.946,0.81,'g4'],[0.619,1,1,'g4'],[0.816,0.952,0.67,'g4'],[0.96,0.843,0.31,'g4'],[1.047,0.698,0.14,'g4'],[1.074,0.614,0.3,'corner'],[0.808,0.612,1,'g4'],[0.579,0.61,0.98,'open_end']]}],sb: [1,1]},
  f: {strokes: [{closed: false,k: [[0.311,0,0,'corner'],[0.304,1.281,0.1,'right'],[0.69,1.655,0.29,'g4'],[1.066,1.568,0,'open_end']]},{closed: false,k: [[0.132,0.986,1,'corner'],[0.909,0.98,1,'corner']]}],sb: [9,-28]},
  g: {strokes: [{closed: true,k: [[0.822,1,1,'g4'],[0.36,0.772,0.22,'g4'],[0.31,0.622,0.03,'g4'],[0.393,0.23,0.38,'g4'],[0.84,0.05,1,'g4'],[1.155,0.2,0.43,'g4'],[1.27,0.553,0,'g4'],[1.167,0.835,0.38,'g4']]},{closed: false,k: [[0.52,0.093,0.6,'open'],[0.17,-0.314,0.3,'g4'],[0.573,-0.83,0.03,'g4'],[0.99,-0.46,1,'g4'],[1.5,-0.113,1,'open_end']]},{closed: false,k: [[1.175,0.923,0.98,'open'],[1.385,1.107,0.53,'g4'],[1.593,0.95,0.98,'open_end']]}],sb: [-7,-10]},
  h: {strokes: [{closed: false,k: [[0.222,-0.007,0.1,'corner'],[0.223,1.669,0,'corner']]},{closed: false,k: [[0.299,0.714,0.95,'open','arch'],[0.523,0.92,0.85,'g4'],[0.791,0.96,0.18,'g4'],[0.99,0.73,0,'left'],[1.217,0,0,'open_end']]}],sb: [9,7]},
  i: {strokes: [{closed: false,k: [[0.102,0,0,'corner'],[0.102,1,0,'corner']]},{closed: true,k: [[0.163,1.442,0.54,'g4'],[0.155,1.497,0.34,'g4'],[0.041,1.456,0.49,'g4'],[0.125,1.363,1,'g4']]}],sb: [9,9]},
  j: {strokes: [{closed: false,k: [[0.49,1,0.1,'corner'],[0.49,0.321,0,'g4'],[0.49,0.065,0.1,'right'],[0.527,-0.666,1,'g4'],[0.153,-0.884,0.21,'g4'],[0.075,-0.827,0,'g4'],[0.012,-0.71,0,'open_end']]},{closed: true,k: [[0.502,1.462,0.54,'g4'],[0.494,1.517,0.34,'g4'],[0.38,1.476,0.49,'g4'],[0.464,1.383,1,'g4']]}],sb: [-91,1]},
  k: {strokes: [{closed: false,k: [[0.102,0,0.06,'corner'],[0.108,1.67,0.05,'corner']]},{closed: false,k: [[0.478,0.537,0.7,'open'],[0.484,0.556,0.9,'g4'],[0.513,0.605,0,'g4'],[0.549,0.623,0.2,'g4'],[0.585,0.61,0.3,'g4'],[0.714,0.748,0.5,'g4'],[0.889,0.779,0.8,'g4'],[0.951,0.871,0,'g4'],[1.004,0.999,0,'open_end']]},{closed: false,k: [[0.891,0.785,1,'open'],[0.883,0.784,1,'g4'],[0.708,0.749,1,'g4'],[0.684,0.713,0.83,'g4'],[0.627,0.673,0.5,'g4'],[0.62,0.441,0.36,'g4'],[0.744,0.258,0,'g4'],[0.876,0.109,0.03,'g4'],[0.913,0.003,0.03,'open_end']]}],sb: [9,-12]},
  l: {strokes: [{closed: false,k: [[0.193,1.669,0.1,'corner'],[0.197,0.527,0,'right'],[0.27,0.06,0.5,'g4'],[0.558,0.1,0,'open_end']]}],sb: [1,-14]},
  m: {strokes: [{closed: false,k: [[0.101,-0.007,0.1,'corner'],[0.102,1,0,'corner']]},{closed: false,k: [[0.23,0.786,0.98,'open','arch'],[0.566,0.97,0.38,'g4'],[0.833,0.777,0,'left'],[0.945,0,0,'open_end']]},{closed: false,k: [[1.053,0.852,1,'open','arch'],[1.316,0.97,0.28,'g4'],[1.631,0.592,0,'left'],[1.811,0,0,'open_end']]}],sb: [9,10]},
  n: {strokes: [{closed: false,k: [[0.098,-0.007,0.1,'corner'],[0.102,1,0,'corner']]},{closed: false,k: [[0.27,0.805,1,'open','arch'],[0.62,0.955,0.3,'g4'],[0.937,0.449,0,'left'],[1.075,0,0,'open_end']]}],sb: [9,10]},
  o: {strokes: [{closed: true,k: [[0.577,1,1,'g4'],[0.234,0.838,0.28,'g4'],[0.102,0.465,0,'g4'],[0.256,0.132,0.43,'g4'],[0.559,0,1,'g4'],[1,0.132,0.43,'g4'],[1.15,0.581,0,'g4'],[1.003,0.868,0.43,'g4']]}],sb: [1,1]},
  p: {strokes: [{closed: false,k: [[0.102,-1,0.05,'corner'],[0.102,1,0.1,'corner']]},{closed: true,k: [[0.647,0.903,1,'g4'],[0.278,0.988,1,'g4'],[0.154,0.451,1,'g4'],[0.323,0.162,0.9,'g4'],[0.601,0.045,0.05,'g4'],[0.857,0.2,0,'g4'],[0.937,0.65,0.4,'g4'],[0.97,0.718,1,'g4']]}],sb: [9,2]},
  q: {strokes: [{closed: true,k: [[0.752,0.97,0.8,'g4'],[0.353,0.778,0.47,'g4'],[0.192,0.432,0.6,'g4'],[0.323,0.132,0,'g4'],[0.61,0.06,0.2,'g4'],[0.91,0.372,1,'g4'],[1.042,0.718,0.6,'g4'],[1,0.898,0.2,'g4']]},{closed: false,k: [[1.027,-1.015,0.1,'corner'],[1.027,1,0.2,'corner']]}],sb: [1,2]},
  r: {strokes: [{closed: false,k: [[0.083,-0.007,0.1,'corner'],[0.087,1,0,'corner']]},{closed: false,k: [[0.109,0.678,1,'open','arch'],[0.422,0.91,0.39,'g4'],[0.743,0.932,0,'open_end']]}],sb: [9,-18]},
  s: {strokes: [{closed: false,k: [[0.991,0.719,0.43,'open','ap'],[0.851,0.899,0.39,'g4'],[0.675,0.985,0.88,'g4'],[0.258,0.948,0.76,'g4'],[0.15,0.7,0.25,'g4'],[0.314,0.615,0.19,'g4'],[0.573,0.53,0.15,'g4'],[0.759,0.47,0.1,'g4'],[0.969,0.33,0.03,'g4'],[0.9,0.13,0.43,'g4'],[0.516,0.03,0.28,'g4'],[0.232,0.088,0.54,'g4'],[0.054,0.235,0,'open_end']]}],sb: [-3,-3]},
  t: {strokes: [{closed: false,k: [[0.327,1.216,0.35,'corner'],[0.326,0.901,0.1,'g4'],[0.318,0.27,0.1,'right'],[0.287,0.144,0.53,'g4'],[0.418,0.03,0.63,'g4'],[0.672,0.057,0.32,'g4'],[0.712,0.056,0.43,'open_end']]},{closed: false,k: [[0.132,0.983,0.85,'corner'],[0.639,0.983,1,'corner']]}],sb: [-15,-29]},
  u: {strokes: [{closed: false,k: [[0.997,1,0,'corner'],[0.997,0,0,'corner']]},{closed: false,k: [[0.96,0.393,0.8,'open'],[0.5,0.03,0.48,'g4'],[0.162,0.269,0,'left'],[0.249,1,0,'open_end']]}],sb: [-3,-1]},
  v: {strokes: [{closed: false,k: [[0.141,0.988,0,'corner'],[0.52,0,0.15,'corner']]},{closed: false,k: [[1.075,0.996,0.9,'corner'],[0.705,0.085,1,'right'],[0.565,0.016,1,'open_end']]}],sb: [-19,-17]},
  w: {strokes: [{closed: false,k: [[0.141,0.988,0,'corner'],[0.52,0,0.15,'corner']]},{closed: false,k: [[0.89,0.535,0.93,'corner'],[0.705,0.085,1,'right'],[0.565,0.016,1,'open_end']]},{closed: false,k: [[0.725,1,0,'corner'],[1.14,-0.015,0.2,'corner']]},{closed: false,k: [[1.68,0.996,0.9,'corner'],[1.325,0.115,1,'right'],[1.205,0.016,0.95,'open_end']]}],sb: [-19,-20]},
  x: {strokes: [{closed: false,k: [[0.134,0.997,0.06,'corner'],[0.505,0.499,0.05,'corner'],[0.879,0,0.03,'corner']]},{closed: false,k: [[0.869,1.006,0,'corner'],[0.806,0.708,0.55,'corner'],[0.571,0.455,1,'corner']]},{closed: false,k: [[0.41,0.561,1,'corner'],[0.191,0.329,0.68,'corner'],[0.103,0,0.3,'corner']]}],sb: [-23,-21]},
  y: {strokes: [{closed: false,k: [[0.134,0.984,0.05,'corner'],[0.497,0.06,0.15,'corner']]},{closed: false,k: [[1.075,0.997,0.95,'corner'],[0.705,0.097,0.95,'right'],[0.464,0.075,0.45,'open_end']]},{closed: false,k: [[0.608,-0.007,1,'corner'],[0.85,-0.414,0.65,'g4'],[0.334,-0.72,0,'g4'],[0.07,-0.543,0.55,'open_end']]}],sb: [-19,-17]},
  z: {strokes: [{closed: false,k: [[0.065,0.939,0.11,'corner'],[0.354,0.968,0.72,'corner'],[0.656,0.987,1,'corner'],[0.773,0.987,1,'corner'],[0.868,0.968,0.1,'corner'],[0.72,0.772,0.07,'corner'],[0.539,0.527,0.05,'corner'],[0.355,0.289,0.05,'corner'],[0.162,0.047,0.29,'corner'],[0.265,0.044,0.48,'corner'],[0.353,0.015,1,'corner'],[0.766,0.041,0.56,'corner'],[0.999,0.041,0.55,'corner']]}],sb: [-19,-19]},
}

export const LETTERS = Object.fromEntries(Object.entries(SPEC).map(([ch, spec]) => [ch, (p) => fromSpec(spec, p)]))
