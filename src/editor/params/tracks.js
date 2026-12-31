/* THE TIMELINE'S ENGINE PART (plan-2026-12-09-fxr-forks-home 3.3, kol-ds-ui): what the keyframe timeline knew that the
   engine still reads, kept when its drawing (Timeline, TimelineRail, mounted nowhere) retired to
   _local/retired/104-dead-timeline/. `sampleTrack` samples a track, `useTimelineUp` says whether the editor's timeline is
   up (a morph, a keyed track or Window › Timeline's pin). */
import { useMemo } from 'react'
import { useComposeState } from '../compose/state'
import { rowLabelForLayer as labelForLayer } from '../compose/labels'
import { keysFor } from '../morph/buildMorph'
import { useMorph } from '../morph/morphStore'
import { useTimelineDismissed, useTimelinePinned } from './timelinePinned'
import { isBinding, layerTracks } from './resolve'

/* Sample a track's value at t (linear across the segment — good enough for the "add key without a
 * jump" affordance). */
export function sampleTrack(keys, t) {
  if (keys.length === 0) return 0
  if (t <= keys[0].t) return keys[0].v
  const last = keys[keys.length - 1]
  if (t >= last.t) return last.v
  let i = 0
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++
  const a = keys[i], b = keys[i + 1]
  if (typeof a.v !== 'number' || typeof b.v !== 'number' || a.easing === 'hold') return a.v
  const span = b.t - a.t || 1
  return a.v + (b.v - a.v) * ((t - a.t) / span)
}

/* Walk the layer tree, collecting every keyframe-track binding. A morph layer (`morph.steps`)
 * contributes a HEADER first — its `morphT` track in Shape / Crossfade, a synthetic one (read-only,
 * the step positions the cycle gives) in Blend — and its other tracks `under` it. */
function collectTracks(layers, out = []) {
  for (const l of layers) {
    const steps = Array.isArray(l.morph?.steps) ? l.morph.steps : null
    if (steps?.length) {
      const name = l.morph.name || 'Morph'
      const names = (keys) => keys.map((k) => steps[((Math.round(k.v) % steps.length) + steps.length) % steps.length]?.label ?? '')
      const mt = isBinding(l.morphT) && l.morphT.bind === 'track' ? l.morphT : null
      const keys = mt ? mt.keys : keysFor(steps.map((_, i) => i), l.morph.cycle ?? 'loop', l.morph.curve ?? 'in-out')
      out.push({ id: `${l.id}:morph`, layerId: l.id, key: 'morphT', label: name, keys, header: true, readOnly: !mt, names: names(keys), steps: steps.length })
    }
    /* the layer's own keyed values and its effects' keyed settings (plan 77 1.30), named as the dock names a clip */
    for (const tr of layerTracks(l)) {
      if (tr.key === 'morphT' && steps?.length) continue
      out.push({ id: `${l.id}:${tr.key}`, layerId: l.id, key: tr.key, label: `${labelForLayer(l)} / ${tr.key}`, keys: tr.keys, patch: tr.patch, under: steps?.length ? `${l.id}:morph` : null })
    }
    if (Array.isArray(l.children)) collectTracks(l.children, out)
  }
  return out
}

export function useTimelineUp() {
  const { layers } = useComposeState()
  const morph = useMorph()
  const pinned = useTimelinePinned()
  const dismissed = useTimelineDismissed()
  const hasTrack = useMemo(() => collectTracks(layers).length > 0, [layers])
  return !!morph.active || (!dismissed && (hasTrack || pinned))
}
