// PowerModule — 6HP 1U, master on/off rocker switch for the case
// Controls case power context — when off, all modules are disabled. The face is KOL's `ModulePower` (kol-ds-ui
// plan-2026-12-09-fxr-forks-home 4.3); the case's power is this repo's.

import { ModulePower } from '@kolkrabbi/kol-hardware'
import { useCasePower } from '../../hooks/useCasePower.jsx'
import Module from './Module'

export default function PowerModule({ id = 'power1' }) {
  const { power: on, setPower, allEnabled, toggleAll } = useCasePower()
  const toggle = () => setPower(!on)

  return (
    <Module label="Power" enabled={on} onToggle={toggle} u={1}>
      <ModulePower on={on} onToggle={toggle} allEnabled={allEnabled} onToggleAll={toggleAll} muteLabel="MUTE" />
    </Module>
  )
}
