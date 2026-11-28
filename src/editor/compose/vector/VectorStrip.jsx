import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, Menu } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { useRef } from 'react'

/* THE VECTOR TOOL STRIP (plan 58 W2.1; the user's Figma shot, 2026-11-28): while a path's nodes are edited it floats
   just above the main toolbar: Move, Lasso, then Paint, Bend, Cut, Erase, then More (Shape builder, Variable width),
   then X; the active tool is filled. Held Cmd in Move lights Bend for as long as it is held. Drawn through a portal:
   the overlay that owns it lives inside the zoomed canvas, the strip does not zoom or pan.
   Shape builder works on several selected shapes, not inside one path: its row leaves node editing and opens it
   (`kol:shape-builder`, compose/vector/ShapeBuilder.jsx). */
const GROUPS = [
  [{ id: 'move', icon: 'pointer-node', label: 'Move' }, { id: 'lasso', icon: 'lasso', label: 'Lasso' }],
  [{ id: 'paint', icon: 'paint-bucket', label: 'Paint' }, { id: 'bend', icon: 'bezier', label: 'Bend' }, { id: 'cut', icon: 'scissors', label: 'Cut' }, { id: 'erase', icon: 'eraser', label: 'Erase' }],
]

/* the main toolbar's box on screen: the strip sits centred 8 above it */
function dockRect() {
  let el = document.querySelector('button[aria-label="Select"]')
  while (el && el.getBoundingClientRect().width < 300) el = el.parentElement
  return el?.getBoundingClientRect() ?? null
}

export default function VectorStrip({ tool, bending, onTool, onExit }) {
  const [at, setAt] = useState(null)
  const [more, setMore] = useState(false)
  const moreRef = useRef(null)
  useLayoutEffect(() => {
    const place = () => { const r = dockRect(); setAt(r ? { left: r.left + r.width / 2, bottom: window.innerHeight - r.top + 8 } : { left: window.innerWidth / 2, bottom: 72 }) }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])
  if (!at) return null
  const lit = (id) => (id === 'bend' ? bending || tool === 'bend' : tool === id && !bending)
  return createPortal(
    <div data-vector-strip className="kol-kolbox-surface fixed z-40 flex -translate-x-1/2 items-center gap-1 rounded-[var(--kol-radius-12)] p-1 shadow-dock"
      style={{ left: at.left, bottom: at.bottom }} onMouseDown={(e) => e.stopPropagation()}>
      {GROUPS.map((group, g) => (
        <span key={g} className="flex items-center gap-1">
          {g > 0 && <span aria-hidden className="mx-1 h-5 w-px bg-border" />}
          {group.map((t) => (
            <Button variant="kolbox" key={t.id} tone={lit(t.id) ? 'primary' : 'ghost'} aria-pressed={lit(t.id)} data-vector-tool-button={t.id} onClick={() => onTool(t.id)}>
              <IconLoader name={t.icon} size={16} />{t.label}
            </Button>
          ))}
        </span>
      ))}
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <span ref={moreRef} className="flex">
        <Button variant="kolbox" tone={tool === 'width' ? 'primary' : 'ghost'} aria-haspopup="menu" aria-expanded={more} data-vector-tool-button="more" onClick={() => setMore((o) => !o)}>
          More<IconLoader name="chevron-down" size={12} />
        </Button>
      </span>
      <Menu variant="kolbox" aria-label="More vector tools" anchor={moreRef} open={more} onClose={() => setMore(false)} onSelect={(r) => r.run?.()}
        groups={[[
          { label: 'Shape builder', icon: 'shapes', shortcut: 'M', run: () => { onExit(); window.dispatchEvent(new CustomEvent('kol:shape-builder')) } },
          { label: 'Variable width', icon: 'stroke-weight', shortcut: '⇧W', check: tool === 'width', run: () => onTool('width') },
        ]]} />
      <span aria-hidden className="mx-1 h-5 w-px bg-border" />
      <Button variant="kolbox" tone="ghost" iconOnly="x" aria-label="Done" data-vector-tool-button="exit" onClick={onExit} />
    </div>,
    document.body,
  )
}
