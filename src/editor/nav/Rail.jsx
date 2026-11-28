/* Rail: fxr's own edge rail (plan 64 1.3). Copied from KOL's Rail (kol-component organisms/Rail.jsx, its kolbox
   branch; the roles, the scrim, the slide and the phone rule are KOL's other looks and fxr draws none of them), with
   its kolbox look (kol-theme `.kol-rail--kolbox`) rewritten as utilities on kolbox's tokens, so fxr's rails stop
   leaning on a DS part (the user, 2026-11-28: "WHY wouldnt we OWN OUR OWN NAVIGATION").
   kolbox (the default): the panel fill, the 240 width (`--kol-kolbox-rail-w`, which RailResize sets on its wrapper),
   the clip, the 1 edge line in the border ink over the rail's inner edge (side left: its right; right or bottom: its
   left), so the content keeps the full width. Slots: `header` and `footer` stay put, the body scrolls
   (`data-rail-body`). `collapsed` the 49 strip (`--kol-kolbox-rail-w-collapsed`). Under 768 the full width, as tall as
   its content, the edge line along its top. `aria-label` names it. */
export default function Rail({ variant = 'kolbox', side = 'left', 'aria-label': ariaLabel, header, footer, collapsed = false, children, className = '' }) {
  return (
    <aside
      aria-label={ariaLabel}
      data-rail={side}
      data-collapsed={collapsed || undefined}
      className={`relative flex h-full shrink-0 flex-col overflow-hidden bg-panel ${collapsed ? 'w-(--kol-kolbox-rail-w-collapsed)' : 'w-(--kol-kolbox-rail-w)'} max-md:w-full max-md:h-auto before:absolute before:inset-y-0 before:z-10 before:w-px before:bg-border ${side === 'left' ? 'before:right-0' : 'before:left-0'} max-md:before:inset-x-0 max-md:before:top-0 max-md:before:bottom-auto max-md:before:h-px max-md:before:w-auto ${className}`.trim()}
    >
      {header && <div className="shrink-0">{header}</div>}
      <div className="min-h-0 flex-1 overflow-y-auto" data-rail-body>{children}</div>
      {footer && <div className="shrink-0">{footer}</div>}
    </aside>
  )
}
