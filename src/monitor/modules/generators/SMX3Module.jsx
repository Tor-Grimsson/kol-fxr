// SMX3Module — 3x3 signal matrix mixer to RGB color
// 12HP

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar, color } from '../../hooks/signals'
import { ModuleSMX3 } from '@kolkrabbi/kol-hardware'
import Module from '../utility/Module'
import JackSocket from '../utility/JackSocket'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'

function clamp01(n) { return n < 0 ? 0 : n > 100 ? 100 : n }

const WORDS = { a: 'a', b: 'b', c: 'c', ra: 'Ra', rb: 'Rb', rc: 'Rc', ga: 'Ga', gb: 'Gb', gc: 'Gc', ba: 'Ba', bb: 'Bb', bc: 'Bc', r: 'r', g: 'g', bOut: 'b', clr: 'clr' }

/* the face is KOL's `ModuleSMX3` (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, its state and the wiring are this repo's */
function SMX3Panel({ enabled, onToggle, ...face }) {
  return (
    <Module label="SMX-3" enabled={enabled} onToggle={onToggle}>
      <ModuleSMX3 {...face} jack={JackSocket} words={WORDS} />
    </Module>
  )
}

export default function SMX3Module({ id = 'smx1', init, preview }) {
  if (preview) return <SMX3Panel k11={50} k12={50} k13={50} k21={50} k22={50} k23={50} k31={50} k32={50} k33={50} enabled={false} onToggle={() => {}} onK11={() => {}} onK12={() => {}} onK13={() => {}} onK21={() => {}} onK22={() => {}} onK23={() => {}} onK31={() => {}} onK32={() => {}} onK33={() => {}} id={id} aConnected={false} aRef={{ current: null }} bConnected={false} bRef={{ current: null }} cConnected={false} cRef={{ current: null }} rOutRef={{ current: null }} gOutRef={{ current: null }} bOutRef={{ current: null }} colorOutRef={{ current: null }} />

  const [k11, setK11] = useState(init?.k11 ?? 50)
  const [k12, setK12] = useState(init?.k12 ?? 50)
  const [k13, setK13] = useState(init?.k13 ?? 50)
  const [k21, setK21] = useState(init?.k21 ?? 50)
  const [k22, setK22] = useState(init?.k22 ?? 50)
  const [k23, setK23] = useState(init?.k23 ?? 50)
  const [k31, setK31] = useState(init?.k31 ?? 50)
  const [k32, setK32] = useState(init?.k32 ?? 50)
  const [k33, setK33] = useState(init?.k33 ?? 50)
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const k11Ref = useRef(50); const k12Ref = useRef(50); const k13Ref = useRef(50)
  const k21Ref = useRef(50); const k22Ref = useRef(50); const k23Ref = useRef(50)
  const k31Ref = useRef(50); const k32Ref = useRef(50); const k33Ref = useRef(50)
  const enabledRef = useRef(true)
  const rOutRef = useRef(null)
  const gOutRef = useRef(null)
  const bOutRef = useRef(null)
  const colorOutRef = useRef(null)
  const aRef = useRef(null)
  const bRef = useRef(null)
  const cRef = useRef(null)

  k11Ref.current = k11; k12Ref.current = k12; k13Ref.current = k13
  k21Ref.current = k21; k22Ref.current = k22; k23Ref.current = k23
  k31Ref.current = k31; k32Ref.current = k32; k33Ref.current = k33
  enabledRef.current = enabled

  const aConnected = cp.has('a')
  const bConnected = cp.has('b')
  const cConnected = cp.has('c')

  const saveStateRef = useRef({})
  saveStateRef.current = { k11, k12, k13, k21, k22, k23, k31, k32, k33 }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { a: { type: 'scalar' }, b: { type: 'scalar' }, c: { type: 'scalar' } },
    outputs: {
      r: { type: 'scalar' }, g: { type: 'scalar' }, b: { type: 'scalar' },
      out: { type: 'color' },
    },
    process: (inputs) => {
      if (!enabledRef.current) {
        rOutRef.current = null; gOutRef.current = null
        bOutRef.current = null; colorOutRef.current = null
        return { r: null, g: null, b: null, out: null }
      }
      aRef.current = inputs.a
      bRef.current = inputs.b
      cRef.current = inputs.c

      const aVal = readScalar(inputs.a)
      const bVal = readScalar(inputs.b)
      const cVal = readScalar(inputs.c)

      // Bipolar matrix: knob 50 = 0, 0 = -1, 100 = +1
      const rVal = clamp01(
        aVal * (k11Ref.current - 50) / 50 +
        bVal * (k12Ref.current - 50) / 50 +
        cVal * (k13Ref.current - 50) / 50
      )
      const gVal = clamp01(
        aVal * (k21Ref.current - 50) / 50 +
        bVal * (k22Ref.current - 50) / 50 +
        cVal * (k23Ref.current - 50) / 50
      )
      const bVal2 = clamp01(
        aVal * (k31Ref.current - 50) / 50 +
        bVal * (k32Ref.current - 50) / 50 +
        cVal * (k33Ref.current - 50) / 50
      )

      const rOut = scalar(rVal)
      const gOut = scalar(gVal)
      const bOut = scalar(bVal2)
      const colorOut = color(rVal / 100, gVal / 100, bVal2 / 100)

      rOutRef.current = rOut
      gOutRef.current = gOut
      bOutRef.current = bOut
      colorOutRef.current = colorOut
      return { r: rOut, g: gOut, b: bOut, out: colorOut }
    },
  })

  return <SMX3Panel k11={k11} k12={k12} k13={k13} k21={k21} k22={k22} k23={k23} k31={k31} k32={k32} k33={k33} enabled={enabled} onToggle={() => setEnabled(!enabled)} onK11={setK11} onK12={setK12} onK13={setK13} onK21={setK21} onK22={setK22} onK23={setK23} onK31={setK31} onK32={setK32} onK33={setK33} id={id} aConnected={aConnected} aRef={aRef} bConnected={bConnected} bRef={bRef} cConnected={cConnected} cRef={cRef} rOutRef={rOutRef} gOutRef={gOutRef} bOutRef={bOutRef} colorOutRef={colorOutRef} />
}
