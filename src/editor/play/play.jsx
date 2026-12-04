/* PLAY (plan 91 W9, Figma's play button and its two rows): Present plays the frame full screen on black, Preview plays it
   in a small window over the canvas. One store for the File screen: which of the two is up, and which row was last used
   (kept in localStorage; the play button runs that one and its row carries the tick). PlayHost is mounted once by the
   screen: it binds both keys from the canvas and draws the window and Present. Both show what OutputView's player draws
   (`OutputCanvas`), so an edit shows in them live. Present has its own address, `?present` on the file's, so a reload
   or a link opens it, and Back or Escape returns to the file with the canvas as it was. */
import { useEffect, useSyncExternalStore } from 'react'
import { comboLabel, isTyping, matchCombo } from '../state/keymap.js'
import { transport } from '../params/transport'
import WindowPreview from './WindowPreview.jsx'
import Present from './Present.jsx'

const KEY = 'fxr.play.last'
const PRESENT = 'Alt+Mod+Enter'
const PREVIEW = 'Shift+Space'
/* the menu's two rows, Figma's order (image 31) */
export const PLAY_ROWS = [
  { value: 'present', label: 'Present', icon: 'play', combo: PRESENT },
  { value: 'preview', label: 'Preview', icon: 'desktop-play', combo: PREVIEW },
]

const readLast = () => { try { return localStorage.getItem(KEY) === 'preview' ? 'preview' : 'present' } catch { return 'present' } }
const presentInUrl = () => new URLSearchParams(window.location.search).has('present')
let state = { last: readLast(), preview: false, present: presentInUrl() }
const subs = new Set()
const set = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()) }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const usePlay = () => useSyncExternalStore(subscribe, () => state)

/* the address with or without `?present` */
const urlWith = (on) => {
  const url = new URL(window.location.href)
  if (on) url.searchParams.set('present', ''); else url.searchParams.delete('present')
  return url.pathname + url.search.replace(/present=(&|$)/, 'present$1') + url.hash
}
/* Present was pushed by this page (Back returns), or opened from its address (Escape replaces it) */
let pushed = false

export function openPresent() {
  if (!state.present) { window.history.pushState(window.history.state, '', urlWith(true)); pushed = true }
  set({ present: true, preview: false })
}
export function closePresent() {
  if (!state.present) return
  if (pushed) { pushed = false; window.history.back() } else window.history.replaceState(window.history.state, '', urlWith(false))
  set({ present: false })
}
export const togglePreview = () => set({ preview: !state.preview })
/* a row run, from the menu, its key or the play button: it becomes the ticked one */
export function runPlay(which) {
  try { localStorage.setItem(KEY, which) } catch { /* this visit only */ }
  set({ last: which })
  if (which === 'present') openPresent(); else togglePreview()
}
/* the menu's groups for KOL's Menu (via ButtonSplit `groups`): the last used row ticked, its key at the right */
export const playGroups = (last) => [PLAY_ROWS.map((r) => ({ ...r, check: r.value === last, shortcut: comboLabel(r.combo) }))]

/* the transport as it was before playing, put back when the last of the two closes */
let wasPlaying = null

export default function PlayHost() {
  const { preview, present } = usePlay()
  const up = preview || present
  useEffect(() => {
    if (up) { if (wasPlaying == null) wasPlaying = transport.isPlaying(); transport.play() }
    else if (wasPlaying != null) { if (!wasPlaying) transport.pause(); wasPlaying = null }
  }, [up])
  /* Back from Present's address closes it */
  useEffect(() => {
    const on = () => { if (!presentInUrl() && state.present) { pushed = false; set({ present: false }) } }
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  /* both keys from the canvas, before the canvas's own: Shift+Space is otherwise Space's play and pause (the canvas
     reads Space whatever the Shift), so its keydown and the keyup after it are kept from the canvas */
  useEffect(() => {
    let swallowUp = false
    const down = (e) => {
      if (state.present || isTyping(e) || e.repeat) return
      const which = matchCombo(e, PRESENT) ? 'present' : matchCombo(e, PREVIEW) ? 'preview' : null
      if (!which) return
      e.preventDefault(); e.stopImmediatePropagation()
      if (which === 'preview') swallowUp = true
      runPlay(which)
    }
    const upKey = (e) => { if (swallowUp && e.code === 'Space') { swallowUp = false; e.stopImmediatePropagation() } }
    window.addEventListener('keydown', down, true)
    window.addEventListener('keyup', upKey, true)
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', upKey, true) }
  }, [])
  return (
    <>
      {preview && !present && <WindowPreview onClose={togglePreview} onFull={openPresent} />}
      {present && <Present onExit={closePresent} />}
    </>
  )
}
