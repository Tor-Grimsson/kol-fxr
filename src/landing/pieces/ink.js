const hex = (color) => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  c.fillStyle = color
  c.fillRect(0, 0, 1, 1)
  return `#${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

/* the page's own colours as hex, read again when the theme changes */
export function readInk(canvas, onInk) {
  const read = () => {
    const probe = canvas.parentElement.appendChild(document.createElement('i'))
    const of = (v) => { probe.style.color = `var(${v})`; return hex(getComputedStyle(probe).color) }
    const ink = { bg: of('--kol-surface-primary'), fg: of('--kol-surface-on-primary'), accent: of('--kol-accent-primary') }
    probe.remove()
    onInk(ink)
  }
  read()
  const watch = new MutationObserver(read)
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-theme-variant', 'class', 'style'] })
  return () => watch.disconnect()
}

export const stillWanted = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/* the pointer over the canvas in its own pixels: `onAt({ x, y, down } | null)` */
export function readPointer(canvas, onAt) {
  const at = (e) => {
    const r = canvas.getBoundingClientRect()
    onAt({ x: e.clientX - r.left, y: e.clientY - r.top, down: e.buttons > 0 })
  }
  const out = () => onAt(null)
  const lift = (e) => (e.pointerType === 'mouse' ? at(e) : out())
  const on = { pointermove: at, pointerdown: at, pointerup: lift, pointerleave: out, pointercancel: out }
  for (const [name, fn] of Object.entries(on)) canvas.addEventListener(name, fn)
  return () => { for (const [name, fn] of Object.entries(on)) canvas.removeEventListener(name, fn) }
}
