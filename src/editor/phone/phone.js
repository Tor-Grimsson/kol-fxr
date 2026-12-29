import { useEffect, useSyncExternalStore } from 'react'

/* MOBILE'S EDITING SCREENS (plan 102 3.1): Labs, Morph and the Randomiser draw their own layout on KOL's mobile rule
   (useMobile), the stage full screen under one rail, beside it on a tablet held upright. This file holds what those
   screens and the app's bar share: the rail's rest per screen, and whether the bar is drawn (only while the rail is minimised). fxr's own fork of
   the phone layout by his ruling (2026-12-17); when it goes to KOL is his call. */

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

/* what MobileWork's rail takes from the screen: its rest, kept per screen, and the room `min` leaves for the places bar.
   `up`: a catalog stands in it, so the bar stays away at every rest. `on` false: the screen is not drawing it */
export function useWorkRail(screen, { on = true, up = false } = {}) {
  const rest = useRest(screen)
  const high = on && (up || rest !== 'min')
  useEffect(() => { setRailOpen(screen, high); return () => setRailOpen(screen, false) }, [screen, high])
  return { rest, onRest: (r) => setRest(screen, r), bottomClear: 91 }
}

/* ROLL (plan 102 3.7): the open lab's body hands its rolls here, so the rail's head carries one Roll. rows[0] is what a
   tap rolls; a long press lists them all. Set on every render of the body; only a change in the rolls' names is announced. */
let roll = null
let names = ''
export function setPhoneRoll(rows) {
  const was = names
  roll = rows?.length ? rows : null
  names = roll ? roll.map((r) => r.label).join('\n') : ''
  if (was !== names) emit()
}
export const getPhoneRoll = () => roll
export const useHasRoll = () => useSyncExternalStore(subscribe, () => !!roll)
export const useRollNames = () => useSyncExternalStore(subscribe, () => names)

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
/* to a place of the bar, of Start's Chrome and of a screen's More: the Randomiser is a tab in Labs, the docs a page */
export function goPlace(path) {
  if (path === '/randomiser') openRolls()
  else if (path === '/docs') window.location.href = '/docs/'
  else window.location.hash = `#${path}`
}
/* the rows every working screen's More ends with */
export const PLACES = [['/home', 'Home'], ['/labs', 'Labs'], ['/morph', 'Morph'], ['/randomiser', 'Randomiser']].map(([path, label]) => ({ label, run: () => goPlace(path) }))
export const takeRolls = () => { const was = asked; asked = false; return was }
export const onRolls = (fn) => { window.addEventListener(ROLLS_EVENT, fn); return () => window.removeEventListener(ROLLS_EVENT, fn) }
/* a saved Randomiser file and the Effects door keep the Randomiser's own screen: a file saves back as its own kind */
export const rollsInLabs = () => { const q = new URLSearchParams(window.location.search); return !q.get('open') && !q.get('start') }
