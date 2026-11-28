import { useState } from 'react'
import { TabsRow } from '@kolkrabbi/kol-component'
import DevCards from './DevCards'
import FxChangelog from './FxChangelog.jsx'

/* THE DEV PAGE — the user's, and it stays even empty (user, 2026-10-23). Drawn by kolbox on #/dev, dev server only
   (plan 55: the Hub that held its tabs retired with AppLayout). Same two tabs as the Hub's `dev` prop. */
const TABS = [{ id: 'cards', label: 'Cards' }, { id: 'fx', label: 'FX changelog' }]

export default function DevPage() {
  const [tab, setTab] = useState('cards')
  return (
    <div className="h-full overflow-auto p-6 flex flex-col gap-6">
      <TabsRow tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'cards' ? <DevCards /> : <FxChangelog />}
    </div>
  )
}
