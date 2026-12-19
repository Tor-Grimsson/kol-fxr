/* A PIECE'S OWN PICTURE, READ IN FOR ITS HOST (plan 104 1.1, 3.4). `readPicture(pic, again)` is called by the host just
 * before it draws: { id, waits }. `id` changes when the field does, so the host keys its draw on it; `waits` says the
 * picture has not landed, and then `again` runs when it does (the host draws nothing and reports no frame meanwhile). A
 * picture that will not load is not waited for.
 * A CLIP plays while the transport does, muted and inline, and its field is the frame it shows; in a render it is the
 * frame the render's clock falls on, as a video photo's (compose/clipFrame.js). One element per source. */
import { pictureDead, pictureField, loadPicture, reading, showFrame } from '../../generate/picture.js'
import { seekClip, shownFrame } from '../compose/clipFrame.js'
import { isRendering, rendered, renderId } from '../params/clock.js'
import { transport } from '../params/transport.js'

const LIVE = 256      /* px on the clip's longer side while it plays; a still one and a render read it at 512 */
const NONE = { id: 0, waits: false }
const clips = new Map()   /* src → { v, dead, shown, waiting: Set<again> } */

function clipOf(src) {
  let c = clips.get(src)
  if (c) return c
  const v = document.createElement('video')
  c = { v, dead: false, shown: '', waiting: new Set() }
  clips.set(src, c)
  if (/^https?:/.test(src)) v.crossOrigin = 'anonymous'
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'
  const land = () => { const all = [...c.waiting]; c.waiting.clear(); all.forEach((fn) => fn()) }
  /* a clip that has never played or seeked has no frame to draw: a hair past 0 makes it one (useSourceMedia's) */
  v.onloadeddata = () => { if (!transport.isPlaying()) v.currentTime = 1 / 240; else land() }
  v.onseeked = land
  v.onerror = () => { c.dead = true; land() }
  v.src = src
  return c
}

function readClip(pic, again) {
  const c = clipOf(pic.src), { v } = c
  if (c.dead) return NONE
  if (isRendering()) {
    if (!seekClip(v, pic, again)) return { id: 0, waits: true }
    const key = `r${renderId()}/${rendered()}`
    if (key === c.shown) return { id: pictureField(pic.src).id, waits: false }
    const shot = shownFrame(v)
    const f = showFrame(pic.src, shot, shot.videoWidth || shot.width, shot.videoHeight || shot.height)
    c.shown = key
    return { id: f.id, waits: false }
  }
  const playing = transport.isPlaying()
  v.playbackRate = pic.playbackRate ?? 1
  if (playing && v.paused) v.play()?.catch?.(() => {})
  if (!playing && !v.paused) v.pause()
  if (v.readyState < 2) { c.waiting.add(again); return pictureField(pic.src) ? { id: pictureField(pic.src).id, waits: false } : { id: 0, waits: true } }
  const at = `${playing}${v.currentTime}`
  if (at !== c.shown || !pictureField(pic.src)) { showFrame(pic.src, v, v.videoWidth, v.videoHeight, playing ? LIVE : undefined); c.shown = at }
  return { id: pictureField(pic.src).id, waits: false }
}

export function readPicture(pic, again) {
  if (!pic?.src) return NONE
  if (pic.srcType === 'video') return readClip(pic, again)
  const f = pictureField(pic.src)
  if (f) return { id: f.id, waits: false }
  if (pictureDead(pic.src)) return NONE
  loadPicture(pic.src).then(again, again)
  return { id: 0, waits: true }
}

/* the swells' field is read coarser while it changes every frame: a clip, or a picture whose contrast moves */
export function pictureStep(layer) {
  const turns = layer.picture?.srcType === 'video' || (layer.picture && layer.motion === 'contrast')
  reading.step = turns && transport.isPlaying() && !isRendering() ? 4 : 1
  return reading.step
}
