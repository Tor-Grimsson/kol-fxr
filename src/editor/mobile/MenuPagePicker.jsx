import { IconLoader } from '@kolkrabbi/kol-icons'

/* MenuPagePicker: the file's pages, 250 wide on oq-16, radius 24, 16 in and 12 down: the file's name (13 / 16, muted),
   then a row a page (17 / 21), the open one ticked (18). A tap outside closes it. */
export default function MenuPagePicker({ open, onClose, name, pages, value, onPick, className = '' }) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 z-50" onClick={onClose} />
      <div role="menu" aria-label="Pages" className={`fixed z-50 flex w-[250px] flex-col gap-[14px] overflow-hidden rounded-[24px] bg-(--kol-oq-16) pt-3 pb-[18px] pl-4 font-sans ${className}`} data-menu-page-picker>
        <p className="m-0 text-[13px] leading-[16px] text-muted">{name}</p>
        <div className="flex flex-col">
          {pages.map((p) => (
            <button key={p.id} type="button" role="menuitemradio" aria-checked={p.id === value} onClick={() => onPick(p.id)} className="flex h-11 items-center gap-2 text-left text-[17px] leading-[21px] text-text outline-none" data-page-row>
              <span className="flex size-[18px] items-center justify-center">{p.id === value && <IconLoader name="check" size={18} />}</span>
              <span className="truncate">{p.name}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
