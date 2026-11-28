import { IconLoader } from '@kolkrabbi/kol-icons'
import { Avatar } from '@kolkrabbi/kol-component'

/* MobilePlanRow: a team's mark (Avatar xs) and its name (15 / 18), the tick at the right on the one in use. */
export default function MobilePlanRow({ initial, picture, name, selected = false, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-11 w-full items-center gap-3 text-left outline-none" data-mobile-plan-row>
      <Avatar size="xs" initial={initial} src={picture ?? undefined} />
      <span className="min-w-0 flex-1 truncate text-[15px] leading-[18px] text-text">{name}</span>
      {selected && <span className="text-text"><IconLoader name="check" size={27} /></span>}
    </button>
  )
}
