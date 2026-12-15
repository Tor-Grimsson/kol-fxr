// ClockModule — master tempo with multiple division outputs
// 4HP. Run/stop toggle, BPM knob, 6 division outputs (1, 1/2, 1/3, 1/4, 1/5, 1/6)
// The face is KOL's `ModuleClock` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar } from '../../hooks/signals'
import Module from '../utility/Module'
import JackSocket from '../utility/JackSocket'
import { ModuleClock } from '@kolkrabbi/kol-hardware'

const GATE_DURATION = 0.03
const DIVS = [1, 2, 3, 4, 5, 6, 7, 8]
// Port-key strings hoisted (G9, fable-audit-2) — a clock is in every patch and
// was building 8 template strings + pair arrays per frame. The result OBJECT
// stays fresh each frame: the render loop double-buffers by reference, so a
// reused object would let cycle-delayed reads see current-frame values.
const PORTS = Object.fromEntries(DIVS.map(d => [d, `d${d}`]))

function ClockPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Clock" enabled={enabled} onToggle={onToggle}>
      <ModuleClock jack={JackSocket} {...face} />
    </Module>
  )
}

const NULL_REF = { current: null }
const NULL_REFS = Object.fromEntries(DIVS.map(d => [d, NULL_REF]))

export default function ClockModule({ id = 'clk1', init, preview }) {
  if (preview) return <ClockPanel bpm={120} running={true} clockPulse={false} enabled={false} onToggle={() => {}} onBpmChange={() => {}} onRunningChange={() => {}} id={id} outRefs={NULL_REFS} />

  const [bpm, setBpm] = useState(init?.bpm ?? 120)
  const [running, setRunning] = useState(init?.running ?? true)
  const [clockPulse, setClockPulse] = useState(false)
  const [enabled, setEnabled] = useModuleEnabled()
  const enabledRef = useRef(true)
  const runningRef = useRef(true)
  const bpmRef = useRef(120)
  const phaseRef = useRef(0)
  const beatCountRef = useRef(0)
  const gateTimerRef = useRef(0)
  const divTimers = useRef(Object.fromEntries(DIVS.map(d => [d, 0])))
  const divCounts = useRef(Object.fromEntries(DIVS.map(d => [d, 0])))
  const outRefs = Object.fromEntries(DIVS.map(d => [d, useRef(null)]))

  bpmRef.current = bpm
  enabledRef.current = enabled
  runningRef.current = running

  const outputs = Object.fromEntries(DIVS.map(d => [`d${d}`, { type: 'scalar' }]))

  const saveStateRef = useRef({})
  saveStateRef.current = { bpm, running }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: {},
    outputs,
    process: (inputs, dt) => {
      const result = {}
      DIVS.forEach(d => { result[PORTS[d]] = null })

      if (!enabledRef.current || !runningRef.current) {
        DIVS.forEach(d => { outRefs[d].current = null })
        setClockPulse(false)
        return result
      }

      phaseRef.current += dt * (bpmRef.current / 60)
      gateTimerRef.current = Math.max(0, gateTimerRef.current - dt)
      DIVS.forEach(d => { divTimers.current[d] = Math.max(0, divTimers.current[d] - dt) })

      if (phaseRef.current >= 1) {
        phaseRef.current -= 1
        beatCountRef.current++
        gateTimerRef.current = GATE_DURATION

        DIVS.forEach(d => {
          divCounts.current[d]++
          if (divCounts.current[d] >= d) {
            divCounts.current[d] = 0
            divTimers.current[d] = GATE_DURATION
          }
        })
      }

      setClockPulse(gateTimerRef.current > 0)

      DIVS.forEach(d => {
        const out = scalar(divTimers.current[d] > 0 ? 100 : 0)
        outRefs[d].current = out
        result[PORTS[d]] = out
      })

      return result
    },
  })

  return <ClockPanel bpm={bpm} running={running} clockPulse={clockPulse} enabled={enabled} onToggle={() => setEnabled(!enabled)} onBpmChange={setBpm} onRunningChange={setRunning} id={id} outRefs={outRefs} />
}
