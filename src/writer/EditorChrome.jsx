/* Write's one set of chrome (plan W16; plan 65 on fxr's parts): the find bar, the status bar, the library Rail (W17),
   the command list, and the menus as the main menu takes them. New's format window is retired (plan 65 1.2), the menu
   bar too (plan 65 2.2: the menus are the wave mark's). Every format (Markdown, Text, Code) renders these same parts;
   only the writing surface and its toolbar change. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { navigate } from './route'
import { Button, ButtonGroup, Input, Menu, Tooltip } from '@kolkrabbi/kol-component'
import { CommandOverlay } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import NavRow from '../editor/ui/NavRow.jsx'
import TreeRow from '../editor/ui/TreeRow.jsx'
import Rail from '../editor/nav/Rail.jsx'
import { Icon } from './parts'
import { SHELVES, DOCS } from './fxrClient'
import { readLibraryRaw, subscribeLibrary } from '../editor/library/LibraryProvider.jsx'
import { usePlaces } from '../editor/files/places.js'

/* ── menus: [label, fn, keys, checked] or '-', as Write's menus are written. `menuItems` turns them into Menu's
   `items` (the right-click menu); `mainMenus` turns [label, items] into the main menu's `{ label, groups }` (MenuMain,
   the wave mark's menu, as the Editor and Labs hand theirs in). A row with no fn is disabled; a row with a fourth field
   carries a check. ── */
/* `{ heading }` starts a titled group (the Menu's own group title), as Insert's Placeholder text (plan 66 9.1) */
export const menuItems = (items) => items.map((it) => (it === '-' ? { divider: true } : it.heading ? { heading: it.heading } : { label: it[0], onClick: it[1], kbd: it[2] ?? '', checked: it.length < 4 ? undefined : !!it[3], disabled: !it[1] }))
const rowOf = (it) => ({ label: it[0], run: it[1] ?? undefined, shortcut: it[2] || undefined, check: it.length < 4 ? undefined : !!it[3], disabled: !it[1] })
export const mainMenus = (menus) => menus.map(([label, items]) => ({
  label,
  groups: items.reduce((gs, it) => {
    if (it === '-' || it.heading) gs.push({ title: it.heading, rows: [] }); else gs[gs.length - 1].rows.push(rowOf(it))
    return gs
  }, [{ rows: [] }]).filter((g) => g.rows.length),
}))

/* the toolbar's tools on one line. A tool that does not fit wraps under the row, out of sight (a zero-wide strut makes
   the first line the row's full 48, so the second starts below it), and a More button then opens the same commands as a
   menu: nothing is cut in half and nothing is lost when a rail is dragged wide */
export function ToolRow({ children, more = [], end }) {
  const line = useRef(null), at = useRef(null)
  const [over, setOver] = useState(false), [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const el = line.current
    /* 48: the row's height, where the wrapped line starts. A wrapped tool is also taken out of the Tab order */
    const read = () => setOver([...el.children].map((c) => (c.inert = c.offsetTop >= 48)).some(Boolean))
    read()
    const ro = new ResizeObserver(read); ro.observe(el)
    return () => ro.disconnect()
  })
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 bg-panel px-6" role="toolbar" aria-label="Toolbar">
      <div ref={line} className="relative flex h-12 min-w-0 flex-1 flex-wrap content-start items-center gap-x-2 gap-y-12 overflow-hidden">
        <span className="-mr-2 h-12 w-0" />
        {children}
      </div>
      {over && more.length > 0 && <>
        <span ref={at} className="flex shrink-0">
          <Tooltip variant="kolbox" asChild label="More tools"><Button variant="kolbox" iconOnly="more" aria-label="More tools" pressed={open} onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((o) => !o)} /></Tooltip>
        </span>
        {open && <Menu variant="kolbox" open anchor={at} aria-label="More tools" items={menuItems(more)} onClose={() => setOpen(false)} />}
      </>}
      {end}
    </div>
  )
}

/* ── find & replace: the same bar in every format, on the panel, 24 in at each side as the page is ── */
export function FindBar({ find, setFind, repl, setRepl, count, onPrev, onNext, onReplace, onReplaceAll, matchCase, setMatchCase, onClose }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2.5 bg-panel px-6" onKeyDown={(e) => { if (e.key === 'Escape') onClose(); if (e.key === 'Enter') { e.preventDefault(); e.shiftKey ? onPrev() : onNext() } }}>
      <Icon name="search" />
      <Input variant="kolbox" autoFocus aria-label="Find" placeholder="Find" value={find} onChange={(e) => setFind(e.target.value)} className="w-55" />
      <span className="w-16 text-help tabular-nums text-muted">{count}</span>
      <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Matches" options={[{ icon: 'arrow-left', ariaLabel: 'Previous match', onPress: onPrev }, { icon: 'arrow-right', ariaLabel: 'Next match', onPress: onNext }]} />
      <Button variant="kolbox" pressed={matchCase} aria-pressed={matchCase} onClick={() => setMatchCase(!matchCase)}>Aa</Button>
      <span className="mx-2 h-5 w-px bg-border" />
      <Input variant="kolbox" aria-label="Replace with" placeholder="Replace with" value={repl} onChange={(e) => setRepl(e.target.value)} className="w-55" />
      <Button variant="kolbox" onClick={onReplace}>Replace</Button>
      <Button variant="kolbox" onClick={onReplaceAll}>Replace all</Button>
      <Button variant="kolbox" iconOnly="x" aria-label="Close find" onClick={onClose} className="ml-auto" />
    </div>
  )
}

/* ── the status bar: counts on the left; format, language and the view on the right; on the panel, 40 high (the Editor
   draws no footer to take a height from), 24 in at each side as the page is ── */
export const StatusBar = ({ left, children }) => (
  <div className="flex h-10 shrink-0 items-center justify-between gap-6 whitespace-pre bg-panel px-6 text-help">
    <p className="text-muted">{left}</p>
    <div className="flex items-center gap-6">{children}</div>
  </div>
)

/* ── the library rail (W17; plan 65 1.1 on fxr's parts): the Editor's left rail, `Rail` with the file's `header`, the
   Filter field, then the shelves (NavRow sm, 28, their press opens and closes them) with their documents under them
   (TreeRow sm, 28, the open document the tree's chosen row). `reading` links each to its reader page ── */
export function LibraryTree({ current, onContext, header, onNew, reading = false }) {
  const pathOf = (d) => (reading ? d.href : `/edit/${d.collection}/${d.id}`)
  const [q, setQ] = useState('')
  /* the filter opens from the first section's head, as the Editor's find does from Pages, and closes empty */
  const [finding, setFinding] = useState(false)
  const closeFind = () => { setFinding(false); setQ('') }
  /* fxr's library and folders, subscribed as Home's lists are: a document made, renamed or moved lists at once */
  const lib = useSyncExternalStore(subscribeLibrary, readLibraryRaw)
  const places = usePlaces()
  const docs = useMemo(() => {
    const n = q.trim().toLowerCase()
    return DOCS.filter((d) => !d.hidden && (!n || d.title.toLowerCase().includes(n)))
  }, [q, lib, places])
  /* the section actions are bare 16 glyphs, as LeftRail's are */
  const action = (icon, label, onClick, pressed) => <Button variant="kolbox" iconOnly={icon} aria-label={label} pressed={pressed} onClick={onClick} className="size-4! text-text!" />
  const shelves = SHELVES.map((s) => [s, docs.filter((d) => d.shelf === s.id)]).filter(([, list], i) => list.length || (i === 0 && !SHELVES.some((x) => docs.some((d) => d.shelf === x.id))))
  return (
    <Rail side="left" aria-label="Library" header={header}>
      {finding && (
        <div className="px-4 pt-1 pb-2">
          {/* the DS's md field is its search field: it is built to carry its glyph, which is what insets the text */}
          <Input variant="kolbox" size="md" iconLeft="search" autoFocus aria-label="Filter the library" placeholder="Filter" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); closeFind() } }} className="w-full" />
        </div>
      )}
      {/* a shelf is a section, as Pages and Layers are on the Editor; a document's row has one state, hover (the open
          one is named in the header) */}
      {shelves.map(([s, list], i) => (
        <LabeledControlSection key={s.id} label={s.label} end={i === 0 && <>{action('search', 'Filter', () => (finding ? closeFind() : setFinding(true)), finding)}{onNew && action('plus', 'New document', onNew)}</>}>
          {list.length > 0 && (
            <nav className="-mx-1.5 flex flex-col">
              {list.map((d) => {
                const path = pathOf(d)
                return <TreeRow key={d.key} size="sm" label={d.title} aria-current={path === current ? 'page' : undefined} title={d.title} onClick={() => navigate(path)} onContextMenu={(e) => onContext?.(e, path, d.title)} />
              })}
            </nav>
          )}
        </LabeledControlSection>
      ))}
    </Rail>
  )
}

/* ── the command list (19.5, ⇧⌘P or F1): every menu item by name, filtered as you type, like VS Code's palette;
   CommandOverlay kolbox, this host keeps the query, the lit row and the list ── */
export function CommandPalette({ menus, onClose }) {
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  /* a row under a titled group is named with its title: Insert: Placeholder text, A page */
  const all = useMemo(() => menus.flatMap(([group, items]) => { let title = null; return items.flatMap((it) => {
    if (it === '-' || it.heading) { title = it.heading ?? null; return [] }
    return it[1] ? [{ label: `${group}: ${title ? `${title}, ` : ''}${it[0]}`, run: it[1], hint: it[2] }] : []
  }) }), [menus])
  const list = useMemo(() => { const n = q.trim().toLowerCase(); return n ? all.filter((c) => n.split(/\s+/).every((w) => c.label.toLowerCase().includes(w))) : all }, [all, q])
  return (
    <CommandOverlay variant="kolbox" mode="commands" open aria-label="Commands" placeholder="Type a command" onClose={onClose}
      query={q} onQueryChange={(v) => { setQ(v); setAt(0) }} results={list} active={at} onActive={setAt}
      onSelect={(c) => { onClose(); c?.run() }} empty={!list.length ? 'No command matches.' : null} />
  )
}
