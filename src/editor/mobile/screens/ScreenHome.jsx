import { useEffect, useRef, useState } from 'react'
import { Button, Input, Menu } from '@kolkrabbi/kol-component'
import { HomePhone, MobileFiles, MobileHome, ScreenSearch, ScreenActivity, ScreenMirror } from '@kolkrabbi/kol-shell'
import { downloadBlob } from '../../home/engine.js'
import { removeShipped, renameShipped, subscribeShipped } from '../../library/engine.js'
import { CHROMES, libraryList, loadTunerSeeds, loadTypeSamples } from '../../library/files.js'
import { PATCHES } from '../../files/openFile.js'
import { portableFile } from '../../files/portable.js'
import { isStarred, toggleStar } from '../../files/places.js'
import { CHROME_ITEMS } from '../../nav/spaces.js'
import { goPlace } from '../../phone/phone.js'
import { askConfirm, askPrompt } from '../../ui/ask.js'

/* HOME AND FILES ON MOBILE: on KOL's mobile rule (useMobile) Home draws this in place of its rail and browser. Every
   screen is kol-shell's, every file, verb and filter Home's own, handed in (pages/Home.jsx), so mobile and the desk act on
   one library. The tab is the address under Home:
     #/home                         Start over Recents            #/home/recents   Recents alone
     #/home/designs[?folder=<id>]   Files on My files, or a folder of it
     #/home/library[/<chrome>]      Files on Library, where #/library lands (app/GatePhone.jsx)
     #/home/search, activity, mirror; #/home?place=patches, where Monitor's old addresses land */
const TABS = { recents: 'recents', search: 'search', designs: 'files', library: 'files', activity: 'activity', mirror: 'mirror' }
const read = () => {
  const hash = window.location.hash
  const [path, query] = hash.replace(/^#/, '').split('?')
  const [, , seg, chrome] = path.split('/')
  return { tab: hash === `#${PATCHES}` ? 'patches' : TABS[seg] ?? 'home', files: seg === 'library' ? 'library' : 'mine', chrome: CHROMES[chrome] ? chrome : 'labs', folder: new URLSearchParams(query).get('folder') }
}
const go = (to) => { window.location.hash = to }
const has = (q, ...words) => !q || words.some((w) => w?.toLowerCase().includes(q))

function MoreMenu({ groups }) {
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button ref={at} variant="ghost" iconOnly="more" aria-label="More" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} />
      <Menu aria-label="More" anchor={at} open={open} placement="bottom-end" size="lg" onClose={() => setOpen(false)} onSelect={(row) => row.run?.()} groups={groups} />
    </>
  )
}

/* a file's dots in Files, the rows Recents has */
const fileMenu = (verbs) => (f) => [[
  { label: 'Rename', icon: 'edit', run: () => verbs.rename(f) },
  { label: 'Duplicate', icon: 'copy', run: () => verbs.duplicate(f) },
  { label: 'Move to', icon: 'folder', submenu: [[
    ...verbs.folders().map((d) => ({ label: d.name, icon: 'folder', checked: verbs.placeOf(f) === d.id, run: () => verbs.move(f, d.id) })),
    { label: 'New folder…', run: () => verbs.moveNew(f) },
  ]] },
  { label: f.starred ? 'Unstar' : 'Star', icon: 'star', run: () => verbs.star(f) },
  { label: 'Delete', icon: 'trash', run: () => verbs.remove(f) },
]]

/* THE LIBRARY'S TAB: what the app ships with, on library/files.js as the desk's Library page reads it. An example opens
   where it does there; a desk-only place draws its own card (app/GatePhone.jsx) */
function useLibraryTab({ on, chrome, q, onCopy }) {
  const [, bump] = useState(0)
  const [group, setGroup] = useState('all')
  useEffect(() => {
    if (!on) return undefined
    const again = () => bump((n) => n + 1)
    loadTypeSamples().then(again)
    loadTunerSeeds().then(again)
    return subscribeShipped(again)
  }, [on])
  useEffect(() => setGroup('all'), [chrome])
  if (!on) return { files: [] }
  const all = libraryList(chrome)
  const groups = [...new Set(all.map((f) => f.group).filter(Boolean))]
  const rename = async (f) => {
    const next = (await askPrompt({ title: 'Rename:', value: f.name }))?.trim()
    if (next && next !== f.name) renameShipped(f.id, next)
  }
  const remove = async (f) => { if (await askConfirm({ title: `Delete “${f.name || 'Untitled'}”?`, action: 'Delete' })) removeShipped(f.id) }
  const download = async (f) => { const out = await portableFile({ ...f.spec(), name: f.name }, f.name); downloadBlob(out.blob, out.name) }
  return {
    files: all.filter((f) => (group === 'all' || f.group === group) && has(q, f.name, f.group, f.sub))
      .map((f) => ({ ...f, cover: f.coverSvg ? undefined : f.cover, thumb: f.cover, glyph: CHROMES[f.chrome].icon, sub: f.sub ?? f.group, starred: isStarred(f.id) })),
    onOpen: (f) => f.open(),
    menu: (f) => [[
      { label: 'Rename', icon: 'edit', run: () => rename(f) },
      { label: 'Duplicate', icon: 'copy', run: () => onCopy(f) },
      { label: 'Download', icon: 'download', run: () => download(f) },
      { label: f.starred ? 'Unstar' : 'Star', icon: 'star', run: () => toggleStar(f.id) },
      { label: 'Delete', icon: 'trash', run: () => remove(f) },
    ]],
    controls: { filters: [
      { id: 'chrome', label: 'Chrome', value: chrome, onChange: (v) => window.location.replace(`#/home/library/${v}`), options: Object.entries(CHROMES).map(([value, c]) => ({ value, label: c.label })) },
      { id: 'group', label: 'Group', value: group, onChange: setGroup, options: [{ value: 'all', label: 'All' }, ...groups.map((g) => ({ value: g, label: g }))] },
    ] },
  }
}

function Files({ at, files, folders, controls, verbs, folderMenu, more, onOpen, onCopy }) {
  const [query, setQuery] = useState('')
  const [where, setWhere] = useState('all')
  const q = query.trim().toLowerCase()
  const folder = at.files === 'mine' ? folders.find((d) => d.id === at.folder) : null
  const library = useLibraryTab({ on: at.files === 'library', chrome: at.chrome, q, onCopy })
  const inPlace = (f) => (folder ? f.place === folder.id : where === 'all' || (where === 'starred' ? f.starred : f.place === where))
  const narrowed = controls.filters.some((c) => c.value !== 'all')
  const mine = {
    files: [...(folder || narrowed ? [] : folders), ...files].filter((f) => inPlace(f) && has(q, f.name)),
    onOpen: (f) => (f.folder ? go(`#/home/designs?folder=${encodeURIComponent(f.id)}`) : onOpen(f)),
    menu: (f) => (f.folder ? folderMenu : fileMenu(verbs))(f),
    controls: { ...controls, filters: [
      ...(folder ? [] : [{ id: 'in', label: 'In', value: where, onChange: setWhere, options: [{ value: 'all', label: 'All folders' }, { value: 'drafts', label: 'Drafts' }, { value: 'starred', label: 'Starred' }] }]),
      ...controls.filters,
    ] },
  }
  return (
    <MobileFiles
      title={folder ? folder.name : 'Files'}
      onBack={folder ? () => go('#/home/designs') : undefined}
      tabs={[{ value: 'mine', label: 'My files', ...mine }, { value: 'library', label: 'Library', ...library }]}
      value={at.files}
      onChange={(v) => { setQuery(''); go(v === 'library' ? '#/home/library' : '#/home/designs') }}
      end={at.files === 'mine' && <MoreMenu groups={more} />}
      under={<Input type="search" value={query} onChange={(e) => setQuery(e.target?.value ?? e)} onClear={() => setQuery('')} aria-label={at.files === 'library' ? 'Search' : 'Find files or folders'} placeholder={at.files === 'library' ? 'Search' : 'Find files or folders'} />}
      data-screen="files"
    />
  )
}

export default function ScreenHome({ files, folders, starredIds, user, verbs, controls, folderMenu, more, onNew, onCopy, onOpen, onAvatar }) {
  const [at, setAt] = useState(read)
  useEffect(() => {
    const on = () => setAt(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  /* KOL's file shape: the glyph and the line under the name */
  const rows = files.map((f) => ({ ...f, glyph: f.mark?.icon, sub: f.folderName }))
  const open = (x) => onOpen(files.find((f) => f.id === x.id) ?? x)

  if (at.tab === 'files') return <Files at={at} files={rows.filter((f) => f.shown)} folders={folders} controls={controls} verbs={verbs} folderMenu={folderMenu} more={more} onOpen={open} onCopy={onCopy} />
  if (at.tab === 'search') return <ScreenSearch files={rows} folders={folders} starredIds={starredIds} onOpen={open} />
  if (at.tab === 'activity') return <ScreenActivity notifications={[]} />
  if (at.tab === 'mirror') return <ScreenMirror />
  if (at.tab === 'patches') {
    const patches = rows.filter((f) => f.type === 'monitor').sort((a, b) => (b.modified ?? 0) - (a.modified ?? 0))
    return <MobileHome title="Patches" user={user} onAvatar={onAvatar} data-screen="home" sections={[{
      title: 'Files', count: patches.length || undefined, files: patches, onOpen: open,
      presses: patches.length ? [{ label: 'Download for Monitor', icon: 'download', accent: true, onClick: () => verbs.toMonitor(patches) }] : [],
    }]} />
  }
  const start = [{ title: 'Start', presses: [
    { label: 'New file', icon: 'plus', onClick: onNew },
    { label: 'Chrome', icon: 'panels-top-left', menu: CHROME_ITEMS.map(({ label, icon, path }) => ({ label, icon, run: () => goPlace(path) })) },
  ] }]
  return <HomePhone key={at.tab} sections={at.tab === 'home' ? start : undefined} files={rows} user={user} onOpen={open} onAvatar={onAvatar} verbs={verbs} />
}
