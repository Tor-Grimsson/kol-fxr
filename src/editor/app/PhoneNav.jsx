import { useRef, useState } from 'react'
import { useMobile } from '@kolkrabbi/kol-component'
import { PhoneNav as PhoneBar } from '@kolkrabbi/kol-shell'
import { PHONE_ITEMS as ITEMS, spaceWord } from '../nav/spaces.js'
import { useMainMenuOf } from './chrome.js'
import MenuMain, { appRows } from '../ui/MenuMain.jsx'
import { openRolls, useRailOpen, useStatusBar } from '../phone/phone.js'

/* MOBILE'S BOTTOM BAR (plan 63 2.1; the 48's phone kit, kol-shell 0.147.0): on KOL's mobile rule, KOL's `PhoneNav`
   (kol-shell 0.179.0) with every place a phone opens (nav/spaces.js PHONE_SPACES) as its items: four in the bar, More lists the rest.
   The four-tab bar it drew before (Recents, Search, Activity, Mirror) is in `_local/retired/101-phone-tab-bar/`. The
   chromes that own the phone's bottom edge (the Editor, the output) keep it aside; Labs, Morph and the Randomiser show it, so a
   phone can reach them. `/dev` is not a place, so it is not an item.
   MAIN MENU ON MOBILE (his ruling 2026-12-09): a screen whose wave mark lives in the desk's app strip (Write) has no way
   to its main menu on mobile, so More carries a Main menu row there (an item with `onPress`, More's last row); it opens the menu the screen publishes (useMainMenu)
   over the bar. */
const MENU_IN_MORE = new Set(['/write'])
const NO_BAR = new Set(['/editor', '/output'])
export default function PhoneNav({ shown }) {
  const narrow = useMobile()
  const menu = useMainMenuOf()
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  /* the status bar takes the colour of the screen under it (plan 102 3.8); the bar goes while an editing screen's rail
     is up (3.1) */
  useStatusBar(shown)
  const railOpen = useRailOpen()
  if (!narrow || railOpen || NO_BAR.has(shown)) return null
  const withMenu = MENU_IN_MORE.has(shown)
  return (
    <>
      <PhoneBar currentPath={shown.split('?')[0]} onNavigate={(p) => { if (p === '/randomiser') openRolls(); else if (p === '/docs') window.location.href = '/docs/'; else window.location.hash = `#${p}` }}
        items={withMenu ? [...ITEMS, { id: 'main-menu', label: 'Main menu', icon: 'wave', onPress: () => setOpen(true) }] : ITEMS} />
      {withMenu && <>
        <span ref={at} aria-hidden className="pointer-events-none fixed bottom-[96px] left-4 size-0" />
        <MenuMain anchor={at} open={open} onClose={() => setOpen(false)} menus={menu?.menus ?? []} app={menu?.app ?? appRows({ mode: spaceWord(shown) })} />
      </>}
    </>
  )
}
