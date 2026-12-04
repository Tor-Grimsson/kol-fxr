import { Children } from 'react'
import { useRailResize } from '../app/RailResize.jsx'

/* SectionSplit (plan 91 12.3, his "why cant I drag height anywhere??"): two stacked rail sections with a draggable
   boundary between them, on the rails' own gesture (app/RailResize.jsx, the kit's useDragResize with its `line` handle):
   the pointer turns to the two arrows over the boundary, a drag sizes the top section, a double press puts it back, and
   the height is kept across reloads under `token`, one per screen. The bottom section takes the rest and scrolls on its
   own; neither goes under its head (the top stops at `--<token>-snap`, the bottom at the 41 of a section's rule and
   head). A top section collapsed to its head (`data-collapsed`, LabeledControlSection) drops the drag and its height.
   token: the name family, with `--<token>-h` (default), `-snap` (floor) and `-step` (the keys' step) in kolbox.css's
   sizes block. children: the top section, then the bottom one. Fills its parent's height (a rail body). */
export default function SectionSplit({ token, children }) {
  const [top, bottom] = Children.toArray(children)
  const { ref, handle } = useRailResize(token, 'top')
  return (
    <div className="flex h-full min-h-0 flex-col" data-section-split={token}>
      <div ref={ref} style={{ height: `var(--${token}-h)` }}
        className="relative max-h-[calc(100%-41px)] shrink-0 has-[[data-collapsed]]:h-auto! [&:has([data-collapsed])>[data-rail-edge]]:hidden">
        <div className="h-full overflow-y-auto">{top}</div>
        {handle}
      </div>
      <div className="min-h-[41px] flex-1 basis-0 overflow-y-auto">{bottom}</div>
    </div>
  )
}
