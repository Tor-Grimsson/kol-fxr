/* MobileCaption: Inter 20 / 24, centred; `lines` as drawn, one entry a line. */
export default function MobileCaption({ lines = [], className = '' }) {
  return <p className={`m-0 text-center text-[20px] leading-[24px] whitespace-nowrap text-text ${className}`} data-mobile-caption>{lines.map((l, i) => <span key={i} className="block">{l}</span>)}</p>
}
