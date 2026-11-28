import { useEffect, useMemo, useRef, useState } from 'react'
import { Input, Menu } from '@kolkrabbi/kol-component'

/* MenuZoom (the Zoom menu view 242:36910, W12): opened OVER the zoom field (28.5; the right rail's top and the right pill
   since the top rail went, plan-2026-11-20 W1.2), its field lying on the zoom's
   field, flipped to the zoom's right edge. MenuField at its head (an Input holding
   the live percent; a number and Enter zooms to it), then Zoom in, Zoom out, Zoom to fit, Zoom to 50%, Zoom to 100%.
   Every row drives the editor's viewport through its own window events (`kol:zoom-to` { scale }, real, 1 = 100%, and
   `kol:zoom-fit`, packages/design-editor CanvasView.jsx); with no editor canvas on the screen nothing answers them.
   The shortcuts are the editor's own keys (its keymap: ⌘= ⌘- ⌘0 ⌘1), not the file's ⇧1 and ⇧0, which kolbox does not
   bind (decided 2026-11-18, for his review).
   199 wide: Figma's panel, read in its dev tools 2026-11-28 (plan 66 1.2; was 198).
   A screen with its own zoom (Write, plan 66 1.2) hands in, each unset as before:
     onZoom(scale)  what the field's Enter does (1 = 100%); unset, `kol:zoom-to`
     rows           the zoom rows ({ label, shortcut, run }) in place of the editor's five
     groups         more groups under a line after them (Write's show and hide rows, with their checks)
     under          the menu opens under the field, its right edge on the field's, 4 below (Figma's), not over it
     select         the field takes the focus with its text selected when the menu opens (Figma's) */
const to = (scale) => window.dispatchEvent(new CustomEvent('kol:zoom-to', { detail: { scale } }))
const fit = () => window.dispatchEvent(new CustomEvent('kol:zoom-fit', { detail: { to: 'frame' } }))
const WIDTH = 199

export default function MenuZoom({ anchor, open, onClose, zoom = 1, onZoom = to, rows: own, groups = [], under = false, select = false }) {
  const pct = `${Math.round(zoom * 100)}%`
  const [draft, setDraft] = useState(null)
  const fieldAt = useRef(null)
  const rows = own ?? [
    { label: 'Zoom in', shortcut: '⌘+', run: () => to(zoom * 1.2) },
    { label: 'Zoom out', shortcut: '⌘−', run: () => to(zoom / 1.2) },
    { label: 'Zoom to fit', shortcut: '⌘0', run: fit },
    { label: 'Zoom to 50%', run: () => to(0.5) },
    { label: 'Zoom to 100%', shortcut: '⌘1', run: () => to(1) },
  ]
  /* under: the field's box with its left moved to the menu's left, so the base Menu's own place (under its anchor, 4
     below, the left edges together) puts the menu's right edge on the field's */
  const at = useMemo(() => (under ? {
    getBoundingClientRect() { const r = anchor?.current?.getBoundingClientRect() ?? new DOMRect(); return { left: r.right - WIDTH, right: r.right, top: r.top, bottom: r.bottom, width: WIDTH, height: r.height } },
    contains: (t) => !!anchor?.current?.contains(t),
  } : anchor), [under, anchor])
  /* after the Menu has taken the focus for its rows (on its first frame) */
  useEffect(() => {
    if (!open || !select) return
    const id = requestAnimationFrame(() => { const el = fieldAt.current?.querySelector('input'); el?.focus(); el?.select() })
    return () => cancelAnimationFrame(id)
  }, [open, select])
  const field = (
    <div ref={fieldAt} className="flex shrink-0" data-menu-field data-chosen>
      <Input variant="kolbox"
        aria-label="Zoom"
        className="flex-1"
        value={draft ?? pct}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          /* else the Enter's keypress lands on the field that takes the focus back, and opens the menu again */
          e.preventDefault()
          const n = parseFloat(draft ?? pct)
          if (Number.isFinite(n) && n > 0) onZoom(n / 100)
          setDraft(null)
          onClose?.()
        }}
      />
    </div>
  )
  return <Menu variant="kolbox" aria-label="Zoom" anchor={at} open={open} onClose={onClose} groups={[rows, ...groups]} onSelect={(row) => row.run?.()} placement={under ? 'bottom-start' : 'over'} panelClassName="w-[199px]">{field}</Menu>
}
