import { useEffect, useRef } from 'react'

/* THE LANDING'S PIECE (review 2026-12-29 P10): one of six from Labs, answering the mouse and a finger. Each load of the page
   opens another, never the same twice in a row, and only that one's code is loaded; `?piece=<id>` opens a given one. A piece
   is a function: it takes the canvas, draws until it is stopped, and returns what stops it. */
const PIECES = {
  flow: () => import('./pieces/flow.js'),
  flock: () => import('./pieces/flock.js'),
  packing: () => import('./pieces/packing.js'),
  layered: () => import('./pieces/layered.js'),
  smoke: () => import('./pieces/smoke.js'),
  spiral: () => import('./pieces/spiral.js'),
}
const LAST = 'fxr.landing.piece'
const pick = () => {
  const asked = new URLSearchParams(window.location.search).get('piece')
  let last = null
  try { last = localStorage.getItem(LAST) } catch { /* none kept */ }
  const others = Object.keys(PIECES).filter((id) => id !== last)
  const id = Object.hasOwn(PIECES, asked ?? '') ? asked : others[Math.floor(Math.random() * others.length)]
  try { localStorage.setItem(LAST, id) } catch { /* this visit only */ }
  return id
}
const shown = pick()

export default function Piece() {
  const canvas = useRef(null)
  useEffect(() => {
    let on = true, stop
    PIECES[shown]().then((m) => { if (on) stop = m.default(canvas.current) })
    return () => { on = false; stop?.() }
  }, [])
  return <canvas ref={canvas} aria-hidden className="block h-full w-full touch-none" data-piece={shown} />
}
