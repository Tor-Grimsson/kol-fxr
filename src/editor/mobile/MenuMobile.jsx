/* MenuMobile: the phone's menu, 250 wide on oq-16 (wider with a longer row, to 16 short of each side), radius 24, 10 above and below its rows (MenuItemMobile,
   MenuSeparatorMobile). A tap outside it closes it. `className` places it (it is fixed to the screen). */
export default function MenuMobile({ open, onClose, label, className = '', style, children }) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 z-50" onClick={onClose} data-menu-mobile-away />
      <div role="menu" aria-label={label} style={style} className={`fixed z-50 flex w-max max-w-[calc(100vw-32px)] min-w-[250px] flex-col overflow-hidden rounded-[24px] bg-(--kol-oq-16) py-[10px] font-sans text-text ${className}`} data-menu-mobile>
        {children}
      </div>
    </>
  )
}
