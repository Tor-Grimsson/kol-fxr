import { useMemo, useRef, useState } from 'react'
import { AccountMenu, Avatar, Button, IconFrame, Input, Menu, MenuHead, MenuTrigger, OptionRow, PopoverLayer, Tag, Tooltip } from '@kolkrabbi/kol-component'
import { kindTile } from '../files/kindIcon.js'
import Rail from '../nav/Rail.jsx'
import RailHeader from '../nav/RailHeader.jsx'
import Icon from './Icon.jsx'
import { IconIdentity } from '@kolkrabbi/kol-identity'
import NavRow from './NavRow.jsx'

/* The rail outside a document (Figma plan 7.1, home library; built 2026-11-18 on sheet 14.2): the header (Home; the bell
   is off, plan-2026-11-20 W3.1), the search field, the fixed items, the foldable Starred group (Figma's: folders live under All folders, no Folders group, 2026-11-23), and at its foot the
   account chip with its menu (plan-2026-11-19-kolbox-whats-left C8, W30.4). The Rail shell (its fill and the right edge
   line) with content in its slots; it draws nothing of its own.
   search: the field's value and onChange;
   items [{ id, icon, label, selected, onClick, disabled, hint, onDrop }], a disabled row showing its `hint` in a tooltip;
   a row (or folder) with `onDrop` takes the files dragged from the browser (W3.2), lit while they are over it;
   starred [{ id, icon, iconColor, label, selected, onClick }], the Starred group (empty: the group with no rows).
   account: { name, initial }; accountMenu: the chip's Menu groups (signed out: the line that says
   so and Sign in; with a session: Profile, Plan, Sign out).
   recent: the search panel's rows (Figma's file-browser search, 2026-11-24): { files: [{ id, name, icon, folder,
   modified, onOpen }], filters: [{ id, label, value, hint, groups }] }, a filter's `groups` the Menu its chip opens. */
const Hint = ({ label, children }) => <div className="flex *:flex-1"><Tooltip variant="kolbox" label={label}>{children}</Tooltip></div>
/* the files' drag type (pages/Home.jsx): a row with `onDrop` takes it, lit while it is over the row */
export const FILES_TYPE = 'application/x-kolbox-files'
function DropRow({ i }) {
  const [over, setOver] = useState(false)
  /* fxr's own navigation row (ui/NavRow.jsx): the place on screen is lit in Figma's fill (plan 93 2.1) */
  const tree = <NavRow icon={i.icon} iconColor={i.iconColor} label={i.label} selected={!!i.selected} lit={over} disabled={i.disabled} onClick={i.onClick} />
  /* a row's own button (plan 93 2.5, Figma's Drafts row read in Chrome: New file, a 24 button 4 from the pill's right
     end, 2 down): beside the row, never inside it, shown while the row is the place on screen or under the pointer */
  const act = i.action && <Button variant="kolbox" size="sm" iconOnly={i.action.icon} iconSize={12} aria-label={i.action.label} onClick={i.action.run} data-row-action={i.id}
    className={`absolute top-0.5 right-1 ${i.selected ? '' : 'invisible group-hover:visible group-focus-within:visible'}`} />
  if (!i.onDrop) return act ? <div className="group relative">{tree}{act}</div> : tree
  const takes = (e) => e.dataTransfer.types.includes(FILES_TYPE)
  return (
    <div className={act ? 'group relative' : undefined} data-drop-target={i.id} data-drop-over={over || undefined}
      onDragOver={(e) => { if (!takes(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(true) }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false) }}
      onDrop={(e) => { if (!takes(e)) return; e.preventDefault(); setOver(false); i.onDrop(JSON.parse(e.dataTransfer.getData(FILES_TYPE))) }}>
      {tree}{act}
    </div>
  )
}
const row = (i) => <DropRow key={i.id} i={i} />

function Group({ label, open, onToggle, end, children }) {
  return (
    <>
      <div className="flex h-8 items-center justify-between">
        {/* Figma's group head (read in Chrome's dev tools, 2026-11-28): the chevron a 16 box at the rail's very edge in the
            ink at 40%, the label right after it (16 in) at 11 / 16, weight 550, antialiased */}
        <button type="button" aria-expanded={open} onClick={onToggle} className="-ml-2 flex h-8 items-center rounded-control text-left text-[11px] leading-4 font-[550] text-text antialiased outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent">
          <span className="flex size-4 items-center justify-center text-text/40"><Icon name="chevron-down" size={12} className={open ? '' : '-rotate-90'} /></span>{label}
        </button>
        {end}
      </div>
      {open && children}
    </>
  )
}

/* the recent searches, newest first, five kept in this browser (none when storage is blocked) */
const SEARCHES = 'kol.editor.home.searches'
const readSearches = () => { try { return JSON.parse(localStorage.getItem(SEARCHES)) ?? [] } catch { return [] } }
const keepSearch = (q) => {
  const next = [q, ...readSearches().filter((x) => x !== q)].slice(0, 5)
  try { localStorage.setItem(SEARCHES, JSON.stringify(next)) } catch { /* storage blocked: not kept */ }
}
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const STEPS = [[60, 'second'], [60, 'minute'], [24, 'hour'], [7, 'day'], [4.35, 'week'], [12, 'month'], [Infinity, 'year']]
const ago = (t) => {
  let v = (t - Date.now()) / 1000
  for (const [n, unit] of STEPS) { if (Math.abs(v) < n) return rtf.format(Math.round(v), unit); v /= n }
}

/* Figma's file-browser search: a press on the rail's field opens this panel over the rail's top, its own field (the
   rail's md field) on top, the three filter rows (a chip opens its Menu), then Recent: the searches kept here and
   the newest files, filtered as typed. Escape or a press outside closes it (PopoverLayer). */
function SearchPanel({ anchor, open, onClose, search, onSearch, files = [], filters = [] }) {
  const [menu, setMenu] = useState(null)
  const chips = useRef({})
  const input = useRef(null)
  const searches = open ? readSearches() : []
  const run = (q) => { if (q.trim()) keepSearch(q.trim()) }
  return (
    <PopoverLayer anchor={anchor} open={open} onClose={onClose} placement="over" kind="search">
      {/* 380 wide, as Figma's panel measures (no KOL width covers it); the rows' type is Figma's UI 11 / 16, the
          file's second line too (measured 2026-11-24), set here */}
      {/* plan 94 1.1, Figma's panel read from its page in Chrome (2026-12-04): corners 13; the rows, their chips and
          marks are KOL's OptionRow and Tag */}
      <section role="dialog" aria-label="Search" data-home-search className="kol-kolbox-surface flex w-[380px] max-w-[calc(100vw-var(--kol-spacing-2))] flex-col rounded-(--kol-radius-13) bg-panel p-2">
        <Input variant="kolbox" ref={input} size="md" preset="rail" iconLeft="search" placeholder="Search" aria-label="Search" autoFocus value={search} className={SEARCH_FIELD}
          onChange={(e) => onSearch?.(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { run(search); onClose() } }} />
        <div className="flex flex-col pt-2">
          {filters.map((f) => (
            <OptionRow key={f.id} as="button" size="lg" data-search-filter={f.id} onClick={() => setMenu(f.id)} hint={f.hint}
              label={<Tag ref={(el) => { chips.current[f.id] = el }} variant="tertiary" hash={false}>{f.label}{f.value && <span className="text-muted">{f.value}</span>}</Tag>} />
          ))}
        </div>
        {(searches.length > 0 || files.length > 0) && <div className="px-3 pt-3 pb-2 text-help text-muted">Recent</div>}
        <div className="flex flex-col">
          {/* KOL's OptionRow (plan 90 4.4): a recent search with the clock, a file with its kind's mark and its folder and
              age as the second line */}
          {searches.map((q) => (
            <OptionRow key={`q:${q}`} as="button" size="lg" leading={<Icon name="clock" size={16} />} label={q} onClick={() => { onSearch?.(q); keepSearch(q) }} />
          ))}
          {files.map((f) => (
            <OptionRow key={f.id} as="button" size="lg" data-search-file onClick={() => { run(search); onClose(); f.onOpen?.() }} label={f.name}
              leading={<IconFrame {...kindTile(f.kind)} />}
              description={<span className="inline-flex gap-1.5"><span>{f.folder}</span><span>Edited {ago(f.modified)}</span></span>} />
          ))}
        </div>
      </section>
      {filters.map((f) => (
        <Menu key={f.id} variant="kolbox" aria-label={f.hint} anchor={chips.current[f.id]} open={menu === f.id} onClose={() => { setMenu(null); input.current?.focus() }} onSelect={(r) => r.run?.()} groups={f.groups} />
      ))}
    </PopoverLayer>
  )
}

/* THE SEARCH FIELD IS FIGMA'S (plan 95 2.3, read from its page in Chrome 2026-12-04): corners 8 and a 24 search glyph,
   through the Input's own variables; the rail's field and the panel's are the one field */
const SEARCH_FIELD = '[--kol-input-r:var(--kol-radius-8)] [--kol-input-icon:24px]'

/* HOME'S HEAD (plan 88 1.2, Figma's workspace name): the title "Home" is a menu holding what is not a file, the screens
   without files, Docs, the landing and Settings (`homeMenu`, its Menu groups); the account stays at the foot (1.4).
   Plan 90 4.2 (Figma's header, measured): KOL's MenuTrigger at lg (32) with fxr's mark in a 24 ringed Avatar and the
   chevron; its Menu 232 wide right under it, headed by the mark at 40 and the name (MenuHead). */
function HomeHead({ groups }) {
  if (!groups?.length) return <RailHeader variant="kolbox" title="Home" />
  return (
    <div className="flex h-12 items-center gap-2 px-2" data-rail-header data-home-head>
      {/* plan 91 2.4, Figma's menu measured: 224 wide (the rail less 8 a side), 4 under the trigger; the head's ringed
          circle 24 down, the name 12 under it, the rows 16 under the name (Figma's plan tag is not drawn). The panel's
          corners, rows, icon column and lines are KOL's kolbox Menu */}
      {/* plan 93 1.1 (Figma's head, his picture 02 measured): the title button fills the row up to the bell button (plan 95 2.1, his word: a bell, not inbox), 8
          from the rail's edge and 8 before the button; the mark, the name and the chevron stay at its left, a long name
          cut inside it (KOL's MenuTrigger) */}
      <Menu aria-label="Home" rootClassName="flex min-w-0 flex-1" minWidth={224} offset={4} onSelect={(r) => r.run?.()} groups={groups}
        head={<MenuHead className="mt-2 mb-2" avatar={<Avatar size="md" ring className="mb-1" initial={<IconIdentity name="fxr" size={24} className="kol-icon-hairline shrink-0" />} />} label="Home" />}
        trigger={({ open, props }) => (
          /* plan 91 2.2: the corner 4 (image 4, re-measured in the audit; kolbox.css sets the other buttons 5); 2.5: the
             label is the file title's type (`text-document`), fxr's own */
          <MenuTrigger open={open} size="lg" chevron leading={<Avatar size="24" ring initial={<IconIdentity name="fxr" size={16} className="kol-icon-hairline shrink-0" />} />} {...props} data-home-menu
            className="w-full min-w-0 justify-start! [--kol-btn-r:var(--kol-radius-4)]"><span className="text-document">Home</span></MenuTrigger>
        )} />
      {/* plan 91 2.2: an icon button where Figma has the bell (his word: any icon but a bell); it does nothing yet */}
      <Button variant="kolbox" size="lg" iconOnly="bell" iconSize={16} aria-label="Inbox" data-home-inbox className="shrink-0" />
    </div>
  )
}

export default function HomeRail({ account, accountMenu = [], homeMenu, search = '', onSearch, items = [], starred = [], recent }) {
  const [open, setOpen] = useState(true)
  const [panel, setPanel] = useState(false)
  const field = useRef(null)
  /* the panel lies over the rail's top: its corner 8 up and left of the field's, so its own field sits on this one */
  const over = useMemo(() => ({
    getBoundingClientRect: () => { const r = field.current.getBoundingClientRect(); return new DOMRect(r.left - 8, r.top - 8, r.width, r.height) },
    contains: (n) => !!field.current?.contains(n),
  }), [])
  const [menu, setMenu] = useState(false)
  const chip = useRef(null)
  /* signed out the circle holds the person glyph, never empty */
  const initial = account?.initial?.toUpperCase() ?? <Icon name="user" size={14} />
  return (
    <Rail variant="kolbox"
      side="left"
      aria-label="Home"
      header={<HomeHead groups={homeMenu} />}
      footer={(
        <div className="relative flex h-12 items-center gap-2 px-3 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-border" data-rail-account>
          {/* KOL's AccountMenu chip with the name in the one trigger (plan 90 4.4) */}
          <Tooltip variant="kolbox" asChild label="Account">
          <span ref={chip} className="flex min-w-0 flex-1">
            <AccountMenu compact showName initial={initial} src={account?.picture} name={account?.name} aria-expanded={menu} onClick={() => setMenu((o) => !o)} data-account />
          </span>
          </Tooltip>
          <Menu variant="kolbox" aria-label="Account" anchor={chip} open={menu} onClose={() => setMenu(false)} onSelect={(r) => r.run?.()} groups={accountMenu} />
        </div>
      )}
    >
      <div className="flex flex-col gap-1 px-2 pb-3">
        <div ref={field} onFocus={() => recent && setPanel(true)}>
          <Input variant="kolbox" size="md" iconLeft="search" placeholder="Search" aria-label="Search" type="search" value={search} onChange={(e) => onSearch?.(e.target.value)} preset="rail" className={`mb-1.5 ${SEARCH_FIELD}`}/>
        </div>
        {recent && <SearchPanel anchor={over} open={panel} onClose={() => setPanel(false)} search={search} onSearch={onSearch} files={recent.files} filters={recent.filters} />}
        {items.map((i) => (i.disabled ? <Hint key={i.id} label={i.hint}>{row(i)}</Hint> : row(i)))}
        <Group label="Starred" open={open} onToggle={() => setOpen((o) => !o)}>{starred.map(row)}</Group>
      </div>
    </Rail>
  )
}
