import ButtonMobile from './ButtonMobile.jsx'

/* MobileNavBar: the 44 high bar, the title (17 / 21 semibold) in its middle and Done (ButtonMobile tonal) 19 from the right. */
export default function MobileNavBar({ title, onDone, done = 'Done' }) {
  return (
    <div className="relative h-11 w-full shrink-0" data-mobile-nav-bar>
      <p className="absolute top-[10px] left-1/2 m-0 -translate-x-1/2 text-[17px] leading-[21px] font-semibold whitespace-nowrap text-text">{title}</p>
      <ButtonMobile variant="tonal" className="absolute top-0 right-[19px]" onClick={onDone}>{done}</ButtonMobile>
    </div>
  )
}
