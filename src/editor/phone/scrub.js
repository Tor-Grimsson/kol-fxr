import { useEffect, useRef, useState } from 'react'

/* A SLIDER UNDER A FINGER (plan 102 3.7, plan 103 3.3). The browser's own range input moves at one speed only, so in the
   rail the drag is ours: the range takes no pointer (phone.css), its row does. A drag moves the value from where it is,
   the track's width for the whole range; the further the finger goes off the track the slower it moves, half at 40, a
   tenth at 120, the speed beside the value. A tap sets the place tapped. A drag that starts up or down is the rail's
   scroll (touch-action: pan-y). Returns { on, active() }: whether a slider is being dragged. */
const START = 5
const speedAt = (d) => (d <= 16 ? 1 : d <= 40 ? 1 - 0.5 * (d - 16) / 24 : d <= 120 ? 0.5 - 0.4 * (d - 40) / 80 : 0.1)
const write = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
const set = (input, v) => {
  const was = input.value
  write.call(input, String(v))
  if (input.value !== was) input.dispatchEvent(new Event('input', { bubbles: true }))
}

export function useScrub(railRef) {
  const [on, setOn] = useState(false)
  const now = useRef(null)
  useEffect(() => {
    const el = railRef.current
    if (!el) return undefined
    const num = (input) => ({ min: Number(input.min || 0), max: Number(input.max || 100) })
    const down = (e) => {
      if (now.current || e.button > 0 || e.target.closest('button, input:not([type=range]), a')) return
      const input = e.target.closest('.control-slider')?.querySelector('input[type=range]')
      if (!input || input.disabled) return
      const r = input.getBoundingClientRect()
      if (e.clientX < r.left - 8 || e.clientX > r.right + 8) return
      const pad = parseFloat(getComputedStyle(input).paddingLeft) || 0
      now.current = { id: e.pointerId, input, x: e.clientX, y: e.clientY, left: r.left + pad, width: r.width - 2 * pad, mid: r.top + r.height / 2, at: Number(input.value), on: false }
    }
    const move = (e) => {
      const s = now.current
      if (!s || s.id !== e.pointerId) return
      if (!s.on) {
        if (Math.abs(e.clientX - s.x) < START || Math.abs(e.clientX - s.x) < Math.abs(e.clientY - s.y)) return
        s.on = true; s.x = e.clientX
        s.row = s.input.closest('[data-labeled-control]') ?? s.input.parentElement
        s.row.setAttribute('data-phone-focus', '')
        setOn(true)
      }
      const { min, max } = num(s.input)
      const speed = speedAt(Math.abs(e.clientY - s.mid))
      s.at = Math.min(max, Math.max(min, s.at + (e.clientX - s.x) / s.width * (max - min) * speed))
      s.x = e.clientX
      if (speed < 1) s.row.setAttribute('data-speed', `${Math.round(speed * 100)} %`)
      else s.row.removeAttribute('data-speed')
      set(s.input, s.at)
    }
    const end = (e) => {
      const s = now.current
      if (!s || s.id !== e.pointerId) return
      now.current = null
      if (s.on) { s.row.removeAttribute('data-phone-focus'); s.row.removeAttribute('data-speed'); setOn(false); return }
      if (e.type !== 'pointerup' || Math.hypot(e.clientX - s.x, e.clientY - s.y) > START) return
      const { min, max } = num(s.input)
      set(s.input, min + Math.min(1, Math.max(0, (e.clientX - s.left) / s.width)) * (max - min))
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end) }
  }, [railRef])
  return { on, active: () => !!now.current?.on }
}
