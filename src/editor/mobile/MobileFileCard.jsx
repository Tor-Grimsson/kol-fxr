import MobileThumbnail from './MobileThumbnail.jsx'

/* MobileFileCard: a 162 wide card, the 92 high cover over the name (13 / 16) and, when there is one, its folder (12 / 15,
   muted); 8 apart without the folder line, 4 with it. */
export default function MobileFileCard({ src, glyph, folder = false, name, sub, onClick }) {
  return (
    <button type="button" onClick={onClick} data-mobile-file-card
      className={`flex w-[162px] shrink-0 flex-col items-start text-left outline-none ${sub ? 'gap-1' : 'gap-2'}`}>
      <MobileThumbnail src={src} glyph={glyph} folder={folder} wide />
      <span className="w-full truncate text-[13px] leading-[16px] text-text" data-name>{name}</span>
      {sub && <span className="w-full truncate text-[12px] leading-[15px] text-muted">{sub}</span>}
    </button>
  )
}
