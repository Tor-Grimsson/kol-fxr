import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Menu, ModalProvider, RailSwitcher, ToastHost, useMediaQuery } from '@kolkrabbi/kol-component'
import { SPACES, spaceWord } from './nav/spaces.js'
import { VariantContext } from './variant.js'
import Editor from './pages/Editor.jsx'
import Labs from './pages/Labs.jsx'
import Morph from './pages/Morph.jsx'
import Randomiser from './pages/Randomiser.jsx'
import { ModalAskHost } from './ui/ask.js'
import SettingsHost from './app/SettingsHost.jsx'
import GateNarrow from './app/GateNarrow.jsx'
import GatePhone from './app/GatePhone.jsx'
import PhoneNav from './app/PhoneNav.jsx'
import { openRolls, rollsInLabs } from './phone/phone.js'
import MenuMain, { appRows, openSearch } from './ui/MenuMain.jsx'
import { openSettings } from './app/SettingsHost.jsx'
import { useChrome, useChromeKeys, useMainMenuOf, useSwitcherKey } from './app/chrome.js'
import { hostClient } from './host.js'
import { sampleMediaClient } from './app/sampleMedia.js'
import { setMediaClient } from './shell/engine.js'
import TabsDocument from './tabs/TabsDocument.jsx'
import { restoreOnBoot, syncAddress, useTabs } from './tabs/tabs.js'

/* THE EDITOR UNDER THE KOLBOX STYLE (plan-2026-11-19-kolbox-whats-left C3): what `<DesignEditor>`
 * mounts. The kolbox screens on the hash, as apps/kolbox routes them (its App.jsx, the Editor, Labs and Morph branches):
 * the top rail's mode track writes #/editor, #/labs, #/morph. Around the screen the app-wide hosts apps/kolbox mounts:
 * the one prompt and confirm (ModalAskHost, before the screen, so the draft restore asked on its first effects finds
 * them), the toasts, the shell's doors (Settings, the S sheet, Media, Sign in) and the phone's bottom bar. The Randomiser
 * is #/randomiser (batch 6). Home and Library are the host's pages, never the engine's (batch 7): a host hands them in
 * `pages` and they draw here on their addresses; with '/home' given the bare address is Home, on Recents, and stays
 * bare (plan 86 1.1, 1.2: no `#`; a phone's first visit opens the carousel, #/home/start, plan 79 0.1), else the Editor.
 * Every screen sits in the variant context at 'kolbox', which the Settings window reads to show its Style row. */
const read = () => window.location.hash.replace(/^#/, '')
/* a phone's first visit (plan 79 0.1): true once, then false; a desk is never asked */
const OPENED = 'fxr.phone.opened'
const phoneFirst = () => {
  if (!window.matchMedia('(max-width: 767px)').matches) return false
  try { if (localStorage.getItem(OPENED) === '1') return false; localStorage.setItem(OPENED, '1') } catch { /* this visit only */ }
  return true
}
/* the address to the tabs (plan 77 10.1): the open file's tab is lit, or added */
const sync = (p) => syncAddress(p, new URLSearchParams(window.location.search).get('open'))
/* the address routed: the bare one is Home when the host has one (plan 86 1.2) */
const routeOf = (pages) => read() || (pages['/home'] ? '/home' : '')
const SCREENS = { '/editor': 'editor', '/labs': 'labs', '/morph': 'morph', '/randomiser': 'randomiser' }
/* the host page an address names: its key, or a key it sits under ('/library/x' → '/library') */
/* and an address with a query after the key ('/fx?s=…', plan 110 1.2) */
const hostKey = (pages, path) => Object.keys(pages).find((k) => path === k || path.startsWith(`${k}/`) || path.startsWith(`${k}?`))

/* the page keys, as apps/kolbox's App: Option + digit, matched on e.code (Option rewrites e.key on macOS), never while
   typing, never with Command or Control. The order is apps/kolbox's own (the hub's rail top to bottom: Home, Library, Editor, Labs,
   Randomiser, Morph, Settings), so both hosts answer the same keys; a key for a page the host did not hand in does nothing */
const KEY_ORDER = ['/home', '/library', '/editor', '/labs', '/randomiser', '/morph', '/settings']
/* an old `?view=<screen>` link opens that screen and the query loses `view` (the hub's LegacyViewRedirect); Labs' pick
   (`preset`, `cat`) belongs to Labs, Settings over it and the Randomiser: on any other screen it leaves the address */
function tidy(pages) {
  const url = new URL(window.location.href)
  let p = read()
  const view = url.searchParams.get('view')
  if (view) { url.searchParams.delete('view'); if (!p && (SCREENS[`/${view}`] || pages[`/${view}`])) p = `/${view}` }
  if (!['/labs', '/settings', '/randomiser'].includes(p)) { url.searchParams.delete('preset'); url.searchParams.delete('cat') }
  /* Home's address is the plain one (plan 86 1.2): a move to #/home, or a link to it, leaves no `#` */
  if (p === '/home' && pages['/home']) p = ''
  url.hash = p ? `#${p}` : ''
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}

const TAURI = !!window.__TAURI_INTERNALS__
/* the screens that hold no file: on them the switcher's File tile is not lit (plan 90 3.10) */
const NO_FILE = new Set(['/home', '/library', '/media', '/dev'])
const FOOT = [{ icon: 'nav-settings', label: 'Settings', onClick: () => openSettings() }]
/* Labs' picture, above Settings (plan 115 4.2, his P11): it asks for the page's picture again (pages/Labs.jsx hears it) */
const LABS_FOOT = [{ icon: 'image', label: 'Picture', onClick: () => window.dispatchEvent(new CustomEvent('fxr:labs-picture')) }, ...FOOT]
/* the switcher's spaces under the mark, top to bottom (plan 91 8.1, his word 2026-12-03: "put file above home") */
const SWITCHER = ['/editor', '/home'].map((v) => SPACES.find((r) => r.value === v))
/* the one row Home's press opens from a file (plan 91 8.3) */
const LEAVE = [[{ label: 'Home' }]]
/* the screens that drew the top rail, whose ⌘K it sent (Home, Library and the Randomiser send their own) */
const SEARCH_KEY = new Set(['/editor', '/labs', '/morph'])

/* THE RANDOMISER'S ADDRESS (plan 103 4.1, on a desk too since plan 105 3.6) opens Labs on its Randomiser tab */
function RollsAddress({ go }) {
  useLayoutEffect(() => { if (go) openRolls({ replace: true }) }, [go])
  return null
}

/* The switcher on every screen at the left, full height; the screen beside it. Its mark opens the screen's main menu
   (published by the screen, app/chrome.js useMainMenu), else the app's rows. View › Minimize left navigation bar takes
   it away; on the editor the undocked and hidden states take it away too (W2.1). Under 768 the phone's bottom bar is
   the way between spaces, so the switcher steps aside there. */
function Switcher({ shown, available }) {
  const chrome = useChrome()
  const narrow = useMediaQuery('(max-width: 767px)')
  const mark = useRef(null)
  const [open, setOpen] = useState(false)
  /* the Home button while its one row menu is open (plan 91 8.3), else null */
  const [leave, setLeave] = useState(null)
  const base = hostKey(available, shown) ?? shown
  const editorAway = shown === '/editor' && chrome.ui !== 'docked'
  /* Home is the file system (plan 88 1.1, his word 2026-12-03, Figma's home): no switcher; its rail's head is the menu */
  const onHome = base === '/home'
  /* `\` and View › Minimize left navigation bar take it away on every screen (W1.3); the editor then draws the mark in
     its rail header */
  const minimized = !chrome.switcher
  useEffect(() => {
    if (!SEARCH_KEY.has(shown)) return undefined
    const onKey = (e) => {
      /* Cmd+/ is Figma's beside Cmd+K (plan 106 7.1) */
      if (!(e.metaKey || e.ctrlKey) || !['k', '/'].includes(e.key.toLowerCase()) || e.target?.closest?.('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      openSearch()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])
  const published = useMainMenuOf()
  if (narrow) return null
  /* THREE TILES (plan 90 3.10): File, Home and Settings. File is the open editor whatever the kind of file in it (his
     ruling), so it is lit on every screen that holds a file; Library and Media hold none, and light nothing */
  const lit = NO_FILE.has(base) ? null : '/editor'
  const menu = published ?? { app: appRows({ mode: spaceWord(base) }) }
  return (
    <>
      {!minimized && !editorAway && !onHome && (
        <RailSwitcher ref={mark} markOpen={open} onMark={() => setOpen((o) => !o)}
          items={SWITCHER.filter((r) => available[r.value])} foot={base === '/labs' ? LABS_FOOT : FOOT} value={lit}
          onSelect={(r, el) => {
            /* File pressed while lit: the screen hears it and brings its own rail back from a tool's panel (plan 91 8.2) */
            if (r.value === lit) { window.dispatchEvent(new CustomEvent('fxr:switcher-file')); return }
            /* HOME IS TWO PRESSES FROM A FILE (plan 91 8.3, his word 2026-12-03: "click AND click so you dont accidnetally
               boot from the file"): on a screen that holds a file (File is lit) the first press opens one row at the
               button, a press on the button again closes it; on a screen with no file Home stays one press */
            if (r.value === '/home' && lit) { setLeave((o) => (o ? null : el)); return }
            window.location.hash = `#${r.to ?? r.value}`
          }} />
      )}
      <Menu aria-label="Home" anchor={leave} open={!!leave && !minimized && !editorAway} onClose={() => setLeave(null)}
        placement="right-start" groups={LEAVE} onSelect={() => { window.location.hash = '#/home' }} />
      <MenuMain anchor={mark} open={open && !minimized && !editorAway && !onHome} onClose={() => setOpen(false)} menus={menu.menus} app={menu.app ?? appRows({ mode: spaceWord(base) })} />
    </>
  )
}

export default function KolboxView({ pages = {} }) {
  const [path, setPath] = useState(() => {
    const asked = read()
    tidy(pages)
    const p = read()
    if (SCREENS[p] || p === '/settings' || hostKey(pages, p) || !pages['/home']) { restoreOnBoot(p); sync(p); return p }
    /* the bare or an unknown address: Home on Recents at the plain address, on a desk and a phone (plan 86 1.1, his word
       2026-12-03, in place of plan 63 8.1's carousel on every load); a phone's first visit is the carousel (plan 79 0.1),
       which keeps its own address. The carousel stays at #/home/start, the main menu's Landing */
    const to = asked !== '/home' && phoneFirst() ? '/home/start' : '/home'
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${to === '/home' ? '' : `#${to}`}`)
    sync(to)
    return to
  })
  useEffect(() => {
    const on = () => { tidy(pages); const p = routeOf(pages); sync(p); setPath(p) }
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('popstate', on) }
  }, [])
  useEffect(() => {
    const onKey = (e) => {
      const m = /^Digit([1-9])$/.exec(e.code)
      if (!m || !e.altKey || e.metaKey || e.ctrlKey || e.target?.closest?.('input, textarea, select, [contenteditable]')) return
      const to = KEY_ORDER[Number(m[1]) - 1]
      if (!to || !(SCREENS[to] || to === '/settings' || pages[to])) return
      e.preventDefault()
      window.location.hash = `#${to}`
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pages])
  /* #/settings keeps the screen it was opened over, as apps/kolbox's App */
  const under = useRef(pages['/home'] ? '/home' : '/editor')
  if (path !== '/settings') under.current = SCREENS[path] || hostKey(pages, path) ? path : '/editor'
  const shown = under.current
  const screen = SCREENS[shown]
  /* decided as the address arrives, before the Randomiser's own screen mounts: it reads the preset there and drops it */
  const toRolls = useMemo(() => path === '/randomiser' && rollsInLabs(), [path])
  const Page = pages[hostKey(pages, shown)]
  /* the media every screen reads, Home's and the Library's included: the host's, or the sample library (W4.2) */
  setMediaClient(hostClient() ?? sampleMediaClient)
  useChromeKeys(screen === 'editor')
  useSwitcherKey()
  const available = { ...pages, '/editor': 1, '/labs': 1, '/morph': 1, '/randomiser': 1 }
  /* the screen is keyed on the lit tab, so a move between two files on one screen mounts it again on the other file */
  const { screen: screenKey } = useTabs()
  return (
    <VariantContext.Provider value="kolbox">
      <ModalProvider><ModalAskHost /></ModalProvider>
      {/* the tabs along the top on a desk (plan 77 10.2), the frame under them; the Mac app's only (plan 86 2.1): on the
          website one file is open at a time and the strip's Home goes back */}
      <div className="flex h-full flex-col">
        {TAURI && <TabsDocument />}
        <div className="flex min-h-0 flex-1" data-kolbox-frame>
          <Switcher shown={shown} available={available} />
          <div key={screenKey} className="relative h-full min-w-0 flex-1" data-kolbox-screen={shown}>
            {Page ? <GatePhone path={shown}><Page /></GatePhone> : screen === 'labs' ? <Labs /> : screen === 'morph' ? <Morph /> : screen === 'randomiser' ? (toRolls ? null : <Randomiser />)
              : <GateNarrow><Editor /></GateNarrow>}
          </div>
        </div>
      </div>
      <ToastHost />
      <SettingsHost screen={shown} onLeave={() => window.location.replace(`#${under.current}`)} />
      <RollsAddress go={toRolls} />
      <PhoneNav path={path} shown={shown} />
    </VariantContext.Provider>
  )
}
