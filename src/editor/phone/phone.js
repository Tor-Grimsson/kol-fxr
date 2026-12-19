import { useEffect, useSyncExternalStore } from 'react'
import { useMediaQuery } from '@kolkrabbi/kol-component'

/* THE PHONE'S EDITING SCREENS (plan 102 3.1): Labs, Morph and the Randomiser under 768 draw their own layout, the
   stage full screen under one rail. This file holds what those screens and the app's bar share: whether we are on a
   phone, the rail's rest per screen, and whether the bar is drawn (only while the rail is minimised). fxr's own fork of
   the phone layout by his ruling (2026-12-17); when it goes to KOL is his call. */

export const PHONE_QUERY = '(max-width: 767px)'
export const usePhone = () => useMediaQuery(PHONE_QUERY)

/* the three rests: min (the handle and the head row, the picture is the screen), half, full; 'catalog' is full with
   the catalog in place of the settings */
export const RESTS = ['min', 'half', 'full']
const KEY = 'fxr.phone.rest'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
let rests = read()
let open = null /* the screen whose rail is not minimised, or null: the bar reads it */
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

export function setRest(screen, rest) {
  rests = { ...rests, [screen]: rest }
  try { localStorage.setItem(KEY, JSON.stringify(rests)) } catch { /* private mode */ }
  emit()
}
export const restOf = (screen) => rests[screen] ?? 'half'
export const useRest = (screen) => useSyncExternalStore(subscribe, () => restOf(screen))

/* the bar is drawn only while the rail is minimised (his "makes sense", 2026-12-17) */
export function setRailOpen(screen, on) {
  const next = on ? screen : (open === screen ? null : open)
  if (next === open) return
  open = next
  emit()
}
export const useRailOpen = () => useSyncExternalStore(subscribe, () => open)

/* the bar's box, for the minimised rail to sit above: 62 high, 21 off the bottom (kol-shell PhoneNavTabs) */
export const BAR_CLEAR = 91

/* ROLL (plan 102 3.7): the open lab's body hands its rolls here, so the rail's head carries one Roll. rows[0] is what a
   tap rolls; a long press lists them all. Set on every render of the body; only whether there is a roll is announced. */
let roll = null
export function setPhoneRoll(rows) {
  const had = !!roll
  roll = rows?.length ? rows : null
  if (had !== !!roll) emit()
}
export const getPhoneRoll = () => roll
export const useHasRoll = () => useSyncExternalStore(subscribe, () => !!roll)

/* THE STATUS BAR'S COLOUR (plan 102 3.8): the home-screen app's status bar is opaque, painted by theme-color, so it takes
   the colour of whatever is drawn at the top of the screen: read under the top edge after each move and theme change. */
const opaque = (c) => c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)
function paintStatusBar() {
  let el = document.elementFromPoint(window.innerWidth / 2, 1)
  /* a picture moved under the clear top bar is not the page (plan 103 1.2): the stage's own ground is */
  el = el?.closest('[data-stage]') ?? el
  while (el && !opaque(getComputedStyle(el).backgroundColor)) el = el.parentElement
  const c = el ? getComputedStyle(el).backgroundColor : getComputedStyle(document.body).backgroundColor
  /* any CSS colour to #rrggbb through a 1px canvas: Safari's theme-color reads hex, not color(srgb …) */
  const g = (paintStatusBar.g ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true }))
  g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1)
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data
  const hex = `#${[r, gr, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', hex))
}
export function useStatusBar(route) {
  useEffect(() => {
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(paintStatusBar) })
    const late = setTimeout(paintStatusBar, 400)
    const mo = new MutationObserver(() => setTimeout(paintStatusBar, 50))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] })
    return () => { cancelAnimationFrame(raf); clearTimeout(late); mo.disconnect() }
  }, [route])
}

/* THE ROLLS' DOOR (plan 103 4.1, plan 105 3.6): the Randomiser is a tab in Labs' rail, on a phone and on a desk. The address, the bar's More and Labs'
   own More ask for it here; Labs shows the tab, or takes the ask when it opens. */
export const ROLLS_TAB = 'rolls'
const ROLLS_EVENT = 'fxr:phone-rolls'
let asked = false
export function openRolls({ replace = false } = {}) {
  if (restOf('labs') === 'min') setRest('labs', 'half')
  if (/^#\/labs\b/.test(window.location.hash)) { window.dispatchEvent(new CustomEvent(ROLLS_EVENT)); return }
  asked = true
  if (replace) window.location.replace('#/labs')
  else window.location.hash = '#/labs'
}
export const takeRolls = () => { const was = asked; asked = false; return was }
export const onRolls = (fn) => { window.addEventListener(ROLLS_EVENT, fn); return () => window.removeEventListener(ROLLS_EVENT, fn) }
/* a saved Randomiser file and the Effects door keep the Randomiser's own screen: a file saves back as its own kind */
export const rollsInLabs = () => { const q = new URLSearchParams(window.location.search); return !q.get('open') && !q.get('start') }
