import { useEffect } from 'react'
import { useMediaQuery } from '@kolkrabbi/kol-component'
import { PhoneRail as KolPhoneRail } from '@kolkrabbi/kol-shell'
import { setRailOpen, setRest, useRest } from './phone.js'

/* KOL's PhoneRail, with fxr's two: the rest is kept per screen, and the places bar shows only while the rail is down.
   On a tablet held upright the rail stands at the side and the bar ends where it begins, so there it always shows */
export default function PhoneRail({ screen, ...rail }) {
  const rest = useRest(screen)
  const side = useMediaQuery('(min-width: 768px)')
  const up = !side && (!!rail.catalog || rest !== 'min')
  useEffect(() => { setRailOpen(screen, up); return () => setRailOpen(screen, false) }, [screen, up])
  return <KolPhoneRail rest={rest} onRest={(r) => setRest(screen, r)} {...rail} />
}
