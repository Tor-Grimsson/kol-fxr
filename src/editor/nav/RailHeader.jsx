/* RailHeader: fxr's own rail title line (plan 64 1.3). Copied from KOL's RailHeader (kol-component
   molecules/RailHeader.jsx, its kolbox branch; the default branch is KOL's other look), with its kolbox type
   (kol-theme `.kol-rail-header--kolbox` and its title, sub and meta rules) rewritten as utilities on kolbox's tokens.
   A `leading` slot, the title, the `subtitle`, the actions; 16 in. `size` md the plain header: 48 high, the title on the
   label size at the title weight, the subtitle a quiet mono 10 / 14 meta at the right. sm the document header (Figma's
   file header, 240 by 64, image 67 re-measured in the audit 2026-12-03): the title row 22 at 13 down on 13 / 22, the
   subtitle a line 5 under it (12 / 16, muted), 8 under that; 8 right, the actions 8 down. A split button in the sm title (the editor's file name) takes the title's
   type, as KOL's descendant rule gave it. */
export default function RailHeader({ title, subtitle, actions, leading, size = 'md', className = '' }) {
  const sm = size === 'sm'
  return (
    <div className={`flex ${sm ? 'items-start gap-2 pt-[13px] pb-2 pr-2 pl-4' : 'h-12 items-center gap-2 px-4'} ${className}`.trim()} data-rail-header data-rail-head>
      {leading}
      {sm ? (
        <span className="flex! h-auto! min-w-0 flex-1 flex-col">
          <span className="flex h-[22px] min-w-0 items-center text-document tracking-[-0.0025em] text-text [&_div>button]:min-w-0 [&_div>button]:[font-size:inherit] [&_div>button]:[font-weight:inherit] [&_div>button]:[letter-spacing:inherit] [&_div>button]:[line-height:inherit]">{title}</span>
          {subtitle && <span className="mt-[5px] -ml-[4px] truncate px-[4px] py-0 text-[length:var(--kol-kolbox-text)] leading-(--kol-kolbox-text-lh) tracking-(--kol-kolbox-text-ls) text-muted [font-weight:var(--kol-kolbox-label-weight,400)]">{subtitle}</span>}
        </span>
      ) : (
        <>
          <span className="min-w-0 truncate text-section text-text">{title}</span>
          <span className="min-w-0 flex-1 truncate text-right font-mono text-[10px] leading-[14px] text-muted">{subtitle}</span>
        </>
      )}
      {actions && <span className={`flex shrink-0 items-center ${sm ? '-mt-[5px]' : '-mr-1'}`}>{actions}</span>}
    </div>
  )
}
