import { useEffect, useRef, useState } from 'react'
import { isTyping, matchCombo, SETTINGS_COMBO } from '../shell/engine.js'
import WindowSettings from '../shell/windows/WindowSettings.jsx'
import WindowShortcuts from '../shell/windows/WindowShortcuts.jsx'
import WindowMediaPicker from '../shell/windows/WindowMediaPicker.jsx'
import { askConfirm } from '../ui/ask.js'
import WindowSignIn, { clearLink } from './WindowSignIn.jsx'
import { openFiles } from '../library/filesDialogStore.js'
import { sessionUser, signOut } from '../files/account.js'
import { useMediaQuery } from '@kolkrabbi/kol-component'
import ScreenSettings from '../mobile/screens/ScreenSettings.jsx'

/* The shell's own doors, mounted once for the app (round 4, W12), as the real hub's AppHub holds them for every page:
   Settings, the S sheet, Media and Sign in. Anyone opens them with a window event, so a menu row, a search row and a key
   all reach the same window:
     kolbox:settings  Settings (detail: { tab }, 'settings' unless named);
     kolbox:shortcuts the S sheet;
     kolbox:media     the media picker over the screen's media client (the real Media row's MediaLibrary picker: Use
                      closes it, the hub passes no onSelect);
     kolbox:sign-in   the account (files/account.js, plan-2026-11-19 C8): signed out, the Sign in window (app/WindowSignIn,
                      fxr's own since plan 56 2.2: sign in, create account from an invite, request an invite); with a
                      session, "Sign out? Your files stay on this device." (Sign out).
   THE CHROMES ANSWER FIRST, the real hub's rule: Settings and the sheet are first asked of the screen with the engine's
   own cancelable events (kol:open-settings, kol:show-shortcuts); a screen that mounts its windows (the editor, Labs,
   Morph: editor/Windows.jsx) answers and calls preventDefault, and only an unanswered ask opens this host's window. The
   keys: ⌘, from every screen (14.2), S only on a screen with no chrome
   (Home, Library, Dev), as the hub's S key is off on the chrome routes: there the chrome's own S opens its sheet.
   screen: the route shown ('/home', '/editor' …), its keymap's word picked here. onLeave: called when the window opened
   by the #/settings address closes (App puts the screen's address back). */
/* the keymap's word for a screen; the Randomiser's S sheet lists its own keys (plan 77 1.8), though its S is this host's */
const VIEW = { '/editor': 'editor', '/labs': 'labs', '/morph': 'labs', '/randomiser': 'randomiser' }
const CHROMES = new Set(['/editor', '/labs', '/morph'])
export const viewOf = (screen) => VIEW[screen] ?? 'home'

const send = (name, detail) => () => window.dispatchEvent(new CustomEvent(name, { detail }))
export const openSettings = (tab) => send('kolbox:settings', { tab })()
export const openShortcuts = send('kolbox:shortcuts')
export const openMedia = send('kolbox:media')
/* `side`: 'up' opens the window on its sign-up side (the phone's Log in screen, plan 63 6.2); anything else, Sign in */
export const signIn = (side) => window.dispatchEvent(new CustomEvent('kolbox:sign-in', { detail: { side: side === 'up' ? 'up' : undefined } }))

/* signed in is the host's session (files/account.js, the editor's `account` prop) */
export const isSignedIn = () => !!sessionUser()

export default function SettingsHost({ screen, onLeave }) {
  const [open, setOpen] = useState(null)
  const [, setTick] = useState(0)
  const scr = useRef(screen); scr.current = screen
  const onLeaveRef = useRef(onLeave); onLeaveRef.current = onLeave
  const view = viewOf(screen)
  /* under 768 Settings is the phone's full screen (plan 63 6.1) */
  const phone = useMediaQuery('(max-width: 767px)')

  useEffect(() => {
    /* ask the screen first; true when nothing there answered */
    const unanswered = (event, detail) => window.dispatchEvent(new CustomEvent(event, { cancelable: true, detail }))
    /* the tab asked for (Account settings…, plan 101 2.2) rides along, so a chrome's own window opens on it too */
    const settings = (e) => { if (unanswered('kol:open-settings', { tab: e?.detail?.tab })) setOpen((o) => (o?.id === 'settings' ? null : { id: 'settings', tab: e?.detail?.tab ?? 'settings' })) }
    const sheet = () => { if (unanswered('kol:show-shortcuts')) setOpen((o) => (o?.id === 'shortcuts' ? null : { id: 'shortcuts' })) }
    const media = () => setOpen({ id: 'media' })
    const account = async (e) => {
      /* signed out: the sign-in window (plan 56 2.2: fxr's own, in place of its old /signin page) */
      /* a lapse (libraryApi.js lapseLibrary) always asks for sign-in, before the account has caught up with it */
      if (e?.detail?.lapse || !sessionUser()) { setOpen({ id: 'sign-in', side: e?.detail?.side }); return }
      /* sign out through the connection (App.jsx): it waits for the server and says so when it could not */
      if (await askConfirm({ title: 'Sign out? Your files stay on this device.', action: 'Sign out' })) await signOut()
      setTick((n) => n + 1)
      /* a screen that shows the account (Home's rail row) re-reads isSignedIn() on this */
      window.dispatchEvent(new CustomEvent('kolbox:account'))
    }
    /* the keys, after the screen's own listeners have had them (a handled key is defaultPrevented by then) */
    const onKey = (e) => {
      /* ⌘, (Ctrl+, off macOS; 14.2) on every screen, in a field too (it types nothing there), never the browser's own */
      if (matchCombo(e, SETTINGS_COMBO)) { e.preventDefault(); if (!e.repeat) settings(); return }
      /* ⌘O on every screen: Home, the file browser (plan 56 2.3; the old Files window it opened is retired) */
      if (matchCombo(e, 'Mod+O')) { e.preventDefault(); if (!e.repeat) openFiles(); return }
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (!(e.key === 's' && !e.shiftKey && !CHROMES.has(scr.current))) return
      setTimeout(() => { if (!e.defaultPrevented) sheet() })
    }
    const on = { 'kolbox:settings': settings, 'kolbox:shortcuts': sheet, 'kolbox:media': media, 'kolbox:sign-in': account }
    Object.entries(on).forEach(([k, f]) => window.addEventListener(k, f))
    window.addEventListener('keydown', onKey)
    return () => {
      Object.entries(on).forEach(([k, f]) => window.removeEventListener(k, f))
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  /* #/settings, its own address, over the screen beneath it (App keeps that screen mounted, Home on a direct load). It
     asks the screen first, as ⌘, does: a chrome (the editor, Labs, Morph) opens its own Settings inside its providers,
     the only place the editor's rows can read the canvas; else this host's window. Closing either puts the screen's
     address back (the chrome's Windows sends kolbox:settings-closed). */
  const atAddress = () => window.location.hash === '#/settings'
  useEffect(() => {
    const ask = () => window.dispatchEvent(new CustomEvent('kol:open-settings', { cancelable: true }))
    const on = () => { if (atAddress() && ask()) setOpen({ id: 'settings', tab: 'settings' }) }
    const closed = () => { if (atAddress()) onLeaveRef.current?.() }
    on()
    /* an invite link (`?invite=`) or an old /signin, /join link (App turns them into `?signin`) opens the sign-in window */
    const q = new URLSearchParams(window.location.search)
    if (q.has('invite') || q.has('signin')) { if (sessionUser()) clearLink(); else setOpen({ id: 'sign-in' }) }
    window.addEventListener('hashchange', on)
    window.addEventListener('kolbox:settings-closed', closed)
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('kolbox:settings-closed', closed) }
  }, [])
  const close = () => { setOpen(null); if (atAddress()) onLeave?.() }

  if (open?.id === 'settings' && phone) return <ScreenSettings onClose={close} tab={open.tab} />
  if (open?.id === 'settings') return <WindowSettings onClose={close} view={view} tab={open.tab} hubRows />
  if (open?.id === 'shortcuts') return <WindowShortcuts onClose={close} view={view} />
  if (open?.id === 'sign-in') return <WindowSignIn onClose={close} start={open.side} />
  if (open?.id === 'media') return <WindowMediaPicker open onClose={close} onSelect={close} />
  return null
}
