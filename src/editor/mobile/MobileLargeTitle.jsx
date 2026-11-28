/* MobileLargeTitle: the screen's title, Inter 34 / 41 bold, 41 tall. `muted` while a card stands over the screen. */
export default function MobileLargeTitle({ children, muted = false, className = '' }) {
  return <h1 className={`m-0 w-fit text-[34px] leading-[41px] font-bold whitespace-nowrap ${muted ? 'text-muted' : 'text-text'} ${className}`} data-mobile-large-title>{children}</h1>
}
