/* TooltipMobile: the accent pill, 44 high, 12 in, its words centred (11 / 13 medium, on-accent). A tap dismisses it. */
export default function TooltipMobile({ children, onClick, className = '' }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-11 items-center justify-center overflow-hidden rounded-full bg-accent px-3 outline-none ${className}`} data-tooltip-mobile>
      <span className="flex-1 text-center text-[11px] leading-[13px] font-medium text-on-accent">{children}</span>
    </button>
  )
}
