// ComparatorModule — threshold comparator, outputs gate
// 4HP
// The face is KOL's `ModuleComparator` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar, readCv } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import JackSocket from '../utility/JackSocket'
import { ModuleComparator } from '@kolkrabbi/kol-hardware'

function ComparatorPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Cmp" enabled={enabled} onToggle={onToggle} u={1}>
      <ModuleComparator jack={JackSocket} {...face} />
    </Module>
  )
}

export default function ComparatorModule({ id = 'cmp1', init, preview }) {
  if (preview) return <ComparatorPanel threshold={50} enabled={false} onToggle={() => {}} onThresholdChange={() => {}} id={id} inConnected={false} inRef={{ current: null }} thrCvConn={false} thrCvRef={{ current: null }} outputRef={{ current: null }} />

  const [threshold, setThreshold] = useState(init?.threshold ?? 50)
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const threshRef = useRef(50)
  const enabledRef = useRef(true)
  const outputRef = useRef(null)
  const inRef = useRef(null)
  const thrCvRef = useRef(null)

  threshRef.current = threshold
  enabledRef.current = enabled

  const inConnected = cp.has('in')
  const thrCvConn = cp.has('thrCV')

  const saveStateRef = useRef({})
  saveStateRef.current = { threshold }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { in: { type: 'scalar' }, thrCV: { type: 'scalar', cv: 'offset' } },
    outputs: { out: { type: 'scalar' } },
    process: (inputs) => {
      if (!enabledRef.current) { outputRef.current = null; return { out: null } }
      inRef.current = inputs.in
      thrCvRef.current = inputs.thrCV

      const thr = readCv(inputs.thrCV, threshRef.current)
      const out = scalar(readScalar(inputs.in) > thr ? 100 : 0)
      outputRef.current = out
      return { out }
    },
  })

  return <ComparatorPanel threshold={threshold} enabled={enabled} onToggle={() => setEnabled(!enabled)} onThresholdChange={setThreshold} id={id} inConnected={inConnected} inRef={inRef} thrCvConn={thrCvConn} thrCvRef={thrCvRef} outputRef={outputRef} />
}
