/* Plan 89 § 4.1: the starter layouts' check. `node src/deck/layouts.check.mjs`.
 * 8 layouts, unique slugs, every layer inside the 1920 by 1080 stage, every colour the deck's ramp. */
import assert from 'node:assert/strict'
import { LAYOUTS } from './layouts.js'
import { SLIDE_W, SLIDE_H } from './slideDoc.js'

const RAMP = /^var\(--grey-(50|[1-9]00)\)$/
assert.equal(LAYOUTS.length, 8, '8 layouts')
assert.equal(new Set(LAYOUTS.map((l) => l.slug)).size, 8, 'unique slugs')
for (const { slug, doc } of LAYOUTS) {
  assert.match(doc.bg, RAMP, `${slug}: ground is a ramp token`)
  for (const l of doc.layers) {
    assert.ok(l.x >= 0 && l.y >= 0 && l.x + l.w <= SLIDE_W && l.y + l.h <= SLIDE_H, `${slug}: ${l.type} "${l.text ?? ''}" leaves the stage`)
    for (const c of [l.color, l.stroke].filter(Boolean)) assert.match(c, RAMP, `${slug}: ${c} is not a ramp token`)
  }
}
console.log(`layouts: ${LAYOUTS.length} layouts, ${LAYOUTS.reduce((n, l) => n + l.doc.layers.length, 0)} layers, all on the stage and the ramp`)
