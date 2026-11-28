import { useMediaQuery } from '@kolkrabbi/kol-component'
import MobileTabBar from '../mobile/MobileTabBar.jsx'
import { tabOf } from '../mobile/screens/HomePhone.jsx'

/* THE PHONE'S BOTTOM BAR (plan 63 2.1): under 768, MobileTabBar with the four tabs drawn (Recents, Search, Activity,
   Mirror), each Home's screen on its own address (#/home, #/home/search, #/home/activity, #/home/mirror). The chromes
   own the phone's bottom edge, so the bar steps aside on them. The ten rows it drew before (AppFloatNav kolbox) are in
   _tmp/2026-11-28-phone-nav/. */
const NO_BAR = new Set(['/editor', '/labs', '/morph', '/randomiser', '/output'])
const HASH = { recents: '#/home', search: '#/home/search', activity: '#/home/activity', mirror: '#/home/mirror' }

export default function PhoneNav({ path, shown }) {
  const narrow = useMediaQuery('(max-width: 767px)')
  /* the landing (#/home/start) is the carousel alone: no bar */
  if (!narrow || NO_BAR.has(shown) || (path || shown) === '/home/start') return null
  /* a tab is lit on Home's screens only */
  const home = (path || shown) === '/home' || (path || shown).startsWith('/home/')
  const tab = home ? tabOf(`#${path || shown}`) : null
  return <MobileTabBar value={tab === 'designs' ? 'search' : tab} onChange={(t) => { window.location.hash = HASH[t] }} />
}
