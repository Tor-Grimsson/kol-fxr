import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileTab (Figma 413:8600): the glyph over the label, 91 by 52 at most; on a phone narrower than Figma's frame the
   four share the bar (plan 77 W1: at 390 four 91s ran 30 past the bar). The lit tab draws the dark pill and the accent label.
   The glyph's size is the tab's own (his capture: Recents 28, Search 18, Activity 28, Mirror 27), in a 28 box. */
export default function MobileTab({ icon, size = 28, label, selected = false, onClick }) {
  return (
    <button type="button" aria-label={label} aria-current={selected ? 'page' : undefined} onClick={onClick} data-mobile-tab={label}
      className={`flex h-[52px] max-w-[91px] min-w-0 flex-1 flex-col items-center justify-center gap-[2px] rounded-full outline-none ${selected ? 'bg-ground' : ''}`}>
      <span className="flex size-7 items-center justify-center"><IconLoader name={icon} size={size} /></span>
      <span className={`text-[10px] leading-[12px] font-medium whitespace-nowrap ${selected ? 'text-accent' : 'text-text'}`}>{label}</span>
    </button>
  )
}
