import { useState } from 'react'
import { TabsRow } from '@kolkrabbi/kol-component'
import DevCards from './DevCards'
import FxChangelog from './FxChangelog.jsx'
import DevMobile from '../editor/mobile/screens/DevMobile.jsx'
import DevSplash from './DevSplash.jsx'
import DevWriteTop from './DevWriteTop.jsx'
import DevType from './DevType.jsx'
import DevConstruction from './DevConstruction.jsx'

/* THE DEV PAGE — the user's, and it stays even empty (user, 2026-10-23). Drawn by kolbox on #/dev, dev server only
   (plan 55: the Hub that held its tabs retired with AppLayout). Same two tabs as the Hub's `dev` prop. */
const TABS = [{ id: 'cards', label: 'Cards' }, { id: 'fx', label: 'FX changelog' }]

export default function DevPage() {
  const [tab, setTab] = useState('cards')
  /* #/dev/mobile: the phone's parts (plan 63 1.1), at the phone's own width */
  if (window.location.hash.startsWith('#/dev/mobile')) return <DevMobile />
  /* #/dev/splash: the desktop home splash demo */
  if (window.location.hash.startsWith('#/dev/splash')) return <DevSplash />
  /* #/dev/write-top/b and /c: Write's other two tops, as pictures (plan 65 2.1) */
  if (window.location.hash.startsWith('#/dev/write-top')) return <DevWriteTop />
  /* #/dev/type: the type lab's engine and canvas, bare (plan 68 1.1) */
  if (window.location.hash.startsWith('#/dev/type')) return <DevType />
  /* #/dev/construction: the six construction marks drawing the Atlas lockup's construction (plan 73 1.1) */
  if (window.location.hash.startsWith('#/dev/construction')) return <DevConstruction />
  return (
    <div className="h-full overflow-auto p-6 flex flex-col gap-6">
      <TabsRow tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'cards' ? <DevCards /> : <FxChangelog />}
    </div>
  )
}
