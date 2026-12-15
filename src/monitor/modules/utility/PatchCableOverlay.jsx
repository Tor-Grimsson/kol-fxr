// PatchCableOverlay — the patch cables between jacks. The drawing (catenary, strokes, shadow, hit stroke) is KOL's
// `PatchCableOverlay` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.3); the routing, the jack measuring,
// the pointer and the Shift key stay here.

import { useEffect, useState } from 'react'
import { PatchCableOverlay as KolPatchCableOverlay } from '@kolkrabbi/kol-hardware'
import { usePatchRouting } from '../../hooks/usePatchRouting.jsx'

function getJackCenter(element, container) {
  if (!element || !container) return null
  const er = element.getBoundingClientRect()
  const cr = container.getBoundingClientRect()
  // CSS zoom scales getBoundingClientRect but SVG coords are in unzoomed space.
  // The zoom may sit on an ANCESTOR (the stage board zooms the whole dock), so
  // read the cumulative factor off the container itself: rendered ÷ layout
  // width. `style.zoom` alone was 1 on the stage and every cable shrank toward
  // the dock's corner at any zoom but 1 (2026-09-02).
  const zoom = (container.offsetWidth && cr.width / container.offsetWidth) || parseFloat(container.style.zoom) || 1
  return {
    x: (er.left + er.width / 2 - cr.left) / zoom + container.scrollLeft,
    y: (er.top + er.height / 2 - cr.top) / zoom,
  }
}

export default function PatchCableOverlay({ containerRef, cableVisibility = 'on', cableLocked = false, onCableUnlock }) {
  const routing = usePatchRouting()
  const [mousePos, setMousePos] = useState(null)
  const [, forceUpdate] = useState(0)
  const [altDown, setAltDown] = useState(false)
  const [hoveredCable, setHoveredCable] = useState(null)

  // Track alt key
  useEffect(() => {
    const down = (e) => { if (e.shiftKey) setAltDown(true) }
    const up = (e) => { if (e.key === 'Shift') { setAltDown(false); setHoveredCable(null) } }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  // Re-render after connections change (delayed so jacks register first)
  const conns = routing?.connections
  useEffect(() => {
    const id = requestAnimationFrame(() => forceUpdate(n => n + 1))
    return () => cancelAnimationFrame(id)
  }, [conns])

  // Track mouse + scroll for pending cable only. Existing cables are positioned in
  // content-space, which is scroll-invariant — the SVG scrolls with its container
  // naturally, so no re-render is needed during normal panning. We only need scroll
  // updates while the user is dragging a pending cable (mouse-pos → content-space
  // mapping depends on scrollLeft, and scroll without mousemove would otherwise
  // leave the cable tip stale).
  useEffect(() => {
    if (!routing?.pendingOutput) { setMousePos(null); return }
    const container = containerRef?.current
    const handleMove = (e) => {
      if (!container) return
      const cr = container.getBoundingClientRect()
      const zoom = parseFloat(container.style.zoom) || 1
      setMousePos({
        x: (e.clientX - cr.left) / zoom + container.scrollLeft,
        y: (e.clientY - cr.top) / zoom,
      })
    }
    const handleScroll = () => forceUpdate(n => n + 1)
    window.addEventListener('pointermove', handleMove)
    if (container) container.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      if (container) container.removeEventListener('scroll', handleScroll)
    }
  }, [routing?.pendingOutput, containerRef])

  if (!routing) return null

  const { connections, pendingOutput, jackRefs } = routing
  const container = containerRef?.current

  const cables = connections.map((conn) => {
    const from = getJackCenter(jackRefs.current[`${conn.fromModuleId}:out:${conn.fromPort}`], container)
    const to = getJackCenter(jackRefs.current[`${conn.toModuleId}:in:${conn.toPort}`], container)
    return from && to ? { from, to, conn } : null
  }).filter(Boolean)

  let pending = null
  if (!cableLocked && pendingOutput && mousePos) {
    const from = getJackCenter(jackRefs.current[`${pendingOutput.moduleId}:out:${pendingOutput.port}`], container)
    if (from) pending = { from, to: mousePos }
  }

  return (
    <KolPatchCableOverlay
      cables={cables}
      pending={pending}
      width={container ? container.scrollWidth : '100%'}
      height={container ? container.clientHeight : '100%'}
      visibility={cableVisibility}
      interactive={altDown}
      hovered={hoveredCable}
      onCableEnter={setHoveredCable}
      onCableLeave={() => setHoveredCable(null)}
      onCableClick={(i, e) => { e.stopPropagation(); if (cableLocked && onCableUnlock) onCableUnlock() }}
      onCableDoubleClick={(i, e) => { e.stopPropagation(); routing?.removeConnection(cables[i].conn.toModuleId, cables[i].conn.toPort) }}
    />
  )
}
