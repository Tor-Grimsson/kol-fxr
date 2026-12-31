/* A shader piece's settings (loops/shader/) as the rows KOL's RailTweaks draws, for the Fill picker's Shader kind
   (paintHost.jsx): one row a setting, in the piece's own order and under its own names. A centre is two numbers on the
   piece and a Transform four; each is one row here, `transform` or `centre`, written back as the numbers it holds. */
const AT = ['atX', 'atY', 'atR', 'atA']
const TRANSFORM = 'transform', CENTRE = 'centre'
const PERCENT = { min: 0, max: 200 }

const EDITORS = {
  range: ({ min, max, step, unit }) => ({ editor: 'range', min, max, step, unit }),
  select: ({ options }) => ({ editor: 'enum', options }),
  toggle: () => ({ editor: 'boolean' }),
  colorOpacity: () => ({ editor: 'color', opacity: true }),
  ramp: () => ({ editor: 'gradient' }),
}

/* `{ spec, labels, values }` for a piece and its params, every value already a plain one */
export function shaderRows(loop, params) {
  const spec = {}, labels = {}, values = {}
  const now = (p) => params[p.key] ?? p.default
  const at = Object.fromEntries(loop.params.filter((p) => AT.includes(p.key)).map((p) => [p.key, p]))
  for (const p of loop.params) {
    if (p.key === 'atX') {
      const key = at.atR ? TRANSFORM : CENTRE
      labels[key] = p.label.replace(/ X$/, '')
      spec[key] = at.atR ? { editor: 'transform', ...PERCENT, default: { x: at.atX.default, y: at.atY.default, radius: at.atR.default, angle: at.atA.default } }
        : { editor: 'point', ...PERCENT, default: [at.atX.default, at.atY.default] }
      values[key] = at.atR ? { x: now(at.atX), y: now(at.atY), radius: now(at.atR), angle: now(at.atA) } : [now(at.atX), now(at.atY)]
      continue
    }
    if (AT.includes(p.key) || !EDITORS[p.type]) continue
    spec[p.key] = { ...EDITORS[p.type](p), default: p.default }
    labels[p.key] = p.label
    values[p.key] = now(p)
  }
  return { spec, labels, values }
}

/* the params each row writes: what its diamond keys (../params/keyframes.jsx) */
export const shaderRowKeys = (loop, spec) => Object.fromEntries(Object.keys(spec).map((key) => [key, key === TRANSFORM ? AT : key === CENTRE ? AT.slice(0, 2) : [key]]))

/* a row's write as the params it changes */
export function shaderPatch(key, value) {
  if (key === TRANSFORM) return { atX: value.x, atY: value.y, atR: Math.max(1, value.radius), atA: value.angle }
  if (key === CENTRE) return { atX: value[0], atY: value[1] }
  return { [key]: value }
}
