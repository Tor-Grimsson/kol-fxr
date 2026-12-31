/* THE PICTURES IN THE EFFECTS PICKER (kol-ds-ui plan-2026-12-31-fills-effects-tuner 5.2): each shader effect drawn once
   on one of the app's own pictures at its own defaults, the first time the picker opens, and kept while the app is open.
   One at a time, a turn of the page between two, so the picker opens at once and fills in. An effect that changes nothing
   at its defaults (an adjustment at zero) is drawn once more with its ranges turned up; one that fails has no picture,
   and its tile shows an icon. */
import { useEffect, useSyncExternalStore } from 'react'
import { pack } from '../packs'
import { APP_PICTURES } from '../app/sampleMedia.js'
import { schemaDefaults } from '../params/schema'

const W = 360, H = 240
export const PICTURE_ASPECT = '3/2'

/* id → the drawn picture's address; null: it cannot be drawn */
let state = { before: null, after: {} }
const subs = new Set()
const put = (next) => { state = next; subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

const canvasOf = () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); return [c, c.getContext('2d', { willReadFrequently: true })] }
let sample = null
const sampleOf = () => (sample ??= new Promise((done, fail) => {
  const img = new Image()
  img.onload = () => {
    const [c, g] = canvasOf()
    const k = Math.max(W / img.width, H / img.height)
    g.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k)
    put({ ...state, before: c.toDataURL() })
    done(c)
  }
  img.onerror = fail
  img.src = APP_PICTURES[2].src
}))

async function drawOn(src, def, params) {
  const fx = pack('effects')
  const [c, g] = canvasOf()
  /* an effect with holes in it stands on white, not on the picture under its half */
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, W, H)
  if (def.kind === 'pixi') {
    const { applyPixiStack } = await fx.loadPixiPipeline()
    g.drawImage(await applyPixiStack(src, [{ id: def.id, params }]), 0, 0, W, H)
  } else if (def.kind === 'engine') {
    const host = await fx.loadGlHost()
    const out = Object.assign(document.createElement('canvas'), { width: W, height: H })
    const engine = host.createEngine(def, out)
    try {
      engine.resize(W, H)
      host.setSource(def, engine, src)
      host.touchSource(def, engine)
      host.applyParams(def, engine, { ...params, id: 'effect-picture' })
      /* the engines draw on their own last frame: a second of it */
      for (let i = 0; i < 30; i++) host.driveEngine(def, engine, { u: i / 30, dt: 1 / 30 })
      g.drawImage(out, 0, 0, W, H)
    } finally { host.destroyEngine(engine) }
  } else {
    const [own, o] = canvasOf()
    def.apply(o, src, W, H, { ...params, id: def.id }, 0.25)
    g.drawImage(own, 0, 0)
  }
  return c
}

const same = (a, b) => {
  const p = a.getContext('2d').getImageData(0, 0, W, H).data, q = b.getContext('2d').getImageData(0, 0, W, H).data
  let off = 0
  for (let i = 0; i < p.length; i += 16) off += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])
  return off / (p.length / 16) < 2
}
const turnedUp = (def, params) => ({ ...params, ...Object.fromEntries(def.params.filter((p) => p.type === 'range' && Number.isFinite(p.min) && Number.isFinite(p.max) && !/opacity|amount/i.test(p.key)).map((p) => [p.key, p.min + (p.max - p.min) * 0.75])) })

let queue = Promise.resolve()
const asked = new Set()
function ask(def) {
  if (asked.has(def.id)) return
  asked.add(def.id)
  queue = queue.then(async () => {
    await new Promise((r) => setTimeout(r))
    let url = null
    try {
      const src = await sampleOf()
      const params = schemaDefaults(def.params)
      let c = await drawOn(src, def, params)
      if (same(src, c)) c = await drawOn(src, def, turnedUp(def, params))
      url = c.toDataURL('image/webp', 0.85)
    } catch (err) { console.warn('effect picture failed:', def.id, err?.message || err) }
    put({ ...state, after: { ...state.after, [def.id]: url } })
  })
}

/* `{ before, after: { id: address } }`; the defs named are drawn from the first call on */
export function useEffectPictures(defs) {
  const pictures = useSyncExternalStore(subscribe, () => state)
  useEffect(() => { defs.forEach(ask) }, [defs])
  return pictures
}
