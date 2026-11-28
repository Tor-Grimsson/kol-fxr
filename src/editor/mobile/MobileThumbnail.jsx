import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileThumbnail: a file's cover in an 8 round box with the hairline, the kind's glyph on its accent badge at 10, 10;
   a folder is the oq-16 box with the folder glyph, 31, in its middle. `wide`: the card's 162 by 92, else the row's 116 by 64. */
export default function MobileThumbnail({ src, glyph, folder = false, wide = false }) {
  const box = wide ? 'h-[92px] w-[162px]' : 'h-16 w-[116px]'
  if (folder) return <span className={`${box} flex shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-(--kol-oq-16)`}><IconLoader name="folder" size={31} /></span>
  return (
    <span className={`${box} relative flex shrink-0 items-start overflow-hidden rounded-[8px] border border-(--kol-fg-08) pt-[10px] pl-[10px]`}>
      {src && <img alt="" src={src} className="pointer-events-none absolute inset-0 size-full object-cover" />}
      {glyph && <span className="relative flex size-5 items-center justify-center rounded-[6px] bg-accent text-on-accent"><IconLoader name={glyph} size={16} /></span>}
    </span>
  )
}
