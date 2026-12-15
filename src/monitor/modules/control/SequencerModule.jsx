// SequencerModule — 32-step sequencer with stepped faders, 3-state gates, pagination
// 16HP
// The face is KOL's `ModuleSequencer` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import JackSocket from '../utility/JackSocket'
import { ModuleSequencer } from '@kolkrabbi/kol-hardware'

const STEPS_PER_PAGE = 8
const TOTAL_PAGES = 4
const TOTAL_STEPS = STEPS_PER_PAGE * TOTAL_PAGES
const GATE_DURATION = 0.03
const NUM_STOPS = 10

function initSteps() {
  return Array.from({ length: TOTAL_STEPS }, () => Math.floor(Math.random() * NUM_STOPS))
}

function SequencerPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Seq" enabled={enabled} onToggle={onToggle}>
      <ModuleSequencer jack={JackSocket} {...face} />
    </Module>
  )
}

export default function SequencerModule({ id = 'seq1', init, preview }) {
  if (preview) {
    return <SequencerPanel steps={new Array(TOTAL_STEPS).fill(5)} gates={new Array(TOTAL_STEPS).fill(0)} page={0} currentStep={0} length={8} enabled={false} onToggle={() => {}} onStepsChange={() => {}} onGateChange={() => {}} onPageChange={() => {}} onLengthChange={() => {}} id={id} clockConnected={false} clockInRef={{ current: null }} resetConnected={false} resetInRef={{ current: null }} lenCvConnected={false} lenCvRef={{ current: null }} gateOutRef={{ current: null }} outRef={{ current: null }} />
  }

  const [steps, setSteps] = useState(() => init?.steps ?? initSteps())
  const [gates, setGates] = useState(() => init?.gates ?? new Array(TOTAL_STEPS).fill(0)) // 0=on, 1=skip, 2=off
  const [currentStep, setCurrentStep] = useState(0)
  const [page, setPage] = useState(init?.page ?? 0)
  const [length, setLength] = useState(init?.length ?? 8)
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const enabledRef = useRef(true)
  const stepsRef = useRef(steps)
  const gatesRef = useRef(gates)
  const stepRef = useRef(0)
  const lengthRef = useRef(8)
  const lenCvRef = useRef(null)
  const prevClockRef = useRef(false)
  const prevResetRef = useRef(false)
  const gateTimerRef = useRef(0)
  const outRef = useRef(null)
  const gateOutRef = useRef(null)
  const clockInRef = useRef(null)
  const resetInRef = useRef(null)

  stepsRef.current = steps
  gatesRef.current = gates
  enabledRef.current = enabled
  lengthRef.current = length

  const clockConnected = cp.has('clock')
  const resetConnected = cp.has('reset')
  const lenCvConnected = cp.has('lenCV')

  const saveStateRef = useRef({})
  saveStateRef.current = { steps, gates, page, length }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { clock: { type: 'scalar' }, reset: { type: 'scalar' }, lenCV: { type: 'scalar', cv: 'offset' } },
    outputs: { out: { type: 'scalar' }, gate: { type: 'scalar' } },
    process: (inputs, dt) => {
      if (!enabledRef.current) { outRef.current = null; gateOutRef.current = null; return { out: null, gate: null } }
      clockInRef.current = inputs.clock
      resetInRef.current = inputs.reset
      lenCvRef.current = inputs.lenCV
      gateTimerRef.current = Math.max(0, gateTimerRef.current - dt)

      const len = inputs.lenCV
        ? Math.max(1, Math.min(32, Math.round(lengthRef.current + readScalar(inputs.lenCV) / 100 * 31)))
        : lengthRef.current
      const clockHigh = readScalar(inputs.clock) > 0
      const resetHigh = readScalar(inputs.reset) > 0

      if (resetHigh && !prevResetRef.current) {
        stepRef.current = 0
        setCurrentStep(0)
      }
      if (clockHigh && !prevClockRef.current) {
        let next = (stepRef.current + 1) % len
        let safety = 0
        while (gatesRef.current[next] === 1 && safety < len) { next = (next + 1) % len; safety++ }
        stepRef.current = next
        setCurrentStep(next)
        if (gatesRef.current[next] === 0) gateTimerRef.current = GATE_DURATION
      }

      prevClockRef.current = clockHigh
      prevResetRef.current = resetHigh

      const stepGate = gatesRef.current[stepRef.current]
      const out = scalar(stepGate === 2 ? 0 : (stepsRef.current[stepRef.current] / (NUM_STOPS - 1)) * 100)
      const gate = scalar(gateTimerRef.current > 0 ? 100 : 0)
      outRef.current = out
      gateOutRef.current = gate
      return { out, gate }
    },
  })

  const handleGateChange = (idx, val) => {
    const newGates = [...gates]
    newGates[idx] = val
    setGates(newGates)
  }

  return <SequencerPanel steps={steps} gates={gates} page={page} currentStep={currentStep} length={length} enabled={enabled} onToggle={() => setEnabled(!enabled)} onStepsChange={setSteps} onGateChange={handleGateChange} onPageChange={setPage} onLengthChange={setLength} id={id} clockConnected={clockConnected} clockInRef={clockInRef} resetConnected={resetConnected} resetInRef={resetInRef} lenCvConnected={lenCvConnected} lenCvRef={lenCvRef} gateOutRef={gateOutRef} outRef={outRef} />
}
