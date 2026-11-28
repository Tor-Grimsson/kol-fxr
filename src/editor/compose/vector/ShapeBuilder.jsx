import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasZoomContext } from '../../shell/frame/CanvasZoomContext.js'
import { partitionLayers, uniteGeos } from '../boolean-ops.js'

/* SHAPE BUILDER (plan 58 W5.2, 2026-11-28; Figma's More › Shape builder, M). With two or more overlapping shapes or
   paths selected, the areas they cut each other into are shown over the stage:
     drag across areas   they become one shape (a press on one area makes that area its own shape)
     Alt-click an area   it is removed
   Every gesture rewrites the selected layers as plain paths, one per area left, in ONE undo entry, and the builder
   stays on them. Escape, Enter or M leaves.
   @param {Object[]} layers the selected layers, z-order bottom first, canvas coords
   @param {Function} onApply `(geos: [{ nodes, holes, src }]) => void`, the areas to keep as paths (`src` indexes `layers`)
   @param {Function} onExit */
export default function ShapeBuilder({ layers, viewW, viewH, onApply, onExit }) {
  const zoom = useContext(CanvasZoomContext)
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

  const press = (i) => (e) => {
    e.preventDefault(); e.stopPropagation()
    if (e.altKey) { onApply(regions.filter((_, j) => j !== i)); return }
    setDrag([i])
  }
  const enter = (i) => () => { setOver(i); if (dragRef.current && !dragRef.current.includes(i)) setDrag([...dragRef.current, i]) }
  const accent = 'var(--kol-accent-primary)'
  const tint = (i) => (drag?.includes(i) ? 'color-mix(in srgb, var(--kol-accent-primary) 40%, transparent)' : over === i ? 'color-mix(in srgb, var(--kol-accent-primary) 20%, transparent)' : 'transparent')
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${viewW} ${viewH}`} preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, zIndex: 120, pointerEvents: 'none' }} data-shape-builder={regions.length}>
      {/* a press off every area does nothing and stays in the builder */}
      <rect x={0} y={0} width={viewW} height={viewH} fill="transparent" style={{ pointerEvents: 'all', cursor: 'crosshair' }} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }} />
      {regions.map((r, i) => (
        <path key={i} d={r.d} fillRule="evenodd" fill={tint(i)} stroke={accent} strokeWidth={1} strokeDasharray={`${4 / zoom} ${3 / zoom}`} vectorEffect="non-scaling-stroke"
          style={{ pointerEvents: 'all', cursor: 'crosshair' }}
          onMouseDown={press(i)} onMouseEnter={enter(i)} onMouseLeave={() => setOver((o) => (o === i ? null : o))} data-shape-region={i} />
      ))}
    </svg>
  )
}
