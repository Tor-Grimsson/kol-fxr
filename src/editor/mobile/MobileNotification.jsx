import { Avatar } from '@kolkrabbi/kol-component'

/* MobileNotification: who (Avatar xs) beside their name (15 / 18 semibold) and the date (13 / 16, muted), over what
   happened (13 / 16); 12 between the picture and the words, 4 between the lines. */
export default function MobileNotification({ initial, picture, who, when, what }) {
  return (
    <div className="flex items-start gap-3" data-mobile-notification>
      <Avatar size="xs" initial={initial} src={picture ?? undefined} />
      <div className="flex flex-col gap-1 whitespace-nowrap">
        <div className="flex items-start gap-2">
          <span className="text-[15px] leading-[18px] font-semibold text-text">{who}</span>
          <span className="text-[13px] leading-[16px] text-muted">{when}</span>
        </div>
        <span className="text-[13px] leading-[16px] text-text">{what}</span>
      </div>
    </div>
  )
}
