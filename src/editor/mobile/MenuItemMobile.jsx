import { IconLoader } from '@kolkrabbi/kol-icons'

/* MenuItemMobile: a 44 high row, its glyph (20) 20 in, then the words (17 / 21), 12 apart, 20 clear at the right. */
export default function MenuItemMobile({ icon, children, onClick, check }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className="flex h-11 w-full shrink-0 items-center gap-3 px-5 text-left text-[17px] leading-[21px] text-text outline-none" data-menu-item-mobile>
      {icon && <IconLoader name={icon} size={20} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {check && <span className="text-muted"><IconLoader name="check" size={18} /></span>}
    </button>
  )
}
