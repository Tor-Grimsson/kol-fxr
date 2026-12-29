import { loopDefaults } from '../../loops/contract.js'
import { setSimRoom } from '../../loops/lib/simRoom.js'
import { transport } from '../../editor/params/transport.js'
import { beginRender, endRender, step } from '../../editor/params/clock.js'
import { readInk, readPointer, stillWanted } from './ink.js'

const SETTLE = 200
const WARM = 300
const UNDER = 8

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/* a fading trail stops a few steps short of the ground it fades to. On a dark page the sim's own ground is a little darker
   and the page's is laid over it, lighter pixel winning, so no trail is left behind */
const under = (bg) => (Math.max(...channels(bg)) > 127 ? bg : `#${channels(bg).map((n) => Math.max(0, n - UNDER).toString(16).padStart(2, '0')).join('')}`)

/* one of Labs' Penrose loops as a piece. A sim starts over at a new size, so the canvas waits until its box rests; with
   reduced motion it is grown out of sight and one frame of it stands */
export const sim = (loop, params) => (canvas) => {
  const ctx = canvas.getContext('2d')
  const own = loopDefaults(loop)
  const still = stillWanted()
  let raf = 0, timer = 0, box = null, ink = null
  const draw = (u) => {
    const { w, h } = box
    const ground = under(ink.bg)
    loop.draw(ctx, u, canvas.width, canvas.height, { ...own, ...params?.(w, h), ...ink, bg: ground, outline: false, id: 'landing', x: 0, y: 0, w, h })
    if (ground === ink.bg) return
    ctx.globalCompositeOperation = 'lighten'
    ctx.fillStyle = ink.bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.globalCompositeOperation = 'source-over'
  }
  const stand = () => {
    beginRender({ fps: 60 })
    for (let i = 0; i < WARM; i++) { step(); draw((i / 480) % 1) }
    endRender()
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h || (box?.w === w && box.h === h)) return
    const dpr = Math.min(2, devicePixelRatio || 1)
    box = { w, h }
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    if (still) stand()
  }
  const frame = (ms) => {
    raf = requestAnimationFrame(frame)
    if (box) draw((ms / 8000) % 1)
  }
  const offInk = readInk(canvas, (next) => { ink = { ...next, dim: next.fg, warm: next.accent }; if (still && box) stand() })
  const offPointer = readPointer(canvas, (at) => (at ? transport.setStagePointer(at.x, at.y, at.down) : transport.setStagePointer(null)))
  const watch = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(size, box ? SETTLE : 0) })
  setSimRoom(1)
  watch.observe(canvas)
  if (!still) raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    watch.disconnect()
    offInk()
    offPointer()
    transport.setStagePointer(null)
    setSimRoom(4)
  }
}
