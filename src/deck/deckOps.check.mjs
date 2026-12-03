/* plan 89 W2: the deck's own edits (deckOps.js). node src/deck/deckOps.check.mjs */
import assert from 'node:assert/strict'
import { text, rule, newId } from './slideDoc.js'
import { LAYOUTS } from './layouts.js'
import { addSlide, moveSlide, railRows, setDeckFont, colorsOf, recolorLayers, recolorDeck, deckColors, bgOf, bgString, bgKind } from './deckOps.js'

const s = (n, extra = {}) => ({ id: `s${n}`, doc: { bg: 'var(--grey-900)', layers: [] }, ...extra })
const slides = [s(1), s(2), s(3, { section: 'Two' }), s(4), s(5)]

/* New slide lands after the slide on screen */
assert.equal(addSlide(slides, 1, LAYOUTS[0]).length, 6)
assert.equal(addSlide(slides, 1, LAYOUTS[0])[2].doc.layers.length, LAYOUTS[0].doc.layers.length)
/* slide 3 to 1: the numbers follow the order */
assert.deepEqual(moveSlide(slides, 2, 0).map((x) => x.id), ['s3', 's1', 's2', 's4', 's5'])
/* a section's head, and its slides gone while it is folded */
assert.deepEqual(railRows(slides, new Set()).map((r) => r.kind), ['slide', 'slide', 'section', 'slide', 'slide', 'slide'])
assert.deepEqual(railRows(slides, new Set(['s3'])).map((r) => r.id), ['s1', 's2', 's3'])

/* Template style's font: every text layer in the voice follows it, the other voice stays */
const a = text({ text: 'a', font: 'sans', x: 0, y: 0, w: 1, h: 1 }), b = text({ text: 'b', font: 'mono', x: 0, y: 0, w: 1, h: 1 })
const deck = { id: 'd', name: 'D', slides: [{ id: newId('slide'), doc: { bg: 'var(--grey-900)', layers: [a, b] } }] }
const f = setDeckFont(deck, 'sans', 'Fraunces')
assert.deepEqual(f.slides[0].doc.layers.map((l) => l.font), ['Fraunces', 'mono'])
assert.equal(setDeckFont(f, 'sans', 'Inter').slides[0].doc.layers[0].font, 'Inter')

/* Selection colours: a change reaches every picked layer with that colour, no other */
const r1 = rule({ x: 0, y: 0, w: 1, h: 1, color: 'var(--grey-500)' }), r2 = rule({ x: 0, y: 0, w: 1, h: 1, color: 'var(--grey-500)' }), r3 = rule({ x: 0, y: 0, w: 1, h: 1, color: 'var(--grey-500)' })
const doc = { bg: '#000000', layers: [r1, r2, r3] }
assert.deepEqual(colorsOf([r1, r2]), ['#363639'])
const re = recolorLayers(doc, [r1.id, r2.id], '#363639', '#FF0000')
assert.deepEqual(re.layers.map((l) => l.color), ['#FF0000', '#FF0000', 'var(--grey-500)'])

/* the background's three kinds read back as written */
const g = bgString({ kind: 'gradient', colors: ['#111111', '#222222'] })
assert.deepEqual(bgOf(g), { kind: 'gradient', colors: ['#111111', '#222222'] })
assert.deepEqual(bgOf(bgString({ kind: 'image', src: 'data:image/png;base64,AA', colors: ['#000000'] })), { kind: 'image', src: 'data:image/png;base64,AA', colors: ['#000000'] })
assert.equal(bgKind('#123456', 'gradient'), 'linear-gradient(180deg, #123456, #123456)')
assert.equal(bgKind(g, 'solid'), '#111111')
/* the deck's colours and a change through the whole deck, grounds included */
const d2 = { ...deck, slides: [{ id: 'x', doc: { bg: g, layers: [r3] } }] }
assert.deepEqual(deckColors(d2), ['#363639', '#111111', '#222222'])
assert.equal(recolorDeck(d2, '#111111', '#ABCDEF').slides[0].doc.bg, 'linear-gradient(180deg, #ABCDEF, #222222)')

console.log('deckOps: add, move, sections, fonts, colours and backgrounds hold')
