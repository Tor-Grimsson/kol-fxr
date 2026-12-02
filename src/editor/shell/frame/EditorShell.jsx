import { useMediaQuery } from '@kolkrabbi/kol-component'

/* EditorShell: fxr's own editor frame (plan 64 3.1, 2026-11-28), the Editor's, Labs', Morph's and Monitor's. Copied from
   kol-component 0.381.0's `utilities/EditorShell.jsx`, its kolbox variant (the only one fxr draws; the two-rail default
   dropped). The look that lived in kol-theme's `.kol-editor-shell--kolbox` and `.kol-editor-canvas--kolbox` rules is
   written here as utilities on kolbox's tokens; the name and props are the DS's (`variant` is still passed and read by
   nobody), so a user changes its import line only.

   `topbar`, then `left`, the canvas (children), `right`; no gutters, the regions' own edge lines. The shell is the ground
   in the label voice (the kolbox text size, Inter 500, the ink); the canvas is kolbox's canvas fill. `canvasFooter` (the
   timeline) floats over the canvas's foot, the canvas's width, out of the layout flow; `toolbar` (the dock or the
   transport) floats at the canvas's bottom centre, 12 above its foot, and an open canvasFooter covers it. Under 768: the
   canvas on top taking what is left, the toolbar under it in the column, the canvasFooter under that (its lanes keep 768
   and slide sideways), then both rails in one column up to half the display, the right rail first (plan 79 1.1). */
export default function EditorShell({ topbar, left, right, canvasFooter, toolbar, children, className = '' }) {
  const phone = useMediaQuery('(max-width: 767px)')
  const canvas = (
    <main className="relative min-w-0 flex-1 overflow-hidden bg-canvas" data-canvas>
      {children}
      {toolbar && !phone && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center pb-3 *:pointer-events-auto" data-toolbar>{toolbar}</div>}
      {canvasFooter && !phone && <div className="absolute inset-x-0 bottom-0 z-20" data-timeline>{canvasFooter}</div>}
    </main>
  )
  return (
    <div className={`relative flex h-full flex-col overflow-hidden bg-ground [font-family:var(--kol-font-family-sans)] [font-size:var(--kol-kolbox-text)] [line-height:var(--kol-kolbox-text-lh)] [letter-spacing:var(--kol-kolbox-text-ls)] font-medium text-text ${className}`.trim()} data-shell>
      {topbar}
      {phone ? (
        <>
          {canvas}
          {/* the transport in the column, under the canvas, never over its foot (plan 79 1.1) */}
          {toolbar && <div className="flex shrink-0 justify-center bg-canvas px-2 pb-2" data-toolbar>{toolbar}</div>}
          {canvasFooter && <div className="shrink-0 overflow-x-auto" data-timeline><div className="w-[768px]">{canvasFooter}</div></div>}
          {/* the rails take what they hold, up to half the display; the canvas takes the rest (plan 79 1.1) */}
          {(left || right) && <div className="max-h-[50dvh] shrink-0 overflow-y-auto" data-shell-rails>{right}{left}</div>}
        </>
      ) : (
        <div className="flex min-h-0 flex-1">
          {left}
          {canvas}
          {right}
        </div>
      )}
    </div>
  )
}
