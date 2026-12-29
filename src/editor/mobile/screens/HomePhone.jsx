import { useEffect, useState } from 'react'
import { Avatar, EmptyState, MobileFileRow } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { HomePhone as KolHomePhone, HomeSections, PhonePage, ScreenSearch, ScreenActivity, ScreenMirror } from '@kolkrabbi/kol-shell'
import { PATCHES } from '../../files/openFile.js'
import { openRolls } from '../../phone/phone.js'

/* HOME ON MOBILE (plan 63 W3 to W5): on KOL's mobile rule (useMobile) Home draws this in place of its rail and browser. The
   tab is the address under Home: #/home is Start over Recents, #/home/recents every file, #/home/search, #/home/designs
   (Files), #/home/activity, #/home/mirror. Every file, verb and Create row is Home's own, handed in (pages/Home.jsx), so
   mobile and the desk act on one library. The screens are kol-shell's (fxr-48): HomePhone, ScreenSearch, ScreenActivity,
   ScreenMirror. The Got it card, the strip of eight and the Log in screen are in `_local/retired/144-mobile-screens/`. */
/* #/home/designs: Files, the design files, drawn by the Search tab */
/* #/home?place=patches: the saved patches, where Monitor's old addresses land */
export const tabOf = (hash) => (hash === `#${PATCHES}` ? 'patches' : ({ '#/home/recents': 'recents', '#/home/search': 'search', '#/home/designs': 'designs', '#/home/activity': 'activity', '#/home/mirror': 'mirror' }[hash.split('?')[0]] ?? 'home'))

/* #/home/designs: the design files, Home's Designs place (not motion, patches, write, type or tune) */
const NOT_DESIGN = new Set(['labs', 'morph', 'randomiser', 'monitor', 'write', 'type', 'tune', 'fx', 'lyr'])
const designsOf = (files) => files.filter((f) => !NOT_DESIGN.has(f.type) && f.type !== 'rules').sort((a, b) => b.modified - a.modified)
const go = (to) => () => { window.location.hash = to }
const newest = (files) => [...files].sort((a, b) => (b.modified ?? 0) - (a.modified ?? 0))
const NONE = <EmptyState size="phone-sm" icon="folder" title="No files found" className="mx-auto mt-8 w-fit" />

function Patches({ files, user, onOpen, onAvatar, onDownload }) {
  const patches = newest(files.filter((f) => f.type === 'monitor'))
  const sections = [{ title: 'Files', count: patches.length || undefined,
    presses: patches.length ? [{ label: 'Download for Monitor', icon: 'download', accent: true, onClick: () => onDownload(patches) }] : [],
    content: patches.length ? <div className="mt-3 flex flex-col px-(--kol-phone-margin)">{patches.map((f) => <MobileFileRow key={f.id} name={f.name} sub={f.sub} src={f.cover} glyph={f.glyph} onClick={() => onOpen(f)} />)}</div> : NONE }]
  return <Sections title="Patches" user={user} onAvatar={onAvatar} sections={sections} />
}

function Sections({ title, user, onAvatar, sections }) {
  const initial = (user?.name || user?.email)?.[0]?.toUpperCase()
  return (
    <div className="fixed inset-0 bg-surface-secondary" data-mobile-screen data-screen="home">
      <PhonePage bleed title={title} end={(
        <button type="button" aria-label={user ? 'Settings' : 'Log in'} onClick={onAvatar} className="flex size-11 items-center justify-end text-surface-on-primary outline-none">
          {user ? <Avatar size="xs" initial={initial} src={user.picture ?? undefined} /> : <IconLoader name="user" size={20} />}
        </button>
      )}>
        <HomeSections phone sections={sections} />
      </PhonePage>
    </div>
  )
}

export default function HomePhone({ files, folders, starredIds, user, verbs, createRows, onNew, onOpen, onAvatar }) {
  const [tab, setTab] = useState(() => tabOf(window.location.hash))
  useEffect(() => {
    const on = () => setTab(tabOf(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  /* KOL's file shape: the glyph and the line under the name */
  const rows = files.map((f) => ({ ...f, glyph: f.mark?.icon, sub: f.folderName }))
  const open = (x) => onOpen(files.find((f) => f.id === x.id) ?? x)

  if (tab === 'search' || tab === 'designs') return <ScreenSearch key={tab} files={rows} folders={folders} starredIds={starredIds} onOpen={open}
    start={tab === 'designs' ? { id: 'designs', name: 'Files' } : null} listFor={(place) => (place.id === 'designs' ? designsOf(rows) : undefined)} />
  if (tab === 'activity') return <ScreenActivity notifications={[]} />
  if (tab === 'mirror') return <ScreenMirror />
  if (tab === 'patches') return <Patches files={rows} user={user} onOpen={open} onAvatar={onAvatar} onDownload={verbs.toMonitor} />
  const start = [{ title: 'Start', presses: [
    { label: 'Randomiser', icon: 'refresh', onClick: () => openRolls() },
    { label: 'Labs', icon: 'globe', onClick: go('#/labs') },
    { label: 'New file', icon: 'plus', onClick: onNew },
  ] }]
  return <KolHomePhone key={tab} sections={tab === 'home' ? start : undefined} files={rows} user={user} onOpen={open} onAvatar={onAvatar} createRows={createRows} verbs={verbs} />
}
