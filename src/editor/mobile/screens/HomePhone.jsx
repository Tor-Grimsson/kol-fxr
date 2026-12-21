import { useEffect, useState } from 'react'
import { HomePhone as KolHomePhone, ScreenSearch, ScreenActivity, ScreenMirror, ScreenLogIn } from '@kolkrabbi/kol-shell'
import { signIn } from '../../app/SettingsHost.jsx'
import ScreenLanding from './ScreenLanding.jsx'

/* HOME ON A PHONE (plan 63 W3 to W5): under 768 Home draws this in place of its rail and browser. The tab is the address
   under Home: #/home Recents, #/home/search, #/home/activity, #/home/mirror (PhoneNav's tab bar writes it). Every
   file, verb and Create row is Home's own, handed in (pages/Home.jsx), so the phone and the desk act on one library.
   The screens are kol-shell's (fxr-48): HomePhone, ScreenSearch, ScreenActivity, ScreenMirror, ScreenLogIn. This file
   keeps the tab router, the Got it flag, the login gate, Designs and fxr's words. fxr's screens are in
   `_local/retired/102-fxr-48-to-kol/`. */
/* #/home/designs: the Designs list, the app carousel's File (8.1), drawn by the Search tab */
/* #/home/start: the landing, the app carousel alone (8.1), what a phone opens on */
export const tabOf = (hash) => ({ '#/home/start': 'start', '#/home/search': 'search', '#/home/designs': 'designs', '#/home/activity': 'activity', '#/home/mirror': 'mirror' }[hash.split('?')[0]] ?? 'recents')

/* the Got it card, once a phone (3.2): one stored flag */
const GOT_IT = 'kolbox.phone.got-it'
const seen = () => { try { return localStorage.getItem(GOT_IT) === '1' } catch { return true } }

/* #/home/designs: the design files, Home's Designs place (not motion, monitor, write, type or tune) */
const NOT_DESIGN = new Set(['labs', 'morph', 'randomiser', 'monitor', 'write', 'type', 'tune', 'fx', 'lyr'])
const designsOf = (files) => files.filter((f) => !NOT_DESIGN.has(f.type) && f.type !== 'rules').sort((a, b) => b.modified - a.modified)
/* the Got it card's words (3.2) */
const CARD = { title: 'Review, share, and export on the go', line: "What's new: mobile-optimized frame previews, frame exports, and more.", action: 'Got it' }
/* Log in's words and picture are fxr's own (6.2): the mark, the app's description (index.html), the sign-in window's words */
const LOG_IN = ['A design compositor — frames, layers', 'and vector tools, with generative,', 'kinetic-type and effects layers', 'on one engine.']

export default function HomePhone({ files, folders, starredIds, user, verbs, createRows, onOpen, onAvatar, loginOpen, onLoginClose }) {
  const [tab, setTab] = useState(() => tabOf(window.location.hash))
  useEffect(() => {
    const on = () => setTab(tabOf(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [card, setCard] = useState(() => !seen())
  const gotIt = () => { try { localStorage.setItem(GOT_IT, '1') } catch { /* this visit only */ } setCard(false) }
  /* KOL's file shape: the glyph and the line under the name */
  const rows = files.map((f) => ({ ...f, glyph: f.mark?.icon, sub: f.folderName }))
  const open = (x) => onOpen(files.find((f) => f.id === x.id) ?? x)

  if (loginOpen) return <ScreenLogIn onClose={onLoginClose} picture="/touch-icons/icon-512.png" lines={LOG_IN} onSignIn={() => signIn()} onSignUp={() => signIn('up')} />
  if (tab === 'start') return <ScreenLanding />
  if (tab === 'search' || tab === 'designs') return <ScreenSearch key={tab} files={rows} folders={folders} starredIds={starredIds} onOpen={open}
    start={tab === 'designs' ? { id: 'designs', name: 'Designs' } : null} listFor={(place) => (place.id === 'designs' ? designsOf(rows) : undefined)} />
  if (tab === 'activity') return <ScreenActivity notifications={[]} />
  if (tab === 'mirror') return <ScreenMirror />
  return <KolHomePhone files={rows} user={user} onOpen={open} onAvatar={onAvatar} createRows={createRows} verbs={verbs} card={card ? CARD : undefined} onGotIt={gotIt} />
}
