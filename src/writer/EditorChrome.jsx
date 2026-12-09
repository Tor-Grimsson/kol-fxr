/* Write's one set of chrome (plan W16; plan 65 on fxr's parts): the library Rail (W17) and the menus as the main menu
   takes them. The tool row, `menuItems` and the command list are kol-folio's, the find bar and the status bar
   kol-component's (plan-2026-12-09-writer-phone-tools); fxr's copies are in `_local/retired/102-fxr-48-to-kol/`. New's format window is retired (plan 65 1.2), the menu
   bar too (plan 65 2.2: the menus are the wave mark's). Every format (Markdown, Text, Code) renders these same parts;
   only the writing surface and its toolbar change. */
import { useMemo, useState, useSyncExternalStore } from 'react'
import { navigate } from './route'
import { Button, Input, LabeledControlSection, NavRow, Rail, TreeRow } from '@kolkrabbi/kol-component'
import { SHELVES, DOCS } from './fxrClient'
import { readLibraryRaw, subscribeLibrary } from '../editor/library/LibraryProvider.jsx'
import { usePlaces } from '../editor/files/places.js'

export { ToolRow, menuItems, CommandPalette } from '@kolkrabbi/kol-folio'
export { FindBar, StatusBar } from '@kolkrabbi/kol-component'

/* ── menus: [label, fn, keys, checked] or '-', as Write's menus are written (kol-folio's `menuItems` turns them into
   Menu's `items`); `mainMenus` turns [label, items] into the main menu's `{ label, groups }` (MenuMain,
   the wave mark's menu, as the Editor and Labs hand theirs in). A row with no fn is disabled; a row with a fourth field
   carries a check. ── */
/* `{ heading }` starts a titled group (the Menu's own group title), as Insert's Placeholder text (plan 66 9.1) */
/* a row that opens a list, `{ label, items }` (Format's Size and Style, kol-folio 0.3.0), is the main menu's submenu */
const rowOf = (it) => (it.items
  ? { label: it.label, submenu: [{ rows: it.items.filter((r) => r !== '-').map(rowOf) }] }
  : { label: it[0], run: it[1] ?? undefined, shortcut: it[2] || undefined, check: it.length < 4 ? undefined : !!it[3], disabled: !it[1] })
export const mainMenus = (menus) => menus.map(([label, items]) => ({
  label,
  groups: items.reduce((gs, it) => {
    if (it === '-' || it.heading) gs.push({ title: it.heading, rows: [] }); else gs[gs.length - 1].rows.push(rowOf(it))
    return gs
  }, [{ rows: [] }]).filter((g) => g.rows.length),
}))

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
  const action = (icon, label, onClick, pressed) => <Button variant="kolbox" iconOnly={icon} aria-label={label} pressed={pressed} onClick={onClick} className="size-4!" />
  const shelves = SHELVES.map((s) => [s, docs.filter((d) => d.shelf === s.id)]).filter(([, list], i) => list.length || (i === 0 && !SHELVES.some((x) => docs.some((d) => d.shelf === x.id))))
  return (
    <Rail mode="docked" side="left" aria-label="Library" header={header}>
      {finding && (
        <div className="px-4 pt-1 pb-2">
          {/* the DS's md field is its search field: it is built to carry its glyph, which is what insets the text */}
          <Input variant="kolbox" size="md" text iconLeft="search" autoFocus aria-label="Filter the library" placeholder="Filter" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); closeFind() } }} className="w-full" />
        </div>
      )}
      {/* a shelf is a section, as Pages and Layers are on the Editor; a document's row has one state, hover (the open
          one is named in the header) */}
      {shelves.map(([s, list], i) => (
        <LabeledControlSection variant="editor" key={s.id} label={s.label} end={i === 0 && <>{action('search', 'Filter', () => (finding ? closeFind() : setFinding(true)), finding)}{onNew && action('plus', 'New document', onNew)}</>}>
          {list.length > 0 && (
            <nav className="-mx-1.5 flex flex-col">
              {list.map((d) => {
                const path = pathOf(d)
                return <TreeRow list key={d.key} size="sm" label={d.title} aria-current={path === current ? 'page' : undefined} onClick={() => navigate(path)} onContextMenu={(e) => onContext?.(e, path, d.title)} />
              })}
            </nav>
          )}
        </LabeledControlSection>
      ))}
    </Rail>
  )
}
