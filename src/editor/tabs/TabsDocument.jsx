import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Menu, SearchInput, Tooltip, useMediaQuery } from '@kolkrabbi/kol-component'
import Icon from '../ui/Icon.jsx'
import TileButton from '../ui/TileButton.jsx'
import { loadLibrary, readLibraryRaw, subscribeLibrary } from '../library/LibraryProvider.jsx'
import { listShipped } from '../library/shipped.js'
import { matchCombo } from '../state/keymap.js'
import { MARK_ICON } from '../pages/Home.jsx'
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
const focus = 'outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-accent'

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
const iconOf = (f, t) => MARK_ICON[f?.mode ?? t.path.split('/')[1]] ?? 'desktop'

function FileTab({ tab, file, lit }) {
  return (
    <div role="presentation" data-tab={tab.id} data-lit={lit || undefined}
      className={`group relative flex h-10 min-w-0 max-w-60 flex-[0_1_240px] items-center ${lit ? 'bg-panel' : 'hover:bg-hover'}`}>
      <button type="button" role="tab" aria-selected={lit} onClick={() => activateTab(tab.id)}
        onAuxClick={(e) => { if (e.button === 1) closeTabId(tab.id) }}
        className={`flex h-full min-w-0 flex-1 items-center gap-2 pr-1 pl-3 text-left ${lit ? 'text-text' : 'text-muted'} ${focus}`}>
        <Icon name={iconOf(file, tab)} size={16} />
        <span className="min-w-0 flex-1 truncate">{nameOf(file)}</span>
      </button>
      <button type="button" aria-label="Close tab" onClick={() => closeTabId(tab.id)} data-tab-close
        className={`mr-2 flex size-5 shrink-0 items-center justify-center rounded-[4px] text-text hover:bg-hover ${lit ? '' : 'invisible group-hover:visible group-focus-within:visible'} ${focus}`}>
        <Icon name="x" size={12} />
      </button>
    </div>
  )
}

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

export default function TabsDocument() {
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
  return (
    <div role="tablist" aria-label="Open files" data-tabs-strip {...drag}
      className={`flex h-10 shrink-0 items-stretch bg-ground [font-family:var(--kol-font-family-sans)] text-label font-medium text-text ${TAURI ? 'pl-20' : ''}`}>
      <Tooltip variant="kolbox" asChild label="Home">
        <button type="button" role="tab" aria-label="Home" aria-selected={active === HOME} onClick={() => activateTab(HOME)} data-tab="home"
          className={`flex h-10 w-10 shrink-0 items-center justify-center text-text ${active === HOME ? 'bg-panel' : 'hover:bg-hover'} ${focus}`}>
          <Icon name="home-01" size={16} />
        </button>
      </Tooltip>
      <div className="flex min-w-0 items-stretch" {...drag}>
        {tabs.map((t) => <FileTab key={t.id} tab={t} file={files.get(t.id)} lit={t.id === active} />)}
      </div>
      <div className="flex shrink-0 items-center px-1" {...drag}>
        <TileButton icon="plus" label="Create" glyph={16} onClick={askCreate} />
      </div>
      <div className="min-w-0 flex-1" {...drag} />
      <div className="flex shrink-0 items-center px-1" {...drag}>
        <TileButton ref={more} icon="chevron-down" label="Search tabs" glyph={16} active={open} aria-haspopup="menu" aria-expanded={open}
          onClick={() => setOpen((o) => !o)} data-tabs-more />
      </div>
      <MenuTabs anchor={more} open={open} onClose={() => setOpen(false)} tabs={tabs} closed={closed} active={active} files={files} />
    </div>
  )
}
