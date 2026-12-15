// AttenuatorModule — 4-channel attenuverter with cascading outputs
// 26HP 1U. UNI/-/+ toggle per channel, normalled cascade between outputs.

import { useState, useRef } from 'react'
import { useModuleEnabled } from '../../hooks/useModuleEnabled.js'
import { useModule } from '../../hooks/useModuleRegistry.jsx'
import { scalar, readScalar } from '../../hooks/signals'
import Module from '../utility/Module'
import { useConnectedPorts } from '../../hooks/usePatchRouting.jsx'
import { ModuleAttenuator } from '@kolkrabbi/kol-hardware'
import { KIT } from './kit'

function AttenPanel({ enabled, onToggle, ...face }) {
  return (
    <Module label="Atten" enabled={enabled} onToggle={onToggle} u={1}>
      <ModuleAttenuator {...face} {...KIT} />
    </Module>
  )
}

const NOOP = () => {}
const NULL_REF = { current: null }
const NULL_REFS = { a: NULL_REF, b: NULL_REF, c: NULL_REF, d: NULL_REF }
const NO_CONNS = { a: false, b: false, c: false, d: false }

export default function AttenuatorModule({ id = 'atten1', init, preview }) {
  if (preview) return <AttenPanel levels={[0,0,0,0]} modes={[false,false,false,false]} enabled={false} onToggle={NOOP} onLevelChange={NOOP} onModeChange={NOOP} id={id} inConns={NO_CONNS} inRefs={NULL_REFS} outRefs={NULL_REFS} />

  const [levels, setLevels] = useState(init?.levels ?? [0, 0, 0, 0])
  const [modes, setModes] = useState(init?.modes ?? [false, false, false, false]) // false = uni, true = bipolar
  const [enabled, setEnabled] = useModuleEnabled()
  const cp = useConnectedPorts(id)

  const enabledRef = useRef(true)
  const levelsRef = useRef([0, 0, 0, 0])
  const modesRef = useRef([false, false, false, false])
  const inRefsObj = { a: useRef(null), b: useRef(null), c: useRef(null), d: useRef(null) }
  const outRefsObj = { a: useRef(null), b: useRef(null), c: useRef(null), d: useRef(null) }

  enabledRef.current = enabled
  levelsRef.current = levels
  modesRef.current = modes

  const inConns = {
    a: cp.has('a'),
    b: cp.has('b'),
    c: cp.has('c'),
    d: cp.has('d'),
  }
  const saveStateRef = useRef({})
  saveStateRef.current = { levels, modes }

  useModule({
    id,
    stateRef: saveStateRef,
    inputs: { a: { type: 'scalar' }, b: { type: 'scalar' }, c: { type: 'scalar' }, d: { type: 'scalar' } },
    outputs: { a: { type: 'scalar' }, b: { type: 'scalar' }, c: { type: 'scalar' }, d: { type: 'scalar' } },
    process: (inputs) => {
      if (!enabledRef.current) {
        outRefsObj.a.current = null; outRefsObj.b.current = null
        outRefsObj.c.current = null; outRefsObj.d.current = null
        return { a: null, b: null, c: null, d: null }
      }

      const chs = ['a', 'b', 'c', 'd']
      const results = {}
      let prevOut = 100 // first channel: normalled to max rail

      for (let i = 0; i < 4; i++) {
        const ch = chs[i]
        inRefsObj[ch].current = inputs[ch]
        // Daisy-chain normal: patched input wins; else inherit previous channel's output
        const input = inputs[ch] ? readScalar(inputs[ch]) : prevOut
        const lvl = levelsRef.current[i] / 100
        const bipolar = modesRef.current[i]
        const scaled = bipolar ? input * (lvl * 2 - 1) : input * lvl

        const out = scalar(scaled)
        outRefsObj[ch].current = out
        results[ch] = out
        prevOut = scaled
      }

      return results
    },
  })

  const handleLevelChange = (i, v) => setLevels(prev => { const next = [...prev]; next[i] = v; return next })
  const handleModeChange = (i, v) => setModes(prev => { const next = [...prev]; next[i] = v; return next })

  return <AttenPanel levels={levels} modes={modes} enabled={enabled} onToggle={() => setEnabled(!enabled)} onLevelChange={handleLevelChange} onModeChange={handleModeChange} id={id} inConns={inConns} inRefs={inRefsObj} outRefs={outRefsObj} />
}
