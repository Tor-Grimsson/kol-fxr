/* MobileDivider: the screen-wide 1 px rule on oq-24. */
export default function MobileDivider({ className = '' }) {
  return <div role="separator" className={`h-px w-full bg-(--kol-oq-24) ${className}`} data-mobile-divider />
}
