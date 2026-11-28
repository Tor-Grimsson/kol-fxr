import { IconLoader } from '@kolkrabbi/kol-icons'

/* SearchFieldMobile: the 44 high round field on oq-16, the search glyph (18) then the words (17 / 21). */
export default function SearchFieldMobile({ value, onChange, placeholder = 'Find files or folders' }) {
  return (
    <label className="flex h-11 w-full items-center gap-2 overflow-hidden rounded-full bg-(--kol-oq-16) pl-3 text-muted" data-search-field-mobile>
      <IconLoader name="search" size={18} />
      <input type="search" value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent pr-3 text-[17px] leading-[21px] text-text outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
    </label>
  )
}
