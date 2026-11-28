/* MobileSwitch: the phone's switch, 51 by 31 with a 27 knob, pressed on a 44 high band; on, the accent. */
export default function MobileSwitch({ label, on, onChange, disabled }) {
  return (
    <button type="button" role="switch" aria-label={label} aria-checked={on} disabled={disabled} onClick={() => onChange?.(!on)}
      className="flex h-11 shrink-0 items-center outline-none disabled:opacity-40" data-mobile-switch>
      <span className={`flex h-[31px] w-[51px] items-center rounded-full p-[2px] transition-colors ${on ? 'bg-accent' : 'bg-(--kol-oq-24)'}`}>
        <span className={`size-[27px] rounded-full bg-text transition-transform ${on ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  )
}
