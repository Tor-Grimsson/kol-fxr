import { useEffect, useState } from 'react'
import { Avatar } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import MobileScreen from '../MobileScreen.jsx'
import MobileLargeTitle from '../MobileLargeTitle.jsx'
import MobileFileRow from '../MobileFileRow.jsx'
import MobileEmptyState from '../MobileEmptyState.jsx'
import IconButtonMobile from '../IconButtonMobile.jsx'
import MenuMobile from '../MenuMobile.jsx'
import MenuItemMobile from '../MenuItemMobile.jsx'
import MenuSeparatorMobile from '../MenuSeparatorMobile.jsx'
import MobileAnnouncementCard from '../MobileAnnouncementCard.jsx'
import ScreenSearch from './ScreenSearch.jsx'
import ScreenActivity from './ScreenActivity.jsx'
import ScreenMirror from './ScreenMirror.jsx'
import ScreenLogIn from './ScreenLogIn.jsx'
import ScreenLanding from './ScreenLanding.jsx'

/* HOME ON A PHONE (plan 63 W3 to W5): under 768 Home draws this in place of its rail and browser. The tab is the address
   under Home: #/home Recents, #/home/search, #/home/activity, #/home/mirror (PhoneNav's MobileTabBar writes it). Every
   file, verb and Create row is Home's own, handed in (pages/Home.jsx), so the phone and the desk act on one library. */
/* #/home/designs: the Designs list, the app carousel's File (8.1), drawn by the Search tab */
/* #/home/start: the landing, the app carousel alone (8.1), what a phone opens on */
export const tabOf = (hash) => ({ '#/home/start': 'start', '#/home/search': 'search', '#/home/designs': 'designs', '#/home/activity': 'activity', '#/home/mirror': 'mirror' }[hash.split('?')[0]] ?? 'recents')

/* the Got it card, once a phone (3.2): one stored flag */
const GOT_IT = 'kolbox.phone.got-it'
const seen = () => { try { return localStorage.getItem(GOT_IT) === '1' } catch { return true } }

export default function HomePhone({ files, folders, starredIds, user, verbs, createRows, onOpen, onAvatar, loginOpen, onLoginClose }) {
  const [tab, setTab] = useState(() => tabOf(window.location.hash))
  useEffect(() => {
    const on = () => setTab(tabOf(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [card, setCard] = useState(() => !seen())
  const gotIt = () => { try { localStorage.setItem(GOT_IT, '1') } catch { /* this visit only */ } setCard(false) }
  const [menu, setMenu] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)
  const close = () => setMenu(null)
  const run = (fn) => () => { close(); fn() }
  const initial = (user?.name || user?.email)?.[0]?.toUpperCase()
  const recents = [...files].sort((a, b) => b.modified - a.modified)

  if (loginOpen) return <ScreenLogIn onClose={onLoginClose} />
  if (tab === 'start') return <ScreenLanding />
  if (tab === 'search' || tab === 'designs') return <ScreenSearch key={tab} files={files} folders={folders} starredIds={starredIds} onOpen={onOpen} start={tab === 'designs' ? { id: 'designs', name: 'Designs' } : null} />
  if (tab === 'activity') return <ScreenActivity />
  if (tab === 'mirror') return <ScreenMirror />

  return (
    <MobileScreen ground={card} data-screen="recents">
      <div className="absolute inset-0 overflow-y-auto overscroll-contain pb-[104px]" data-mobile-scroll>
        <div className="relative h-[122px] shrink-0">
          <button type="button" aria-label={user ? 'Settings' : 'Log in'} onClick={onAvatar} className="absolute -top-[6px] right-[22px] flex size-11 items-center justify-center outline-none" data-avatar>
            {/* signed out there is no initial and the empty avatar is the panel's own colour: the person glyph shows the way in */}
            {user ? <Avatar size="xs" initial={initial} src={user?.picture ?? undefined} /> : <span className="text-text"><IconLoader name="user" size={20} /></span>}
          </button>
          <MobileLargeTitle muted={card} className="absolute top-[58px] left-[22px]">Recents</MobileLargeTitle>
        </div>
        {!card && (recents.length
          ? (
            <div className="flex flex-col gap-[17px] px-4" data-recents-list>
              {recents.map((f) => (
                <MobileFileRow key={f.id} data-file-id={f.id} src={f.cover} glyph={f.mark.icon} name={f.name} sub={f.folderName} starred={f.starred}
                  onClick={() => onOpen(f)} onLongPress={(r) => setMenu({ file: f, top: Math.min(r.bottom, window.innerHeight - 330) })} />
              ))}
            </div>
          )
          /* 340 down the body, as drawn; centred on the screen */
          : <MobileEmptyState compact icon="folder" title="No files found" lines={['Could not find any files associated', 'with this project.']} className="mx-auto mt-[218px] w-fit" />)}
      </div>
      {card && (
        <MobileAnnouncementCard className="absolute top-[166px] left-[42px]" title="Review, share, and export on the go"
          line="What's new: mobile-optimized frame previews, frame exports, and more." action="Got it" onAction={gotIt} />
      )}
      <IconButtonMobile icon="plus" size={20} variant="raised" label="Create" className="fixed right-5 bottom-[103px] z-30" onClick={() => setCreateOpen(true)} />
      <MenuMobile open={createOpen} onClose={() => setCreateOpen(false)} label="Create" className="right-5 bottom-[155px]">
        {createRows.map((group, i) => [
          i > 0 && <MenuSeparatorMobile key={`s${i}`} />,
          ...group.map((r) => <MenuItemMobile key={r.label} icon={r.icon} onClick={() => { setCreateOpen(false); r.run() }}>{r.label}</MenuItemMobile>),
        ])}
      </MenuMobile>
      {/* a row's long press: the verbs of Home's right click, on its calls */}
      <MenuMobile open={menu?.file && !menu.moving} onClose={close} label="File" className="right-4" style={{ top: menu?.top }}>
        {menu?.file && (
          <>
            <MenuItemMobile icon="edit" onClick={run(() => verbs.rename(menu.file))}>Rename</MenuItemMobile>
            <MenuItemMobile icon="copy" onClick={run(() => verbs.duplicate(menu.file))}>Duplicate</MenuItemMobile>
            <MenuItemMobile icon="folder" onClick={() => setMenu((m) => ({ ...m, moving: true }))}>Move to</MenuItemMobile>
            <MenuItemMobile icon="star" onClick={run(() => verbs.star(menu.file))}>{menu.file.starred ? 'Unstar' : 'Star'}</MenuItemMobile>
            <MenuItemMobile icon="trash" onClick={run(() => verbs.remove(menu.file))}>Delete</MenuItemMobile>
          </>
        )}
      </MenuMobile>
      <MenuMobile open={!!menu?.moving} onClose={close} label="Move to" className="right-4" style={{ top: Math.min(menu?.top ?? 0, 200) }}>
        {menu?.moving && (
          <>
            {verbs.folders().map((d) => <MenuItemMobile key={d.id} icon="folder" check={verbs.placeOf(menu.file) === d.id} onClick={run(() => verbs.move(menu.file, d.id))}>{d.name}</MenuItemMobile>)}
            <MenuSeparatorMobile />
            <MenuItemMobile onClick={run(() => verbs.moveNew(menu.file))}>New folder…</MenuItemMobile>
          </>
        )}
      </MenuMobile>
    </MobileScreen>
  )
}
