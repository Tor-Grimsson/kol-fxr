import { useMemo, useState } from 'react'
import { ScreenLanding as KolScreenLanding } from '@kolkrabbi/kol-shell'
import MenuMain, { appRows } from '../../ui/MenuMain.jsx'
import { CHROMES, libraryList } from '../../library/files.js'

/* THE LANDING (plan 63 8.1) is kol-shell's `ScreenLanding` (fxr-48): the carousel and its four corners. This file keeps
   what the row holds: the apps (a phone's four, a desk's nine) or one of the Library's lists, a list with groups opened on
   a group, the main menu under the mark, and where Escape goes. fxr's landing and its AppCarousel are in
   `_local/retired/102-fxr-48-to-kol/`. */
const leave = () => { if (window.history.length > 1) window.history.back(); else window.location.hash = '#/home' }
const LISTS = ['editor', 'labs', 'randomiser', 'morph']
const go = (to) => () => { window.location.hash = to }
/* the apps in the left rail's order (KolboxView SPACES), each with its desk and phone stills (`pnpm stills`, plan 77 7.1).
   On a desk File opens the editor; on a phone the Designs list (a phone views designs, W7) */
export const APPS = [
  { label: 'Home', icon: 'home-01', still: '/previews/apps/home.png', phone: '/previews/apps/phone/home.png', run: go('#/home') },
  { label: 'File', icon: 'file', still: '/previews/apps/file.png', phone: '/previews/apps/phone/file.png', run: go('#/home/designs') },
  { label: 'Labs', icon: 'globe', still: '/previews/apps/labs.png', phone: '/previews/apps/phone/labs.png', run: go('#/labs') },
  { label: 'Morph', icon: 'swap', still: '/previews/apps/morph.png', phone: '/previews/apps/phone/morph.png', run: go('#/morph') },
  { label: 'Randomiser', icon: 'refresh', still: '/previews/apps/randomiser.png', phone: '/previews/apps/phone/randomiser.png', run: go('#/randomiser') },
  { label: 'Monitor', icon: 'rack-h', still: '/previews/apps/monitor.png', phone: '/previews/apps/phone/monitor.png', run: go('#/monitor') },
  { label: 'Write', icon: 'file-pen', still: '/previews/apps/write.png', phone: '/previews/apps/phone/write.png', run: go('#/write') },
  { label: 'Type', icon: 'type', still: '/previews/apps/type.png', phone: '/previews/apps/phone/type.png', run: go('#/type') },
  { label: 'Tuner', icon: 'bezier', still: '/previews/apps/tuner.png', phone: '/previews/apps/phone/tuner.png', run: go('#/tune') },
]
/* a phone's landing holds the phone's places only (plan 80 1.1) */
const PHONE_APPS = APPS.filter((a) => ['Home', 'File', 'Labs', 'Randomiser'].includes(a.label))

export default function ScreenLanding({ desk = false }) {
  const [what, setWhat] = useState('apps')
  const [group, setGroup] = useState(null)
  const files = useMemo(() => (what === 'apps' ? [] : libraryList(what)), [what])
  const groups = useMemo(() => [...new Set(files.map((f) => f.group).filter(Boolean))], [files])
  const shown = groups.includes(group) ? group : groups[0]
  const items = useMemo(() => (what === 'apps' ? (desk ? APPS : PHONE_APPS) : files.filter((f) => !groups.length || f.group === shown)
    .map((f) => ({ id: f.id, label: f.name, icon: CHROMES[f.chrome]?.icon, still: f.cover, run: f.open }))), [what, files, groups, shown, desk])
  const pick = (v, g = null) => () => { setWhat(v); setGroup(g) }
  const menu = [
    [{ label: 'Apps', check: what === 'apps', run: pick('apps') }],
    LISTS.map((c) => {
      const gs = [...new Set(libraryList(c).map((f) => f.group).filter(Boolean))]
      return gs.length > 1
        ? { label: CHROMES[c].label, icon: CHROMES[c].icon, check: what === c, submenu: [gs.map((g) => ({ label: g, check: what === c && shown === g, run: pick(c, g) }))] }
        : { label: CHROMES[c].label, icon: CHROMES[c].icon, check: what === c, run: pick(c) }
    }),
  ]
  const crumb = [what === 'apps' ? 'Apps' : CHROMES[what].label, what !== 'apps' && groups.length > 1 ? shown : null].filter(Boolean)
  return (
    <KolScreenLanding desk={desk} items={items} groups={menu} crumb={crumb} rowKey={`${what}:${shown ?? ''}`} onLeave={leave}
      menu={({ anchor, open, onClose }) => <MenuMain anchor={anchor} open={open} onClose={onClose} app={appRows({ mode: 'home' })} />} />
  )
}
