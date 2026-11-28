import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileSectionHeader: a group's title, 15 / 18 semibold with its chevron (16) when it opens the group (onClick), or
   `large`, Settings' 17 / 21. A title that opens is pressed on a 44 high band. */
export default function MobileSectionHeader({ children, large = false, onClick }) {
  const words = <span className={`font-semibold whitespace-nowrap ${large ? 'text-[17px] leading-[21px]' : 'text-[15px] leading-[18px]'}`}>{children}</span>
  if (!onClick) return <h2 className="m-0 flex items-center gap-1 text-text" data-mobile-section-header>{words}</h2>
  return (
    <button type="button" onClick={onClick} className="-my-[13px] flex h-11 items-center gap-1 text-text outline-none" data-mobile-section-header>
      {words}<IconLoader name="chevron-right" size={16} />
    </button>
  )
}
