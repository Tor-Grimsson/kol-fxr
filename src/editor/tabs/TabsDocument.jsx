import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Button, Menu, SearchInput, TabsDocument, useMediaQuery } from '@kolkrabbi/kol-component'
import { loadLibrary, readLibraryRaw, subscribeLibrary } from '../library/LibraryProvider.jsx'
import { listShipped } from '../library/shipped.js'
import { matchCombo } from '../state/keymap.js'
import { kindIcon } from '../files/kindIcon.js'
import { activateTab, askCreate, closeTabId, HOME, reopenClosed, stepTabs, useTabs } from './tabs.js'

/* TabsDocument: the open files along the top of the window (plan 77 10.2), Figma's strip as his shot of its desktop app
   draws it (2026-11-29). 40 high on the ground: the Home tab (the house alone), a tab per open file (its kind's glyph, its
   name cut with an ellipsis, the tabs shrinking to fit), the lit tab lifted on the panel colour with its ×, the others'
   × on hover; a + that opens Home's Create; the empty run between (it drags the window in the Mac app), and at the far
   right the tabs button opening MenuTabs (10.3). On a desk only: under 768 the phone keeps its own tab bar.
   In the Mac app the strip is the title bar (src-tauri/tauri.conf.json, an overlay title bar): it starts right of the
   traffic lights and its empty run moves the window.
   The keys, as Figma's: ⌘W closes the lit tab, ⇧⌘T opens the last closed one again, ⌃Tab and ⌃⇧Tab move along, ⇧⌘Y
   opens the search. A browser keeps ⌘W, ⇧⌘T and ⌃Tab for its own tabs; in the Mac app they are fxr's. */
const TAURI = typeof window !== 'undefined' && !!window.__TAURI_INTERNALS__
/* the drag region is the element pressed itself, never its children (Tauri's rule), so each empty part carries it */
const drag = TAURI ? { 'data-tauri-drag-region': '' } : {}

/* the open files' names and kinds, read from the library as it changes (Home reads it the same way, with no provider) */
function useFiles() {
  const raw = useSyncExternalStore(subscribeLibrary, readLibraryRaw)
  return useMemo(() => {
    const m = new Map()
    for (const p of listShipped()) m.set(p.id, p)
    for (const p of loadLibrary().preset ?? []) m.set(p.id, p)
    return m
  }, [raw])
}
const nameOf = (f) => f?.name || 'Untitled'
/* the kind's glyph, Home's; a file not stored yet (a new document) takes its screen's */
const iconOf = (f, t) => kindIcon(f?.mode ?? t.path.split('/')[1])

/* MenuTabs: the tabs button's panel (plan 77 10.3), his shot's: the search field (⇧⌘Y), Tabs in this window, Recently
   closed with ⇧⌘T on its first row. Typing filters both; Enter opens the first that is left; Escape closes it. */
function MenuTabs({ anchor, open, onClose, tabs, closed, active, files }) {
  const [q, setQ] = useState('')
  const box = useRef(null)
  /* the field holds the focus while the panel is open: Menu gives it to its panel on open and on each of its renders,
     and it goes straight on to the field (the arrows still reach the panel's keys, they bubble from the field) */
  useEffect(() => {
    if (!open) { setQ(''); return undefined }
    const on = (e) => { if (e.target.matches?.('[data-menu-panel]') && e.target.contains(box.current)) box.current?.querySelector('input')?.focus({ preventScroll: true }) }
    document.addEventListener('focusin', on)
    box.current?.querySelector('input')?.focus({ preventScroll: true })
    return () => document.removeEventListener('focusin', on)
  }, [open])
  const hit = (t) => !q.trim() || nameOf(files.get(t.id)).toLowerCase().includes(q.trim().toLowerCase())
  const here = tabs.filter(hit).map((t) => ({ label: nameOf(files.get(t.id)), icon: iconOf(files.get(t.id), t), check: t.id === active, run: () => activateTab(t.id) }))
  const gone = closed.filter(hit).map((t, i) => ({ label: nameOf(files.get(t.id)), icon: iconOf(files.get(t.id), t), shortcut: i === 0 && t.id === closed[0].id ? '⇧⌘T' : undefined, run: () => reopenClosed(t.id) }))
  const groups = [here.length && { title: 'Tabs in this window', rows: here }, gone.length && { title: 'Recently closed', rows: gone }].filter(Boolean)
  /* Enter: the row the arrows lit, else the first left */
  const onKey = (e) => {
    if (e.key !== 'Enter') return
    const lit = e.currentTarget.closest('[data-menu-panel]')?.querySelector('[data-menu-row][data-active]')
    if (lit) { e.preventDefault(); lit.click(); return }
    const first = here[0] ?? gone[0]
    if (!first) return
    e.preventDefault()
    onClose()
    first.run()
  }
  return (
    <Menu variant="kolbox" aria-label="Tabs" anchor={anchor} open={open} onClose={onClose} align="end" minWidth={280}
      groups={groups} onSelect={(r) => r.run?.()}>
      <div ref={box} className="pb-1" data-tabs-search onKeyDown={onKey}>
        <SearchInput variant="outline" size="sm" value={q} onChange={(e) => setQ(e.target?.value ?? e)} onClear={() => setQ('')} placeholder="Search tabs" shortcutHint="⇧⌘Y" />
      </div>
    </Menu>
  )
}

export default function TabsDocumentFxr() {
  const narrow = useMediaQuery('(max-width: 767px)')
  const { tabs, active, closed } = useTabs()
  const files = useFiles()
  const more = useRef(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (narrow) return undefined
    const on = (e) => {
      if (e.ctrlKey && !e.metaKey && !e.altKey && e.key === 'Tab') { e.preventDefault(); stepTabs(e.shiftKey ? -1 : 1); return }
      if (matchCombo(e, 'Mod+W')) { e.preventDefault(); closeTabId(); return }
      if (matchCombo(e, 'Mod+Shift+T')) { e.preventDefault(); reopenClosed(); return }
      if (matchCombo(e, 'Mod+Shift+Y')) { e.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [narrow])

  if (narrow) return null
  /* KOL's strip (kol-component 0.403.0): the Home tab pinned, a tab per open file, the + as Create, the tabs button in its
     trailing slot */
  const strip = [{ value: HOME, label: 'Home', icon: 'home-01', pinned: true },
    ...tabs.map((t) => ({ value: t.id, label: nameOf(files.get(t.id)), icon: iconOf(files.get(t.id), t) }))]
  return (
    <div className="contents" data-tabs-strip>
      <TabsDocument ariaLabel="Open files" tabs={strip} value={active} onChange={activateTab} onClose={closeTabId} closeLabel="Close tab" shrink
        onNew={askCreate} newLabel="Create" dragRegion={drag} inset={TAURI ? 80 : undefined}
        trailing={<Button ref={more} size="lg" iconOnly="chevron-down" iconSize={16} aria-label="Search tabs" pressed={open} aria-haspopup="menu" aria-expanded={open}
          onClick={() => setOpen((o) => !o)} data-tabs-more />} />
      <MenuTabs anchor={more} open={open} onClose={() => setOpen(false)} tabs={tabs} closed={closed} active={active} files={files} />
    </div>
  )
}
