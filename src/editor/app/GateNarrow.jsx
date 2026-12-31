import { useState } from 'react'
import { FullscreenOverlay, useMediaQuery, useMobile } from '@kolkrabbi/kol-component'
import CardGate, { LABS, RANDOMISER } from './CardGate.jsx'
import ScreenFile from '../mobile/screens/ScreenFile.jsx'

/* The editor's narrow-window gate (round 4, W15). Under 1024 (two rails and a menu bar want it) the editor
   stands down and CardGate shows on the dim, with "Open the editor anyway", which lets the editor
   through for this visit. Mounted by App round the editor route, so the editor itself is untouched. */
const EDITOR_BELOW = 1024

export default function GateNarrow({ children }) {
  const narrow = useMediaQuery(`(max-width: ${EDITOR_BELOW - 1}px)`)
  /* on mobile, a tablet held upright too, a design opens in the file view (plan 63 W7, review 2026-12-29 P46), which keeps "Open the editor anyway" in its menu */
  const mobile = useMobile()
  const [anyway, setAnyway] = useState(false)
  if (!(narrow || mobile) || anyway) return children
  if (mobile) return <ScreenFile onAnyway={() => setAnyway(true)} />
  return (
    <FullscreenOverlay open scrim closeButton={false}>
      <div className="w-104 max-w-full" data-gate-narrow>
        <CardGate title="Editor" width={EDITOR_BELOW} doors={[LABS, RANDOMISER, { label: 'Open the editor anyway', icon: 'file', run: () => setAnyway(true) }]} />
      </div>
    </FullscreenOverlay>
  )
}
