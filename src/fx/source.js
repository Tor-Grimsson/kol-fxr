/* FX'S SOURCE (plan 110 W2): what the effects run on, as one picture a frame.
   media   an image, a video, a GIF (its frames decoded, played at its own delays), a 3D model (.glb, .gltf, .obj, .stl)
           or a primitive, the last two on the Loops' 3D scene (PrimitiveEngine), its camera yours to grab
   shader  one of the Loops' GL engines: Forms, Mesh gradient, Environment, Ribbon
   A picture is fitted into the frame (contain or cover, then scaled) on its ground; an engine draws the frame itself.
   The engine's canvas sits over the stage, clear to the eye, so a drag on the stage turns its camera. */
import { GL_LOOPS } from '../loops/gl/catalog.js'
import { applyParams, createEngine, destroyEngine } from '../loops/gl/host.js'
import { schemaDefaults } from '../editor/params/schema.js'

export const SCENE = GL_LOOPS.find((d) => d.id === 'scene3d')
export const SHADERS = ['forms3d', 'meshgradient', 'environment', 'ribbon'].map((id) => GL_LOOPS.find((d) => d.id === id)).filter(Boolean)
export const shaderDef = (id) => SHADERS.find((d) => d.id === id) ?? SHADERS[0]
/* FX's own start for an engine that stands still at its defaults: a source here is meant to move (2.3) */
export const SHADER_START = { forms3d: { spin: true }, ribbon: { cameraOrbit: true } }
export const shaderParams = (d, params) => ({ ...schemaDefaults(d.params), ...(SHADER_START[d.id] ?? {}), ...(params ?? {}) })
export const PRIMITIVES = SCENE.params.find((p) => p.key === 'primitive').options.filter((o) => o.value !== 'mesh')
export const MATERIALS = (SCENE.params.find((p) => p.key === 'materialType')?.options ?? []).slice(0, 6)

/* a file's kind by its name and type */
export function mediaKind(file) {
  const n = (file.name || '').toLowerCase()
  if (/\.(glb|gltf|obj|stl)$/.test(n)) return 'model'
  if (/gif$/.test(file.type) || n.endsWith('.gif')) return 'gif'
  if (/^video\//.test(file.type) || /\.(mp4|webm|mov|m4v)$/.test(n)) return 'video'
  if (/^image\//.test(file.type) || /\.(png|jpe?g|webp|avif|svg)$/.test(n)) return 'image'
  return null
}
export const ACCEPT = 'image/*,video/*,.gif,.glb,.gltf,.obj,.stl'

export function createSource(host) {
  let engine = null, def = null, engineKey = null, el = null
  let pic = null, picKey = null, gif = null
  const fitCanvas = document.createElement('canvas')
  const fit = fitCanvas.getContext('2d')
  let ready = false

  function dropEngine() {
    if (engine) destroyEngine(engine)
    el?.remove()
    engine = null; def = null; engineKey = null; el = null
  }
  function makeEngine(d) {
    el = document.createElement('canvas')
    el.className = 'absolute inset-0 size-full opacity-0'
    el.dataset.fxEngine = d.id
    host.appendChild(el)
    def = d
    sized = ''
    engine = createEngine(d, el)
    /* no damping: a drag turns the model exactly as far as the hand moved, and back (2.2) */
    if (engine.controls) { engine.controls.enabled = true; engine.controls.enableDamping = false; engine.controls.enablePan = true }
  }
  function dropPicture() {
    if (pic?.tagName === 'VIDEO') { pic.pause(); pic.removeAttribute('src'); pic.load() }
    gif?.close?.()
    pic = null; picKey = null; gif = null
  }
  /* a GIF's frames, decoded once (ImageDecoder), played at their own delays */
  async function decodeGif(src) {
    if (!('ImageDecoder' in window)) return null
    const data = await (await fetch(src)).arrayBuffer()
    const dec = new window.ImageDecoder({ data, type: 'image/gif' })
    await dec.tracks.ready
    const n = dec.tracks.selectedTrack.frameCount
    const frames = []
    for (let i = 0; i < n; i++) {
      const { image } = await dec.decode({ frameIndex: i })
      const c = Object.assign(document.createElement('canvas'), { width: image.displayWidth, height: image.displayHeight })
      c.getContext('2d').drawImage(image, 0, 0)
      frames.push({ c, ms: Math.max(20, (image.duration ?? 100000) / 1000) })
      image.close()
    }
    dec.close()
    const total = frames.reduce((a, f) => a + f.ms, 0)
    return { frames, total, close() {} }
  }

  function setPicture(m, s) {
    const key = `${m.type}|${m.src}`
    if (key === picKey) {
      if (pic?.tagName === 'VIDEO') { pic.loop = s.loop !== false; pic.playbackRate = Math.max(0.1, s.speed || 1) }
      return
    }
    dropPicture()
    picKey = key
    ready = false
    if (m.type === 'video') {
      const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, loop: s.loop !== false, crossOrigin: 'anonymous', src: m.src })
      v.playbackRate = Math.max(0.1, s.speed || 1)
      v.addEventListener('loadeddata', () => { ready = true; v.play().catch(() => {}) }, { once: true })
      pic = v
    } else {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => { ready = true }
      img.src = m.src
      pic = img
      if (m.type === 'gif') decodeGif(m.src).then((g) => { if (picKey === key) gif = g }).catch(() => {})
    }
  }

  /* the source's settings; `size` the frame in pixels */
  function set(s, size) {
    const m = s.media
    if (s.kind === 'shader') {
      dropPicture()
      const d = shaderDef(s.shader?.loop)
      if (engineKey !== d.id) { dropEngine(); makeEngine(d); engineKey = d.id }
      applyParams(d, engine, shaderParams(d, s.shader?.params))
    } else if (m?.type === 'primitive' || m?.type === 'model') {
      dropPicture()
      if (engineKey !== SCENE.id) { dropEngine(); makeEngine(SCENE); engineKey = SCENE.id }
      const model = m.type === 'model'
      const ext = (m.name || m.src || '').toLowerCase().match(/\.(glb|gltf|obj|stl)\b/)?.[1] ?? 'glb'
      applyParams(SCENE, engine, {
        ...schemaDefaults(SCENE.params),
        primitive: model ? 'mesh' : s.primitive, meshSrc: model ? m.src : null, meshType: ext === 'gltf' ? 'glb' : ext,
        sceneColor: s.model.color, materialType: s.model.material, pose: s.model.pose ?? 'spin', bgOn: true,
      })
      engine.setBackground?.(s.model.background)
    } else {
      dropEngine()
      if (m?.src) setPicture(m, s)
    }
    resize(size)
  }
  let sized = ''
  function resize({ w, h }) {
    if (engine && sized !== `${w}x${h}`) { sized = `${w}x${h}`; engine.resize?.(w, h) }
    if (fitCanvas.width !== w || fitCanvas.height !== h) { fitCanvas.width = w; fitCanvas.height = h }
  }

  /* the picture this frame: `seconds` the play clock, `dt` since the last */
  function frame(s, dt, seconds, playing = true) {
    if (pic?.tagName === 'VIDEO' && ready) {
      if (playing && pic.paused && !pic.ended) pic.play().catch(() => {})
      else if (!playing && !pic.paused) pic.pause()
    }
    if (engine) {
      const dur = def.duration ?? 8
      if (def.drive === 'seek') { engine.seek((seconds * (s.speed || 1) / dur) % 1); engine.frame(0) }
      else engine.frame(dt * (s.speed || 1))
      return el
    }
    const { width: w, height: h } = fitCanvas
    fit.fillStyle = s.model?.background ?? '#000'
    fit.fillRect(0, 0, w, h)
    let p = pic
    if (gif && gif.frames.length) {
      let t = (seconds * 1000 * (s.speed || 1)) % gif.total
      if (s.loop === false && seconds * 1000 * (s.speed || 1) >= gif.total) t = gif.total - 1
      p = gif.frames.find((f) => (t -= f.ms) < 0)?.c ?? gif.frames[0].c
    }
    const pw = p?.videoWidth || p?.naturalWidth || p?.width, ph = p?.videoHeight || p?.naturalHeight || p?.height
    if (p && (ready || gif) && pw && ph) {
      const k = (s.fit === 'cover' ? Math.max(w / pw, h / ph) : Math.min(w / pw, h / ph)) * (s.scale || 1)
      fit.drawImage(p, (w - pw * k) / 2, (h - ph * k) / 2, pw * k, ph * k)
    }
    return fitCanvas
  }

  const resetCamera = () => engine?.resetCamera?.()
  /* the framing that shows the whole model: the camera back to its start */
  const frameModel = () => { engine?.resetCamera?.(); engine?.controls?.update?.() }
  const destroy = () => { dropEngine(); dropPicture() }
  /* the picture's own size, for Place (6.3) */
  const picSize = () => { const p = pic; const w = p?.videoWidth || p?.naturalWidth || p?.width, h = p?.videoHeight || p?.naturalHeight || p?.height; return w && h ? { w, h } : null }
  return { set, frame, resize, resetCamera, frameModel, destroy, picSize, get engine() { return engine }, get video() { return pic?.tagName === 'VIDEO' ? pic : null } }
}
