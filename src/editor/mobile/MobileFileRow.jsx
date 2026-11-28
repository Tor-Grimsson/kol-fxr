import { useRef } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import MobileThumbnail from './MobileThumbnail.jsx'

/* MobileFileRow: the cover (MobileThumbnail), the name over its folder, the star when starred; 64 tall. A tap opens, a
   press held 500 ms asks for the row's menu (onLongPress) and the tap that ends it opens nothing. */
export default function MobileFileRow({ src, glyph, folder = false, name, sub, starred = false, onClick, onLongPress, ...rest }) {
  const timer = useRef(null)
  const self = useRef(null)
  const ask = () => onLongPress(self.current.getBoundingClientRect())
  const held = useRef(false)
  const down = () => { held.current = false; if (onLongPress) timer.current = setTimeout(() => { held.current = true; ask() }, 500) }
  const up = () => clearTimeout(timer.current)
  return (
    <button ref={self} type="button" className="flex h-16 w-full shrink-0 items-center gap-4 text-left outline-none select-none [-webkit-touch-callout:none]"
      onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={(e) => { e.preventDefault(); if (onLongPress && !held.current) { held.current = true; ask() } }}
      onClick={() => { if (!held.current) onClick?.() }} data-mobile-file-row {...rest}>
      <MobileThumbnail src={src} glyph={glyph} folder={folder} />
      <span className="flex min-w-0 flex-1 flex-col gap-[2px] overflow-hidden">
        <span className="truncate text-[17px] leading-[21px] text-text" data-name>{name}</span>
        {sub && <span className="truncate text-[15px] leading-[18px] text-muted">{sub}</span>}
      </span>
      {starred && <span className="shrink-0 text-accent-secondary"><IconLoader name="star-solid" size={24} /></span>}
    </button>
  )
}
