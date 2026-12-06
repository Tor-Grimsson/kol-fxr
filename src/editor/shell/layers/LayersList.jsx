import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { findLayerDeep, pathD, rowLabelForLayer, setHoverLayer, shapeOutlineD, useComposeState, useHoverLayer } from '../engine.js'
import Icon from '../../ui/Icon.jsx'
import { openLayerMenu } from './LayerMenu.jsx'
import { Button, IconToggle, Input, TreeRow } from '@kolkrabbi/kol-component'
import { isTyping, matchCombo } from '../../state/keymap.js'

/* The Layers list (round 4, W1), the real LayerStack's behaviour (design-editor compose/LayerStackView.jsx) on kolbox's
   ListRow: the Canvas root row with its chevron, every layer one step inside it, a container's children one more, top
   of the z-order first. Per row: type icon, name, then the eye and the lock, shown only while the pointer is over the
   row, selected or not (W19.8); a hidden layer keeps its eye and a locked one its lock (lit) without hover. A hidden layer's icon and name dim. Click selects, shift or
   cmd click adds to or takes from the selection; double click renames in place (Enter or leaving the field commits,
   Escape cancels, an emptied name falls back to the type label); a right click opens the layer's menu (LayerMenu.jsx).
   THE DRAG is below (R5): into and out of frames and groups, and the z-order. Rows sit 8 apart (the file's LeftRail).
   Chevrons show at rest, as Figma's (audit 2026-12-03). Under the rows, while two or
   more layers are selected, the real stack's own Group N button (its tooltip "Group N selected layers"). */
const CONTAINERS = ['group', 'bool']
/* the Layers header's collapse-all (W19.4): every frame and group in the list closes (plan 91 6.3: frames too, Figma's
   "Collapse layers"), so the top level still shows. ⌥L (Alt+L) presses it, as Figma's */
const COLLAPSE_ALL = 'kolbox:layers-collapse-all'
export const COLLAPSE_LAYERS_COMBO = 'Alt+L'
export const collapseAllLayers = () => window.dispatchEvent(new CustomEvent(COLLAPSE_ALL))
/* IS ANY LAYER OPEN IN THE LIST (plan 91 6.3): the head draws its collapse button only then, as Figma's */
let anyOpen = false
const watchers = new Set()
const setAnyOpen = (v) => { if (v !== anyOpen) { anyOpen = v; watchers.forEach((f) => f()) } }
export const useLayersOpen = () => useSyncExternalStore((f) => { watchers.add(f); return () => watchers.delete(f) }, () => anyOpen)
/* the layers closed in the list outlive the list (audit 2026-12-03, 6.2): folding the Layers section unmounts the list,
   and its state with it, so a frame closed before the fold came back open; the list starts from this and writes it back */
let keptShut = new Set()
const isContainer = (l) => CONTAINERS.includes(l.type) && Array.isArray(l.children)

/* A PATH'S ROW SHOWS ITS SHAPE (plan 59 5.1, his "shape as layer thumb, not pen tool icon"): a path or a shape draws
   its own outline as the row's glyph, in the 16 glyph box with the icons' 12 keyline, a 1 px line in the row's ink.
   The outline is the layer's own `d`, scaled into the box; a layer with no outline (logo, flatten) keeps its icon. */
const outlineOf = (l) => (l.type === 'path' && l.nodes?.length >= 2
  ? [pathD(l.nodes, !!l.closed), ...(l.closed ? l.holes ?? [] : []).map((r) => pathD(r, true))].join(' ')
  : l.type === 'shape' ? shapeOutlineD(l) : '')
function OutlineGlyph({ layer, d, className = '' }) {
  const w = Math.max(1, layer.w ?? 1), h = Math.max(1, layer.h ?? 1), m = Math.max(w, h), pad = m / 6
  return (
    <svg data-layer-glyph="" width={16} height={16} viewBox={`${(w - m) / 2 - pad} ${(h - m) / 2 - pad} ${m + 2 * pad} ${m + 2 * pad}`} className={`pointer-events-none shrink-0 overflow-visible ${className}`}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

/* the eye and the lock: KOL's IconToggle at 20 in the 24 row, 12 glyphs as the real toggles */
function Toggle({ icon, label, pinned, on, onClick }) {
  return <IconToggle size="2xs" tone="accent" icon={icon} label={label} pressed={!!on} onClick={onClick} className={pinned ? 'focus-visible:opacity-100' : 'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100'} />
}

function LayerRow({ layer, depth, iconFor, selected, tinted, open, onToggle, drag, drop }) {
  const { select, toggleSelection, toggleLayer, toggleLayerLock, updateLayer } = useComposeState()
  const [renaming, setRenaming] = useState(false)
  const cancel = useRef(false)
  const hidden = layer.visible === false
  const hovered = useHoverLayer() === layer.id && !selected
  const outline = outlineOf(layer)
  const commit = (value) => {
    if (!cancel.current) updateLayer(layer.id, { name: value.trim() || null })
    cancel.current = false
    setRenaming(false)
  }
  return (
    <div
      data-layer-id={layer.id}
      data-layers-row={layer.id}
      onPointerDown={renaming ? undefined : (e) => drag.down(e, layer.id)}
      onClickCapture={drag.swallowClick}
      onContextMenu={(e) => { e.preventDefault(); openLayerMenu(layer.id, e.clientX, e.clientY) }}
      onPointerEnter={() => setHoverLayer(layer.id)}
      onPointerLeave={() => setHoverLayer(null)}
      data-hover={hovered || undefined}
      className={`group/row relative rounded-control ${tinted && !selected ? 'rounded-none! bg-(--fxr-layer-tint) shadow-[0_-8px_0_var(--fxr-layer-tint)]' : ''} ${drag.dragging === layer.id ? 'opacity-40' : ''}
        ${drop === 'above' ? 'before:absolute before:inset-x-1 before:-top-px before:z-10 before:h-0.5 before:bg-accent' : ''}
        ${drop === 'below' ? 'after:absolute after:inset-x-1 after:-bottom-px after:z-10 after:h-0.5 after:bg-accent' : ''}
        ${drop === 'into' ? 'outline-1 -outline-offset-1 outline-accent outline-solid' : ''}`}
    >
      {renaming ? (
        /* the field in the row's own place: the lead kept, the name a field; its keys stop here (no tool key, no
           canvas verb sees them) */
        <div className="flex h-6 items-center gap-2 rounded-control bg-field pr-2" style={{ paddingLeft: `calc(var(--kol-spacing-1) + ${depth} * var(--spacing-6))` }}>
          <span className="relative h-4 w-8 shrink-0">{outline ? <OutlineGlyph layer={layer} d={outline} className="absolute top-0 right-0" /> : <Icon name={iconFor(layer)} className="absolute top-0 right-0" />}</span>
          <Input
            variant="bare"
            autoFocus
            aria-label="Layer name"
            defaultValue={layer.name ?? ''}
            placeholder={rowLabelForLayer({ ...layer, name: null })}
            onFocus={(e) => e.target.select()}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter') e.currentTarget.blur()
              else if (e.key === 'Escape') { cancel.current = true; e.currentTarget.blur() }
            }}
            className="min-w-0 flex-1 text-section text-text"
            inputClassName="placeholder:text-muted"
          />
        </div>
      ) : (
        <TreeRow
          list
          tree
          icon={outline ? undefined : iconFor(layer)}
          label={rowLabelForLayer(layer)}
          depth={depth}
          expanded={open}
          onToggle={onToggle}
          active={selected}
          dimmed={hidden}
          /* audit 2026-12-03 (images 18, 20, 26, re-measured antialiased): the name at KOL's row weight (450, also the
             selected one's), the selected row Figma's selected fill (59 67 94; `--fxr-accent-selected` 57 67 96), its
             bottom square when its open children carry the tint below it */
          className={`h-6! [--kol-tree-row-title-weight:var(--kol-ui-list-row-weight)] [--kol-tree-row-field:var(--fxr-accent-selected)] ${selected && open ? 'rounded-b-none!' : ''} ${hovered ? 'bg-field' : ''}`}
          style={{ paddingLeft: `calc(${depth} * var(--kol-spacing-6))` }}
          onClick={(e) => (e.shiftKey || e.metaKey ? toggleSelection(layer.id) : select(layer.id))}
          onDoubleClick={() => setRenaming(true)}
          trailing={<span className="w-10 shrink-0" />}
        />
      )}
      {!renaming && outline && (
        /* the glyph in TreeRow's type place: the lead (36 wide, the 16 glyph at its right) after the row's indent */
        <span className={`pointer-events-none absolute top-1 ${selected ? 'text-text' : 'text-oq-48'} ${hidden ? 'opacity-40' : ''}`} style={{ left: `calc(${depth} * var(--kol-spacing-6) + 20px)` }}>
          <OutlineGlyph layer={layer} d={outline} />
        </span>
      )}
      {!renaming && (
        <span className="absolute inset-y-0 right-0.5 flex items-center">
          <Toggle icon={hidden ? 'eye-off' : 'eye-on'} label={hidden ? 'Show' : 'Hide'} on={false} pinned={hidden} onClick={() => toggleLayer(layer.id)} />
          <Toggle icon={layer.locked ? 'lock' : 'unlock'} label={layer.locked ? 'Unlock' : 'Lock'} on={!!layer.locked} pinned={!!layer.locked} onClick={() => toggleLayerLock(layer.id)} />
        </span>
      )}
    </div>
  )
}

/* FRAMES AS OBJECTS (plan-2026-11-19-kolbox-whats-left C1): the Canvas root row is gone. A frame is a row like any
   layer (its name, eye, lock, rename, menu, drag), its layers one step inside it under its chevron; a layer on the page
   sits at the top level. A frame's layers stay top-level layers in the engine (they carry its `frameId`); a drop moves a
   layer into a frame, out to the page, or among the rows (THE DRAG below, R5). */
export default function LayersList({ iconFor }) {
  const { layers, selectedIds, reparentLayer, groupLayers, placeLayer, updateLayer, beginTransaction, commitTransaction } = useComposeState()
  /* frames are not grouped (C1) */
  const picked = selectedIds.filter((id) => id !== 'canvas' && layers.find((l) => l.id === id)?.type !== 'frame')
  const [shut, setShut] = useState(() => keptShut)
  useEffect(() => { keptShut = shut }, [shut])
  const toggle = (id) => setShut((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const all = useRef([]); all.current = layers
  useEffect(() => {
    const ids = (list, out = []) => { for (const l of list) { if (l.type === 'frame') out.push(l.id); if (isContainer(l)) { out.push(l.id); ids(l.children, out) } } return out }
    const on = () => setShut(new Set(ids(all.current)))
    const key = (e) => { if (!isTyping(e) && matchCombo(e, COLLAPSE_LAYERS_COMBO)) { e.preventDefault(); on() } }
    window.addEventListener(COLLAPSE_ALL, on)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener(COLLAPSE_ALL, on); window.removeEventListener('keydown', key) }
  }, [])

  /* THE DRAG (R5, his "nothing pushes inside layer"), on pointer events with capture: a press on a row and 4 px of travel
     lift it; the drop place is read from the rows' boxes under the pointer: a line between rows, or a frame's (or a
     group's) row outlined for "into" (a frame's middle half, a group's middle third; under an open frame's row is its
     top). Release drops, Escape cancels. One undo step either way: frames go through the engine's placeLayer (the
     frame set, the z-order moved, a frame carrying its members), groups through reparentLayer as before. */
  const [dragging, setDragging] = useState(null)
  const [target, setTarget] = useState(null)
  const [position, setPosition] = useState(null)
  const parentOf = useRef(new Map())
  const listRef = useRef(null)
  const live = useRef({}); live.current = { layers, target, position, shut }
  const swallow = useRef(false)
  const subtreeHas = (rootId, id) => { const d = findLayerDeep(live.current.layers, rootId); return d != null && findLayerDeep([d], id) != null }
  /* the drop place under a client y, or null where nothing may land */
  const placeAt = (dragId, y) => {
    const rows = [...(listRef.current?.querySelectorAll('[data-layers-row]') ?? [])]
    if (!rows.length) return null
    let row = rows.find((r) => { const b = r.getBoundingClientRect(); return y >= b.top && y < b.bottom })
    if (!row) row = y < rows[0].getBoundingClientRect().top ? rows[0] : rows[rows.length - 1]
    const id = row.getAttribute('data-layers-row')
    const all = live.current.layers
    const me = findLayerDeep(all, dragId), t = findLayerDeep(all, id)
    if (!me || !t || id === dragId || subtreeHas(dragId, id) || (me.type === 'frame' && t.frameId === dragId)) return null
    const b = row.getBoundingClientRect(), f = (y - b.top) / b.height
    if (t.type === 'frame' && me.type !== 'frame') {
      if (f > 0.25 && f < 0.75) return { id, pos: 'into' }
      const open = !live.current.shut.has(id) && all.some((l) => l.frameId === id)
      if (f >= 0.75 && open) return { id, pos: 'into' }
    }
    if (CONTAINERS.includes(t.type) && f > 1 / 3 && f < 2 / 3) return { id, pos: 'into' }
    return { id, pos: f < 0.5 ? 'above' : 'below' }
  }
  const commit = (dragId, id, pos) => {
    const all = live.current.layers
    const t = findLayerDeep(all, id)
    const fromGroup = parentOf.current.get(dragId) != null, toGroup = parentOf.current.get(id) != null
    if (!(fromGroup || toGroup || (pos === 'into' && CONTAINERS.includes(t?.type)))) return placeLayer(dragId, id, pos)
    /* a group's children: the old one drop path, the index in the target container's order without the dragged layer */
    beginTransaction()
    if (pos === 'into') {
      reparentLayer(dragId, id, (t.children ?? []).filter((l) => l.id !== dragId).length)
    } else {
      const parentId = parentOf.current.get(id) ?? null
      const list = (parentId ? findLayerDeep(all, parentId)?.children ?? [] : all).filter((l) => l.id !== dragId)
      const at = list.findIndex((l) => l.id === id)
      /* the list renders reversed: visually above is one past the target */
      if (at >= 0) reparentLayer(dragId, parentId, pos === 'above' ? at + 1 : at)
      if (!parentId) updateLayer(dragId, { frameId: t.type === 'frame' ? null : t.frameId ?? null })
    }
    commitTransaction()
  }
  const clear = () => { setDragging(null); setTarget(null); setPosition(null) }
  const drag = {
    dragging,
    swallowClick: (e) => { if (swallow.current) { swallow.current = false; e.stopPropagation(); e.preventDefault() } },
    down: (e, id) => {
      if (e.button !== 0 || e.target.closest('button[aria-pressed], input')) return
      const row = e.currentTarget, pid = e.pointerId, x0 = e.clientX, y0 = e.clientY
      let lifted = false
      const move = (ev) => {
        if (ev.pointerId !== pid) return
        if (!lifted) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return
          lifted = true
          row.setPointerCapture?.(pid)
          document.documentElement.style.cursor = 'grabbing'
          setDragging(id)
        }
        const p = placeAt(id, ev.clientY)
        setTarget(p?.id ?? null); setPosition(p?.pos ?? null)
      }
      const end = (drop) => (ev) => {
        if (ev.pointerId !== undefined && ev.pointerId !== pid) return
        document.removeEventListener('pointermove', move)
        document.removeEventListener('pointerup', up)
        document.removeEventListener('pointercancel', cancel)
        document.removeEventListener('keydown', esc, true)
        document.documentElement.style.cursor = ''
        if (lifted) {
          swallow.current = true
          setTimeout(() => { swallow.current = false }, 0)
          const { target: tid, position: pos } = live.current
          if (drop && tid && pos) commit(id, tid, pos)
        }
        clear()
      }
      const up = end(true), cancel = end(false)
      const esc = (ev) => {
        if (ev.key !== 'Escape' || !lifted) return
        ev.preventDefault(); ev.stopPropagation()
        cancel(ev)
      }
      document.addEventListener('pointermove', move)
      document.addEventListener('pointerup', up)
      document.addEventListener('pointercancel', cancel)
      document.addEventListener('keydown', esc, true)
    },
  }

  parentOf.current = new Map()
  /* the page's frames: a frame's layers draw under its row (C1) */
  const frameIds = new Set(layers.filter((l) => l.type === 'frame').map((l) => l.id))
  /* a row is open when it has rows under it and they show (plan 91 6.3) */
  let opened = false
  /* `lit`: a row under the selected one at any depth, so the tint runs unbroken to its last descendant (plan 94 2.2) */
  const rows = (list, depth, parentId, frameId = null, lit = false) => [...list].reverse().flatMap((l) => {
    /* top level: a frame's layers are listed under the frame, not here */
    if (parentId == null && frameId == null && frameIds.has(l.frameId)) return []
    parentOf.current.set(l.id, parentId)
    const framed = l.type === 'frame' ? layers.filter((m) => m.frameId === l.id) : null
    const kids = isContainer(l) ? l.children : framed
    if (kids?.length && !shut.has(l.id)) opened = true
    return [
      <LayerRow
        key={l.id}
        layer={l}
        depth={depth}
        iconFor={iconFor}
        selected={selectedIds.includes(l.id)}
        tinted={lit}
        open={kids ? !shut.has(l.id) : undefined}
        onToggle={kids ? () => toggle(l.id) : undefined}
        drag={drag}
        drop={target === l.id ? position : null}
      />,
      ...(kids && !shut.has(l.id) ? (framed ? rows(kids, depth + 1, null, l.id, lit || selectedIds.includes(l.id)) : rows(kids, depth + 1, l.id, null, lit || selectedIds.includes(l.id))) : []),
    ]
  })

  const list = rows(layers, 0, null)
  useEffect(() => { setAnyOpen(opened) })
  useEffect(() => () => setAnyOpen(false), [])
  return (
    /* plan 91 6.4 (Figma measured): rows 24 high, 8 apart and 8 in from both edges of the rail, the name at 450, the
       first row's middle 40 under the title's; the row's own 8 lead is the list's inset (TreeRow's style above) */
    /* audit 2026-12-03 (6.4, images 20, 26): a parent's chevron shows at rest, as Figma's; every row under the selected
       one, its children's children too (plan 94 2.2), carries Figma's lighter tint (52 57 76: the selected fill at 60% on the rail), unbroken through the 8 between
       rows (each tinted row's shadow fills the gap above it) */
    <div ref={listRef} className="flex flex-col gap-2 px-2 pt-1 [--fxr-layer-tint:color-mix(in_srgb,var(--fxr-accent-selected)_60%,transparent)]" data-layers-list>
      {list}
      {picked.length >= 2 && (
        <div className="relative mt-3 pt-3 before:absolute before:-inset-x-4 before:top-0 before:h-px before:bg-border">
          <Button variant="kolbox" iconLeft="layers" onClick={() => groupLayers(picked)}>Group {picked.length}</Button>
        </div>
      )}
    </div>
  )
}
