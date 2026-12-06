/* CatalogGrid: fxr's own card grid for Home and the Library (plan 64 2.1), carried from kol-shell's CatalogGrid
   `variant="kolbox"` (0.132.0), which was utilities already. Tracks no narrower than 250 (plan 94 1.2: Figma's page has 4 cards a row at 1680 wide, 310.75 each, where 240 gave 5), gap 32, 34 in from the sides
   and 22 under the title row (Figma's file browser's 4 cards a row at its width); one a row on a phone. `variant` is
   accepted and ignored. */
export default function CatalogGrid({ children, className }) {
  return (
    <div className={`min-h-0 flex-1 overflow-y-auto max-md:flex-none max-md:overflow-visible ${className ?? ''}`.trim()} data-file-grid>
      <div role="list" className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-x-8 gap-y-8 px-[34px] pt-[22px] pb-8 max-md:grid-cols-1 max-md:px-4 max-md:pb-28">{children}</div>
    </div>
  )
}
