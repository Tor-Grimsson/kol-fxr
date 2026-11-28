/* THE RACK'S ONE "CHANGED" SIGNAL (plan 61 4.1, 2026-11-28). The rack keeps its state in refs and in each module's React
   state, with no event when it changes. The patch (usePatchFile.js snapshotPatch) is read from four things only: the rows
   and the case width (useRackState), the cables (usePatchRouting), and each module's saved state and power (the
   `stateRef` and `enabledRef` every module hands to useModule). Each of those calls `rackChanged()` when it takes a
   different value, so a listener (rack/PatchAutosave.jsx) hears every module add, remove and move, every cable and every
   parameter write. A module re-rendering for its LEDs, or the render loop's frames, give the same values and say nothing. */
const subs = new Set()
export const onRackChange = (f) => { subs.add(f); return () => subs.delete(f) }
export const rackChanged = () => { for (const f of subs) f() }

/* equal, or two objects holding the same values under the same keys (a module's state is rebuilt each render) */
export const shallowSame = (a, b) => {
  if (Object.is(a, b)) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  const ka = Object.keys(a)
  return ka.length === Object.keys(b).length && ka.every((k) => Object.is(a[k], b[k]))
}

/* a module's ref: writing a different value to its `current` is a change (the module assigns it on every render) */
const watched = new WeakSet()
export function watchRef(ref) {
  if (!ref || watched.has(ref)) return
  watched.add(ref)
  let value = ref.current
  Object.defineProperty(ref, 'current', {
    configurable: true,
    enumerable: true,
    get: () => value,
    set: (v) => { const was = value; value = v; if (!shallowSame(was, v)) rackChanged() },
  })
}
