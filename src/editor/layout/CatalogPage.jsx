/* CatalogPage: fxr's own page frame for Home and the Library (plan 64 2.1, the user: "WHY wouldnt we OWN OUR OWN"),
   carried from kol-shell's CatalogPage `variant="kolbox"` (0.132.0) with its look as utilities, so the DS
   stylesheet no longer draws it. `sidebar` (the home rail) and the main column (children: the top
   bar, the title row, the grid or the list, which scroll). The panel fill, the sans at 12 / 16 in the ink. Under 768 it
   stacks and scrolls as one column. `variant` is accepted and ignored: kolbox is the only look fxr draws. */
export default function CatalogPage({ sidebar, children, className = '' }) {
  return (
    <div className={`flex h-full overflow-hidden bg-panel [font-family:var(--kol-font-family-sans)] text-[12px] leading-[16px] text-text max-md:flex-col max-md:overflow-y-auto ${className}`.trim()} data-browser>
      {sidebar}
      <main className="flex min-w-0 flex-1 flex-col max-md:contents" data-browser-main>{children}</main>
    </div>
  )
}
