// LogicModule — boolean logic gates for control signals
// 4HP
// The face is KOL's `ModuleLogic` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import JackSocket from '../utility/JackSocket'
import { ModuleLogic } from '@kolkrabbi/kol-hardware'

const MODES = ['and', 'or', 'xor', 'not', 'nand', 'nor']

function logic(mode, a, b) {
  switch (mode) {
    case 'and':  return a && b
    case 'or':   return a || b
    case 'xor':  return a !== b
    case 'not':  return !a
    case 'nand': return !(a && b)
    case 'nor':  return !(a || b)
    default:     return false
  }
}

function LogicPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Logic" enabled={enabled} onToggle={onToggle} u={1}>
      <ModuleLogic jack={JackSocket} {...face} />
    </Module>
  )
}

export default function LogicModule({ id = 'logic1', init, preview }) {
  if (preview) return <LogicPanel mode="and" enabled={false} onToggle={() => {}} onModeChange={() => {}} id={id} aConnected={false} aInRef={{ current: null }} bConnected={false} bInRef={{ current: null }} outputRef={{ current: null }} />

  const [mode, setMode] = useState(init?.mode ?? 'and')
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const modeRef = useRef('and')
  const enabledRef = useRef(true)
  const outputRef = useRef(null)
  const aInRef = useRef(null)
  const bInRef = useRef(null)

  modeRef.current = mode
  enabledRef.current = enabled

  const aConnected = cp.has('a')
  const bConnected = cp.has('b')

  const saveStateRef = useRef({})
  saveStateRef.current = { mode }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { a: { type: 'scalar' }, b: { type: 'scalar' } },
    outputs: { out: { type: 'scalar' } },
    process: (inputs) => {
      if (!enabledRef.current) { outputRef.current = null; return { out: null } }
      aInRef.current = inputs.a
      bInRef.current = inputs.b

      const aHigh = readScalar(inputs.a) > 0
      const bHigh = readScalar(inputs.b) > 0
      const result = logic(modeRef.current, aHigh, bHigh)
      const out = scalar(result ? 100 : 0)
      outputRef.current = out
      return { out }
    },
  })

  return <LogicPanel mode={mode} enabled={enabled} onToggle={() => setEnabled(!enabled)} onModeChange={setMode} id={id} aConnected={aConnected} aInRef={aInRef} bConnected={bConnected} bInRef={bInRef} outputRef={outputRef} />
}
