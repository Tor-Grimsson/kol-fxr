/* MobileIllustration: the picture box, 312 by 330, radius 12; oq-08 until a picture is given. */
export default function MobileIllustration({ picture, className = '' }) {
  return (
    <div className={`relative h-[330px] w-[312px] shrink-0 overflow-hidden rounded-[12px] bg-(--kol-oq-08) ${className}`} data-mobile-illustration>
      {picture && <img alt="" src={picture} className="absolute inset-0 size-full object-cover" />}
    </div>
  )
}
