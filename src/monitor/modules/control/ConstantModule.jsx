// ConstantModule — test source, outputs a fixed scalar value
// 4HP 1U, one knob, one output jack
// The face is KOL's `ModuleConstant` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar } from '../../hooks/signals'
import Module from '../utility/Module'
import JackSocket from '../utility/JackSocket'
import { ModuleConstant } from '@kolkrabbi/kol-hardware'

function ConstantPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Const" enabled={enabled} onToggle={onToggle} u={1}>
      <ModuleConstant jack={JackSocket} {...face} />
    </Module>
  )
}

export default function ConstantModule({ id = 'const1', init, preview }) {
  if (preview) return <ConstantPanel value={50} enabled={false} onToggle={() => {}} onValueChange={() => {}} id={id} outputRef={{ current: null }} />

  const [value, setValue] = useState(init?.value ?? 50)
  const [enabled, setEnabled] = useModuleEnabled()
  const valueRef = useRef(50)
  const enabledRef = useRef(true)
  const outputRef = useRef(null)
  valueRef.current = value
  enabledRef.current = enabled

  const saveStateRef = useRef({})
  saveStateRef.current = { value }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: {},
    outputs: { value: { type: 'scalar' } },
    process: () => {
      if (!enabledRef.current) { outputRef.current = null; return { value: null } }
      const out = scalar(valueRef.current)
      outputRef.current = out
      return { value: out }
    },
  })

  return <ConstantPanel value={value} enabled={enabled} onToggle={() => setEnabled(!enabled)} onValueChange={setValue} id={id} outputRef={outputRef} />
}
