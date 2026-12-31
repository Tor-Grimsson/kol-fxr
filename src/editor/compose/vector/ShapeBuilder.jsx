import { OverlayRegions } from '@kolkrabbi/kol-component'
import { useEffect, useMemo, useRef, useState } from 'react'
import { partitionLayers, uniteGeos } from '../boolean-ops.js'

/* SHAPE BUILDER (plan 58 W5.2, 2026-11-28; Figma's More › Shape builder, M). With two or more overlapping shapes or
   paths selected, the areas they cut each other into are shown over the stage:
     drag across areas   they become one shape (a press on one area makes that area its own shape)
     Alt-click an area   it is removed
   Every gesture rewrites the selected layers as plain paths, one per area left, in ONE undo entry, and the builder
   stays on them. Escape, Enter or M leaves. The areas are drawn by KOL's `OverlayRegions`; the geometry and the
   gestures are here.
   @param {Object[]} layers the selected layers, z-order bottom first, canvas coords
   @param {number} scale screen px per canvas px, as the selection's
   @param {Function} onApply `(geos: [{ nodes, holes, src }]) => void`, the areas to keep as paths (`src` indexes `layers`)
   @param {Function} onExit */
export default function ShapeBuilder({ layers, scale, onApply, onExit }) {
  const regions = useMemo(() => partitionLayers(layers), [layers])
  const [over, setOver] = useState(null)
  const [drag, setDrag] = useState(null) /* the indexes swept so far */
  const dragRef = useRef(null); dragRef.current = drag

  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.closest?.('input, textarea, select, [contenteditable]')) return
      if (e.key === 'Escape' || e.key === 'Enter' || (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey)) { e.preventDefault(); e.stopPropagation(); onExit() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onExit])

  useEffect(() => {
    if (!drag) return undefined
    const onUp = () => {
      const set = dragRef.current
      setDrag(null)
      if (!set?.length) return
      const merged = uniteGeos(set.map((i) => regions[i]))
      if (!merged) return
      /* the merged shape takes the paint of the area the drag began on */
      onApply([...regions.filter((_, i) => !set.includes(i)), { ...merged, src: regions[set[0]].src }])
    }
    window.addEventListener('mouseup', onUp)
    return () => window.removeEventListener('mouseup', onUp)
  }, [!!drag, regions]) // eslint-disable-line react-hooks/exhaustive-deps

  const press = (i, e) => {
    if (e.altKey) { onApply(regions.filter((_, j) => j !== i)); return }
    setDrag([i])
  }
  const enter = (i) => { setOver(i); if (dragRef.current && !dragRef.current.includes(i)) setDrag([...dragRef.current, i]) }
  return <OverlayRegions regions={regions} over={over} picked={drag ?? []} scale={scale} onPress={press} onEnter={enter} onLeave={(i) => setOver((o) => (o === i ? null : o))} />
}
