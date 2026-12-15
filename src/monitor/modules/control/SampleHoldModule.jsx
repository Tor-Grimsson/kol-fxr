// SampleHoldModule — sample & hold with slew
// 6HP
// The face is KOL's `ModuleSampleHold` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import JackSocket from '../utility/JackSocket'
import { ModuleSampleHold } from '@kolkrabbi/kol-hardware'

function SampleHoldPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="S&H" enabled={enabled} onToggle={onToggle}>
      <ModuleSampleHold jack={JackSocket} {...face} />
    </Module>
  )
}

export default function SampleHoldModule({ id = 'sh1', init, preview }) {
  if (preview) return <SampleHoldPanel smooth={0} enabled={false} onToggle={() => {}} onSmoothChange={() => {}} id={id} inConnected={false} inRef={{ current: null }} trigConnected={false} trigRef={{ current: null }} outRef={{ current: null }} />

  const [smooth, setSmooth] = useState(init?.smooth ?? 0)
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const smoothRef = useRef(0)
  const enabledRef = useRef(true)
  const prevTrigRef = useRef(false)
  const heldRef = useRef(0)
  const currentRef = useRef(0)
  const outRef = useRef(null)
  const inRef = useRef(null)
  const trigRef = useRef(null)

  smoothRef.current = smooth
  enabledRef.current = enabled

  const inConnected = cp.has('in')
  const trigConnected = cp.has('trig')

  const saveStateRef = useRef({})
  saveStateRef.current = { smooth }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { in: { type: 'scalar' }, trig: { type: 'scalar' } },
    outputs: { out: { type: 'scalar' } },
    process: (inputs, dt) => {
      if (!enabledRef.current) { outRef.current = null; return { out: null } }
      inRef.current = inputs.in
      trigRef.current = inputs.trig

      // Rising edge detection on trig
      const trigVal = readScalar(inputs.trig)
      const trigHigh = trigVal > 50
      if (trigHigh && !prevTrigRef.current) {
        heldRef.current = readScalar(inputs.in)
      }
      prevTrigRef.current = trigHigh

      // Slew toward held value
      const target = heldRef.current
      const sm = smoothRef.current
      if (sm === 0) {
        currentRef.current = target
      } else {
        const rate = dt * (10 - sm / 10)
        const diff = target - currentRef.current
        currentRef.current += diff * Math.min(1, rate)
      }

      const out = scalar(currentRef.current)
      outRef.current = out
      return { out }
    },
  })

  return <SampleHoldPanel smooth={smooth} enabled={enabled} onToggle={() => setEnabled(!enabled)} onSmoothChange={setSmooth} id={id} inConnected={inConnected} inRef={inRef} trigConnected={trigConnected} trigRef={trigRef} outRef={outRef} />
}
