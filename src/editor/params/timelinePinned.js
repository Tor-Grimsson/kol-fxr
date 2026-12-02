import { useEffect, useState } from 'react'

/**
 * Window › Timeline (plan 28 § 17): pins the timeline dock open with no tracks — an empty lane for
 * someone about to add keys. Off by default (spec R1.6: the dock appears only when a track exists
 * or the Morph rail is up). Module state, persisted, same shape as `dotVisibility.js`.
 */
const KEY = 'kol-editor-timeline-pinned'

let state = false
try { state = localStorage.getItem(KEY) === '1' } catch { /* storage blocked */ }

const subs = new Set()

export function toggleTimelinePinned() {
  state = !state
  /* the pin answers for the dock again: a close pressed before stands down */
  setDismissed(false)
  try { localStorage.setItem(KEY, state ? '1' : '0') } catch { /* ignore */ }
  subs.forEach((f) => f(state))
}

export function useTimelinePinned() {
  const [v, setV] = useState(state)
  useEffect(() => {
    const f = (x) => setV(x)
    subs.add(f)
    return () => subs.delete(f)
  }, [])
  return v
}

/* THE DOCK'S CLOSE (plan 77 W1): the dock is up when the pin is on OR a layer has a track, so its close did nothing while
   only a track held it up. A close now puts it away for the session, whatever holds it up (the Morph rail excepted,
   whose timeline is always up); Window › Timeline brings it back. Session only: a reload shows a file's tracks again. */
let dismissed = false
const dsubs = new Set()
function setDismissed(v) {
  if (dismissed === v) return
  dismissed = v
  dsubs.forEach((f) => f(v))
}
export const dismissTimeline = () => setDismissed(true)
export function useTimelineDismissed() {
  const [v, setV] = useState(dismissed)
  useEffect(() => {
    const f = (x) => setV(x)
    dsubs.add(f)
    return () => dsubs.delete(f)
  }, [])
  return v
}
