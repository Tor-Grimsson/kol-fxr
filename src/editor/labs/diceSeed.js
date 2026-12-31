import { useSyncExternalStore } from 'react'

/* THE NEXT ROLL'S SEED (plan 120 2.3): the number sits with the dice (labs/Transport.jsx LabsDice), the one thing that
   reads it, not at the foot of the rail. The piece's body holds it (params/rolls.jsx useRollSeed, in Generative.jsx)
   and hands it up here: the number to show, and the write a typed one makes. Null: the piece has no seed to show. */
let held = null
let shown = null
const subs = new Set()
export function setDiceSeed(seed) {
  held = seed
  const next = seed ? seed.value : null
  if (next === shown) return
  shown = next
  subs.forEach((f) => f())
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
/* `{ value, commit }` for the dice, or null */
export function useDiceSeed() {
  const value = useSyncExternalStore(subscribe, () => shown)
  return value == null ? null : { value, commit: (n) => held?.commit(n) }
}
