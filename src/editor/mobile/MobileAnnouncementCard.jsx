import ButtonMobile from './ButtonMobile.jsx'

/* MobileAnnouncementCard: 344 wide on the panel, radius 16, 16 in: the 312 square picture box (oq-08, or `picture`),
   the title (17 / 21 medium) and its line (15 / 29, muted) 20 under it and 10 over the button (ButtonMobile accent). With
   no `line` and no `action` it is the picture and the title alone. `compact`: the app carousel's card (8.1), 200 wide on
   the ground. The picture box is a square, the card's width less the 16 a side (312 in the 344 card, 168 in the 200
   one), so a `style` width makes the card any size (the desk's landing). */
export default function MobileAnnouncementCard({ picture, title, line, action, onAction, compact = false, className = '', ...rest }) {
  return (
    <div className={`flex flex-col items-start overflow-hidden rounded-[16px] p-4 ${compact ? 'w-[200px] bg-ground' : 'w-[344px] bg-panel'} ${className}`} data-mobile-announcement-card {...rest}>
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-(--kol-oq-08)">
        {picture && <img alt="" src={picture} draggable={false} className="pointer-events-none absolute inset-0 size-full object-cover" />}
      </div>
      <div className={`flex w-full flex-col gap-2 pt-5 ${line || action ? 'pb-[10px]' : ''}`}>
        <p className="m-0 text-[17px] leading-[21px] font-medium whitespace-nowrap text-text">{title}</p>
        {line && <p className="m-0 text-[15px] leading-[29px] text-muted">{line}</p>}
      </div>
      {action && <ButtonMobile variant="accent" className="w-full" onClick={onAction}>{action}</ButtonMobile>}
    </div>
  )
}
