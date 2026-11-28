/* ButtonMobile: the phone's 44 high button, Inter 17 / 21 medium. variant: `filled` (the text colour's ground, Log in's,
   radius 6), `accent` (the Got it card's, radius 16), `tonal` (oq-24, Settings' Done, radius 16) or `plain` (no ground;
   drawn 21 high, pressed on its 44). */
const LOOK = {
  filled: 'rounded-[6px] bg-text text-ground',
  accent: 'rounded-[16px] bg-accent text-on-accent',
  tonal: 'rounded-[16px] bg-(--kol-oq-24) px-4 text-text',
  plain: 'text-text',
}
export default function ButtonMobile({ variant = 'filled', children, className = '', ...rest }) {
  return (
    <button type="button" className={`flex h-11 shrink-0 items-center justify-center overflow-hidden text-[17px] leading-[21px] font-medium whitespace-nowrap outline-none ${LOOK[variant]} ${className}`} data-button-mobile={variant} {...rest}>
      {children}
    </button>
  )
}
