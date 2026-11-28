import { IconLoader } from '@kolkrabbi/kol-icons'
import { Avatar } from '@kolkrabbi/kol-component'

/* MobileProfileRow: the account's picture (Avatar xs), its name (15 / 18 medium) over its email (13 / 16, muted), the
   chevron at the right; 12 apart. With no account (no initial, no picture) the person glyph stands for the picture: the
   empty avatar is the panel's own colour. */
export default function MobileProfileRow({ name, email, initial, picture, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-11 w-full items-center gap-3 text-left outline-none" data-mobile-profile-row>
      {initial || picture ? <Avatar size="xs" initial={initial} src={picture ?? undefined} /> : <span className="flex size-5 items-center justify-center text-text"><IconLoader name="user" size={20} /></span>}
      <span className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
        <span className="truncate text-[15px] leading-[18px] font-medium text-text">{name}</span>
        {email && <span className="truncate text-[13px] leading-[16px] text-muted">{email}</span>}
      </span>
      <span className="text-text"><IconLoader name="chevron-right" size={14} /></span>
    </button>
  )
}
