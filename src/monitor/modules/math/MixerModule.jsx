// MixerModule — 4-channel signal mixer
// 8HP

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import { ModuleMixer } from '@kolkrabbi/kol-hardware'
import { KIT } from './kit'

function MixerPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Mixer" enabled={enabled} onToggle={onToggle}>
      <ModuleMixer {...face} {...KIT} />
    </Module>
  )
}

export default function MixerModule({ id = 'mix1', init, preview }) {
  if (preview) return <MixerPanel la={100} lb={100} lc={100} ld={100} enabled={false} onToggle={() => {}} onLaChange={() => {}} onLbChange={() => {}} onLcChange={() => {}} onLdChange={() => {}} id={id} aConnected={false} aRef={{ current: null }} bConnected={false} bRef={{ current: null }} cConnected={false} cRef={{ current: null }} dConnected={false} dRef={{ current: null }} outRef={{ current: null }} />

  const [la, setLa] = useState(init?.la ?? 100)
  const [lb, setLb] = useState(init?.lb ?? 100)
  const [lc, setLc] = useState(init?.lc ?? 100)
  const [ld, setLd] = useState(init?.ld ?? 100)
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const laRef = useRef(100)
  const lbRef = useRef(100)
  const lcRef = useRef(100)
  const ldRef = useRef(100)
  const enabledRef = useRef(true)
  const outRef = useRef(null)
  const aRef = useRef(null)
  const bRef = useRef(null)
  const cRef = useRef(null)
  const dRef = useRef(null)

  laRef.current = la
  lbRef.current = lb
  lcRef.current = lc
  ldRef.current = ld
  enabledRef.current = enabled

  const aConnected = cp.has('a')
  const bConnected = cp.has('b')
  const cConnected = cp.has('c')
  const dConnected = cp.has('d')

  const saveStateRef = useRef({})
  saveStateRef.current = { la, lb, lc, ld }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: {
      a: { type: 'scalar' }, b: { type: 'scalar' },
      c: { type: 'scalar' }, d: { type: 'scalar' },
    },
    outputs: { out: { type: 'scalar' } },
    process: (inputs) => {
      if (!enabledRef.current) { outRef.current = null; return { out: null } }
      aRef.current = inputs.a
      bRef.current = inputs.b
      cRef.current = inputs.c
      dRef.current = inputs.d

      const sum =
        readScalar(inputs.a) * (laRef.current / 100) +
        readScalar(inputs.b) * (lbRef.current / 100) +
        readScalar(inputs.c) * (lcRef.current / 100) +
        readScalar(inputs.d) * (ldRef.current / 100)

      const out = scalar(sum)
      outRef.current = out
      return { out }
    },
  })

  return <MixerPanel la={la} lb={lb} lc={lc} ld={ld} enabled={enabled} onToggle={() => setEnabled(!enabled)} onLaChange={setLa} onLbChange={setLb} onLcChange={setLc} onLdChange={setLd} id={id} aConnected={aConnected} aRef={aRef} bConnected={bConnected} bRef={bRef} cConnected={cConnected} cRef={cRef} dConnected={dConnected} dRef={dRef} outRef={outRef} />
}
