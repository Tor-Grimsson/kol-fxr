import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileActionsPill: 96 by 44 on oq-16, 14 in: the comments glyph (24) and more (20), each its own press. */
export default function MobileActionsPill({ onComments, onMore }) {
  return (
    <div className="flex h-11 w-24 shrink-0 items-center justify-between overflow-hidden rounded-full bg-(--kol-oq-16) text-text" data-mobile-actions-pill>
      <button type="button" aria-label="Comments" onClick={onComments} className="flex h-11 w-12 items-center justify-center outline-none"><IconLoader name="message" size={24} /></button>
      <button type="button" aria-label="More" onClick={onMore} className="flex h-11 w-12 items-center justify-center outline-none"><IconLoader name="more" size={20} /></button>
    </div>
  )
}
