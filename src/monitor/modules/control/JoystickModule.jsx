// JoystickModule — XY pad controller
// 8HP 1U. Draggable point on a square pad, outputs X and Y as scalars.
// The face is KOL's `ModuleJoystick` (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); the engine, state and
// wiring are this repo's.

import { useState, useRef, useCallback } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar } from '../../hooks/signals'
import Module from '../utility/Module'
import JackSocket from '../utility/JackSocket'
import { ModuleJoystick } from '@kolkrabbi/kol-hardware'

function JoystickPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Joystick" enabled={enabled} onToggle={onToggle} u={1}>
      <ModuleJoystick jack={JackSocket} {...face} />
    </Module>
  )
}

export default function JoystickModule({ id = 'joy1', init, preview }) {
  if (preview) return <JoystickPanel x={50} y={50} z={50} snap={false} enabled={false} onToggle={() => {}} onMove={() => {}} onZChange={() => {}} onSnapChange={() => {}} id={id} xOutRef={{ current: null }} yOutRef={{ current: null }} zOutRef={{ current: null }} />

  const [x, setX] = useState(init?.x ?? 50)
  const [y, setY] = useState(init?.y ?? 50)
  const [z, setZ] = useState(init?.z ?? 50)
  const [snap, setSnap] = useState(init?.snap ?? true)
  const [enabled, setEnabled] = useModuleEnabled()

  const xRef = useRef(50)
  const yRef = useRef(50)
  const zRef = useRef(50)
  const xOutRef = useRef(null)
  const yOutRef = useRef(null)
  const zOutRef = useRef(null)

  xRef.current = x
  yRef.current = y
  zRef.current = z

  const handleMove = useCallback((nx, ny) => { setX(nx); setY(ny) }, [])

  const saveStateRef = useRef({})
  saveStateRef.current = { x, y, z, snap }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: {},
    outputs: { x: { type: 'scalar' }, y: { type: 'scalar' }, z: { type: 'scalar' } },
    process: () => {
      if (!enabled) { xOutRef.current = null; yOutRef.current = null; zOutRef.current = null; return { x: null, y: null, z: null } }
      // Bipolar: center (50 internal) = 0; range -100..+100. Y inverts screen coord so up is positive.
      const xOut = scalar((xRef.current - 50) * 2)
      const yOut = scalar((50 - yRef.current) * 2)
      const zOut = scalar((zRef.current - 50) * 2)
      xOutRef.current = xOut
      yOutRef.current = yOut
      zOutRef.current = zOut
      return { x: xOut, y: yOut, z: zOut }
    },
  })

  return <JoystickPanel x={x} y={y} z={z} snap={snap} enabled={enabled} onToggle={() => setEnabled(!enabled)} onMove={handleMove} onZChange={setZ} onSnapChange={setSnap} id={id} xOutRef={xOutRef} yOutRef={yOutRef} zOutRef={zOutRef} />
}
