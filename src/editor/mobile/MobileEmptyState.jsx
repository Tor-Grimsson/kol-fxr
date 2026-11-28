import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileEmptyState: the glyph over the title and its line, centred. The glyph's box is 90 by 61: the folder is drawn 90
   across and fills it; a square glyph takes `iconSize` 61, so the box cuts none of it. `lines`: the line as drawn,
   one entry a line. `compact`: Recents' (24 under the glyph, title 13 / 16, line 13 / 28), else Mirror's and the
   sheet's (16, title 17 / 21, line 13 / 26). */
export default function MobileEmptyState({ icon, iconSize = 90, title, lines = [], compact = false, className = '' }) {
  return (
    <div className={`flex flex-col items-center ${compact ? 'gap-6' : 'gap-4'} ${className}`} data-mobile-empty-state>
      {icon && <span className="flex h-[61px] w-[90px] items-center justify-center overflow-hidden text-text"><IconLoader name={icon} size={iconSize} /></span>}
      <div className="flex flex-col items-center gap-[6px] whitespace-nowrap">
        <p className={`m-0 font-semibold text-text ${compact ? 'text-[13px] leading-[16px]' : 'text-[17px] leading-[21px]'}`}>{title}</p>
        <p className={`m-0 text-center text-[13px] text-muted ${compact ? 'leading-[28px]' : 'leading-[26px]'}`}>
          {lines.map((l, i) => <span key={i} className="block">{l}</span>)}
        </p>
      </div>
    </div>
  )
}
