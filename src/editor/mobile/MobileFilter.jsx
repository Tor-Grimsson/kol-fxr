/* MobileFilter: the filter words, 13 / 16, 16 apart; the chosen one semibold at full ink, the others muted. Each pressed
   on a 44 square band at least. */
export default function MobileFilter({ options, value, onChange }) {
  return (
    <div role="tablist" className="flex items-start gap-4" data-mobile-filter>
      {options.map((o) => (
        <button key={o} type="button" role="tab" aria-selected={value === o} onClick={() => onChange?.(o)}
          className={`-mx-[14px] -my-[14px] h-11 px-[14px] text-[13px] leading-[16px] whitespace-nowrap outline-none ${value === o ? 'font-semibold text-text' : 'text-muted'}`}>{o}</button>
      ))}
    </div>
  )
}
