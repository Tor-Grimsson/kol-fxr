import { useRef, useState } from 'react'
import RailGrabber from './RailGrabber.jsx'
import RailTitle from './RailTitle.jsx'

/* BottomRail: the rail from the screen's foot, its top 71 under the status bar's foot (118 from the top), full width, on
   the panel with its top corners at 38. The header (8 down: RailGrabber, 32, RailTitle) is pinned; the body scrolls. A
   drag down on the header by more than 80 closes it (onClose), as a tap on the dim behind it does. */
export default function BottomRail({ title, onClose, children }) {
  const start = useRef(null)
  const [dy, setDy] = useState(0)
  const down = (e) => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (start.current != null) setDy(Math.max(0, e.clientY - start.current)) }
  const up = () => { const d = dy; start.current = null; setDy(0); if (d > 80) onClose?.() }
  return (
    <section role="dialog" aria-label={title} className="fixed inset-x-0 top-[118px] bottom-0 z-50 flex flex-col overflow-hidden rounded-t-[38px] bg-panel font-sans" style={dy ? { transform: `translateY(${dy}px)` } : undefined} data-bottom-rail>
      <header className="flex shrink-0 touch-none flex-col items-center gap-8 pt-2" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <RailGrabber />
        <RailTitle>{title}</RailTitle>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  )
}
