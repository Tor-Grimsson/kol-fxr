import { IconLoader } from '@kolkrabbi/kol-icons'

/* IconButtonMobile: the round 44 button. variant: `raised` (oq-24 with the hairline, Recents' plus), `soft` (oq-16, the
   file view's), `light` (oq-64, Log in's). `size`: the glyph's, as drawn (20, 24, 26, 32). */
const LOOK = { raised: 'border border-(--kol-fg-08) bg-(--kol-oq-24)', soft: 'bg-(--kol-oq-16)', light: 'bg-(--kol-oq-64)' }
export default function IconButtonMobile({ icon, size = 20, variant = 'raised', label, className = '', ...rest }) {
  return (
    <button type="button" aria-label={label} className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-text outline-none ${LOOK[variant]} ${className}`} data-icon-button-mobile {...rest}>
      <IconLoader name={icon} size={size} />
    </button>
  )
}
