/* Motion (plan 13, W8): parameters over time. A track is one parameter; a key holds its value at t (0 to 1 of the
 * duration) and the easing of the segment that leaves it. The shape is KOL TimelineDock's
 * ({ id, label, keys: [{ t, v, easing }] }); the curves are ours, as the dock's own note says. */

export const EASE = {
  linear: (x) => x,
  ease: (x) => x * x * (3 - 2 * x),
  in: (x) => x * x,
  out: (x) => 1 - (1 - x) * (1 - x),
  'in-out': (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x)),
  hold: () => 0,
}

export const newMotion = () => ({ duration: 4, loop: true, tracks: [] })

/* a track's value at t */
export function sample(keys, t) {
  if (!keys.length) return undefined
  if (t <= keys[0].t) return keys[0].v
  const last = keys[keys.length - 1]
  if (t >= last.t) return last.v
  let i = 0
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++
  const a = keys[i], b = keys[i + 1]
  const u = (t - a.t) / (b.t - a.t || 1)
  return a.v + (b.v - a.v) * (EASE[a.easing] || EASE.linear)(u)
}

/* the parameters at t: every keyed parameter sampled, the rest as they are */
export function paramsAt(params, motion, t) {
  if (!motion?.tracks?.length) return params
  const out = { ...params }
  for (const tr of motion.tracks) if (tr.keys.length) out[tr.id] = sample(tr.keys, t)
  return out
}

/* the segment at t: the index of the key it leaves, the last segment past the end; -1 with under two keys */
export const segmentAt = (keys, t) => (keys.length < 2 ? -1 : Math.max(0, Math.min(keys.length - 2, keys.findLastIndex((k) => k.t <= t))))

/* track `id`'s easing over the segment at t (plan 105 2.3) */
export const setEasing = (motion, id, t, easing) => ({
  ...motion, tracks: motion.tracks.map((x) => { const i = segmentAt(x.keys, t); return x.id === id && i >= 0 ? { ...x, keys: x.keys.map((k, j) => (j === i ? { ...k, easing } : k)) } : x }),
})

/* key parameter `id` at t with value v: a key within 0.005 of t is replaced, its easing kept */
export function setKey(motion, id, label, t, v) {
  const tr = motion.tracks.find((x) => x.id === id) || { id, label, keys: [] }
  const at = tr.keys.find((k) => Math.abs(k.t - t) <= 0.005)
  const keys = [...tr.keys.filter((k) => Math.abs(k.t - t) > 0.005), { t, v, easing: at?.easing ?? 'linear' }].sort((a, b) => a.t - b.t)
  return { ...motion, tracks: [...motion.tracks.filter((x) => x.id !== id), { ...tr, keys }] }
}

export const dropTrack = (motion, id) => ({ ...motion, tracks: motion.tracks.filter((x) => x.id !== id) })

/* mm:ss:ff at 30 frames a second */
export function timecode(seconds) {
  const f = Math.round(seconds * 30)
  const two = (n) => String(n).padStart(2, '0')
  return `${two(Math.floor(f / 1800))}:${two(Math.floor(f / 30) % 60)}:${two(f % 30)}`
}

/* node src/typelab/motion.js */
if (globalThis.process?.argv[1]?.endsWith('motion.js')) {
  const eq = (a, b, what) => { if (Math.abs(a - b) > 1e-9) throw new Error(`${what}: ${a} is not ${b}`) }
  const keys = [{ t: 0, v: 40, easing: 'linear' }, { t: 1, v: 200, easing: 'linear' }]
  eq(sample(keys, 0), 40, 'first value at 0')
  eq(sample(keys, 0.5), 120, 'mean at the midpoint')
  eq(sample(keys, 1), 200, 'last value at the end')
  eq(sample([{ t: 0, v: 40, easing: 'hold' }, { t: 1, v: 200 }], 0.99), 40, 'hold keeps the first value')
  const m = setKey(setKey(newMotion(), 'weight', 'weight', 0, 40), 'weight', 'weight', 1, 200)
  eq(m.tracks.length, 1, 'one track'); eq(m.tracks[0].keys.length, 2, 'two keys')
  eq(paramsAt({ weight: 90, width: 1 }, m, 0.25).weight, 80, 'weight a quarter in')
  eq(paramsAt({ weight: 90, width: 1 }, m, 0.25).width, 1, 'an unkeyed parameter stays')
  eq(setKey(m, 'weight', 'weight', 1, 100).tracks[0].keys.length, 2, 'a key at the same t is replaced')
  /* the six curves, a quarter in (halfway three of them meet) */
  const quarter = { linear: 80, ease: 65, in: 50, out: 110, 'in-out': 60, hold: 40 }
  for (const e of Object.keys(EASE)) eq(sample(setEasing(m, 'weight', 0.25, e).tracks[0].keys, 0.25), quarter[e], `${e} a quarter in`)
  eq(sample(setKey(setEasing(m, 'weight', 0, 'hold'), 'weight', 'weight', 0, 50).tracks[0].keys, 0.5), 50, 'a key written again keeps its easing')
  if (timecode(4.4) !== '00:04:12') throw new Error(`timecode: ${timecode(4.4)}`)
  console.log('motion ok')
}
