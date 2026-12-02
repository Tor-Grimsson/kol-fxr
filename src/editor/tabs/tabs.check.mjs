// the one runnable check — `node src/editor/tabs/tabs.check.mjs` (plan 77 10.1): the tabs' moves
import assert from 'node:assert/strict'
import { addressOf, closeTab, HOME, reopenTab, stepTab, syncTo } from './tabs.js'

let s = { tabs: [], active: HOME, home: '/home', closed: [], views: {} }
/* four files of three kinds, opened from Home: Home and four tabs, in open order */
s = syncTo(s, '/editor', 'a'); s = syncTo(s, '/editor', null)
s = syncTo(s, '/labs', 'b'); s = syncTo(s, '/labs', null)
s = syncTo(s, '/write/c', null)
s = syncTo(s, '/editor', 'd'); s = syncTo(s, '/editor', null)
assert.deepEqual(s.tabs.map((t) => t.id), ['a', 'b', 'c', 'd'])
assert.equal(s.active, 'd', 'the screen without ?open= keeps the file it opened')
/* opening an open file lights its tab, adds none */
s = syncTo(s, '/labs', 'b')
assert.equal(s.tabs.length, 4); assert.equal(s.active, 'b')
/* a screen with no file, and Home, are the Home tab's */
assert.equal(syncTo(s, '/morph', null).active, HOME)
assert.equal(syncTo(s, '/library', null).home, '/library')
assert.equal(syncTo(s, '/settings', null), s, 'Settings opens over the screen')
/* closing the lit one lights its right neighbour, or its left at the end */
const c1 = closeTab(s, 'b')
assert.equal(c1.active, 'c'); assert.deepEqual(c1.tabs.map((t) => t.id), ['a', 'c', 'd'])
assert.equal(closeTab({ ...s, active: 'd' }, 'd').active, 'c')
assert.equal(closeTab({ ...s, tabs: [s.tabs[0]], active: 'a' }, 'a').active, HOME)
/* ⇧⌘T: back in its place, lit */
const r = reopenTab(c1)
assert.deepEqual(r.tabs.map((t) => t.id), ['a', 'b', 'c', 'd']); assert.equal(r.active, 'b'); assert.equal(r.closed.length, 0)
/* ⌃Tab round the ends, Home among them */
assert.equal(stepTab({ ...s, active: 'd' }, 1), HOME)
assert.equal(stepTab({ ...s, active: HOME }, -1), 'd')
/* a tab's address: ?open= for a screen that takes it, the id in the address for the rest */
assert.deepEqual(addressOf(s, 'a'), { hash: '#/editor', open: 'a' })
assert.deepEqual(addressOf(s, 'c'), { hash: '#/write/c', open: null })
assert.deepEqual(addressOf(s, HOME), { hash: '#/home', open: null })
console.log('tabs: open, close, reopen, step and address hold')
