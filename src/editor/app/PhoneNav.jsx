import { useRef, useState } from 'react'
import { useMediaQuery } from '@kolkrabbi/kol-component'
import { AppFloatNav } from '@kolkrabbi/kol-shell'
import { PHONE_SPACES, SPACES, spaceWord } from '../nav/spaces.js'
import { useMainMenuOf } from './chrome.js'
import MenuMain, { appRows } from '../ui/MenuMain.jsx'

/* THE PHONE'S BOTTOM BAR (plan 63 2.1; the 48's phone kit, kol-shell 0.147.0): under 768, KOL's `AppFloatNav variant="phone"
   labels` with every place a phone opens (nav/spaces.js PHONE_SPACES) as its items: four in the bar, More lists the rest.
   The four-tab bar it drew before (Recents, Search, Activity, Mirror) is in `_local/retired/101-phone-tab-bar/`. The
   chromes that own the phone's bottom edge (the Editor, the output) keep it aside; Labs, Morph and the Randomiser show it, so a
   phone can reach them. `/dev` is not a place, so it is not an item.
   MAIN MENU ON A PHONE (his ruling 2026-12-09): a screen whose wave mark lives in the desk's app strip (Write) has no way
   to its main menu under 768, so More carries a Main menu row there (an item with `onPress`, More's last row); it opens the menu the screen publishes (useMainMenu)
   over the bar. */
const MENU_IN_MORE = new Set(['/write'])
const NO_BAR = new Set(['/editor', '/output'])
const ITEMS = [...SPACES.filter((s) => PHONE_SPACES.has(s.value)), { value: '/settings', icon: 'settings-01', label: 'Settings' }]
  .map((s) => ({ label: s.label, icon: s.icon, path: s.value }))

export default function PhoneNav({ path, shown }) {
  const narrow = useMediaQuery('(max-width: 767px)')
  /* the landing (#/home/start) is the carousel alone: no bar */
  const menu = useMainMenuOf()
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  if (!narrow || NO_BAR.has(shown) || (path || shown) === '/home/start') return null
  const withMenu = MENU_IN_MORE.has(shown)
  return (
    <>
      <AppFloatNav variant="phone" labels currentPath={shown} onNavigate={(p) => { window.location.hash = `#${p}` }}
        items={withMenu ? [...ITEMS, { id: 'main-menu', label: 'Main menu', icon: 'wave', onPress: () => setOpen(true) }] : ITEMS} />
      {withMenu && <>
        <span ref={at} aria-hidden className="pointer-events-none fixed bottom-[96px] left-4 size-0" />
        <MenuMain anchor={at} open={open} onClose={() => setOpen(false)} menus={menu?.menus ?? []} app={menu?.app ?? appRows({ mode: spaceWord(shown) })} />
      </>}
    </>
  )
}
