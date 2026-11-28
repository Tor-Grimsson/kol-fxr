// node src/monitor/hooks/rackChanged.check.mjs: the rack's changed signal fires on a real change and only then
import assert from 'node:assert/strict'
import { onRackChange, watchRef, shallowSame } from './rackChanged.js'

let n = 0
const off = onRackChange(() => { n++ })

const state = { current: { rate: 10, shape: 'sin', steps: [1, 2] } }
watchRef(state)
watchRef(state) // twice is once
const steps = state.current.steps
for (let i = 0; i < 100; i++) state.current = { rate: 10, shape: 'sin', steps } // re-renders: same values
assert.equal(n, 0, 'a re-render with the same values is no change')
state.current = { rate: 11, shape: 'sin', steps }
assert.equal(n, 1, 'a knob write is one change')
state.current = { rate: 11, shape: 'sin', steps: [1, 2] }
assert.equal(n, 2, 'a new steps array is a change')
assert.equal(state.current.rate, 11, 'the ref still reads')

const on = { current: false }
watchRef(on)
on.current = false; assert.equal(n, 2)
on.current = true; assert.equal(n, 3, 'power on is a change')

assert.equal(shallowSame(5, 6), false)
assert.equal(shallowSame(NaN, NaN), true)
assert.equal(shallowSame({ a: 1 }, { a: 1, b: 2 }), false)
off()
on.current = false
assert.equal(n, 3, 'no listener, nothing heard')
console.log('rackChanged: ok')
