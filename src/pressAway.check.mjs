// plan 90 3.7: which presses let go of the field in focus. node src/pressAway.check.mjs
import assert from 'node:assert/strict'
import { letsGo } from './editor/lib/pressAway.js'

/* the least of an element: what it matches, what holds it */
const el = (is = [], parent = null) => ({
  is, parent,
  matches(sel) { return this.is.some((k) => sel.includes(k)) },
  closest(sel) { for (let n = this; n; n = n.parent) if (n.matches(sel)) return n; return null },
  contains(o) { for (let n = o; n; n = n.parent) if (n === this) return true; return false },
})
const label = el(['label'])
const field = el(['input:not('], label)
const glyph = el([], label)
const canvas = el([])
const option = el(['[role=option]'], el(['[role=listbox]']))
const source = el(['textarea', 'textarea[data-source]'])

assert.equal(letsGo(field, canvas), true, 'a press on the canvas lets go')
assert.equal(letsGo(field, field), false, 'a press in the field keeps it')
assert.equal(letsGo(field, glyph), false, "a press on the field's own glyph keeps it")
assert.equal(letsGo(field, option), false, "a press in the field's list keeps it")
assert.equal(letsGo(source, canvas), false, "a document's text keeps its caret")
assert.equal(letsGo(canvas, field), false, 'nothing to let go of')
console.log('pressAway: ok')
