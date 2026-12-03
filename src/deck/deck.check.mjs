/* plan 89 1.1: a deck of 3 slides goes out as PPTX, SVG and `.deck.json`, and the JSON reads back to the same deck.
   PNG and PDF rasterise through a canvas, which node has none of: they are proved in a browser (the plan's Results line).
   node src/deck/deck.check.mjs */
import assert from 'node:assert/strict'
import { BLANK_LAYOUT, CHROME, DISPLAY, SLIDE_H, SLIDE_W, clone, image, newId, rule, text } from './slideDoc.js'
import { deckToPptxBlob, slideToSvg } from './slideExport.js'
import { alignLayers, duplicateSlide } from './layerOps.js'
import { deckFileText, deckFromFile, exportRows, safeSlug } from './exportRows.js'

const slide = (doc) => ({ id: newId('slide'), doc })
const deck = {
  slides: [
    slide({ bg: 'var(--grey-900)', layers: [text({ ...DISPLAY, text: 'Title', x: 120, y: 400, w: 1680, h: 240, size: 220 }), text({ ...CHROME, text: 'Section', x: 120, y: 120, w: 600, h: 24 })] }),
    slide({ bg: 'var(--grey-50)', layers: [rule({ x: 120, y: 540, w: 1680, h: 2, color: 'var(--grey-400)' }), text({ text: 'Line one\nLine two', x: 120, y: 600, w: 1680, h: 200, size: 64, color: 'var(--grey-900)' })] }),
    slide(clone(BLANK_LAYOUT.doc)),
  ],
}
deck.slides[1].doc.layers.push(image({ src: '', x: 0, y: 0, w: 100, h: 100 }))

/* .deck.json: written and read back, the same deck */
const json = JSON.stringify(deck)
assert.deepEqual(JSON.parse(json), deck, 'the .deck.json did not read back to the same deck')

/* SVG: one per slide, the stage's size, the upper-case layer upper-cased in the string */
const svgs = deck.slides.map((s) => slideToSvg(s.doc))
for (const svg of svgs) assert.ok(svg.startsWith('<svg') && svg.includes(`viewBox="0 0 ${SLIDE_W} ${SLIDE_H}"`), 'a slide did not draw as SVG')
assert.ok(svgs[0].includes('>TITLE<'), 'the upper-case layer kept its case')

/* PPTX: a zip with one slide part per slide (the central directory names each part in the clear) */
const blob = await deckToPptxBlob(deck.slides, { title: 'Check' })
const bytes = Buffer.from(await blob.arrayBuffer())
assert.equal(bytes.subarray(0, 2).toString(), 'PK', 'the PPTX is not a zip')
const parts = new Set(bytes.toString('latin1').match(/ppt\/slides\/slide\d+\.xml/g))
assert.equal(parts.size, 3, `the PPTX holds ${parts.size} slides`)

/* the layer ops stay pure */
const moved = alignLayers(deck.slides[0].doc, [deck.slides[0].doc.layers[1].id], 'h', 'center')
assert.equal(moved.layers[1].x, (SLIDE_W - 600) / 2)
assert.equal(deck.slides[0].doc.layers[1].x, 120, 'align changed its input')
assert.equal(duplicateSlide(deck.slides, 0).length, 4)

/* plan 89 3.2: the Export rows, and the `.deck.json` Export writes read back by Open file's parser to the same deck */
const named = { id: 'deck-x', name: 'Q4 / review: draft', slides: deck.slides }
assert.deepEqual(exportRows(named).map(([l]) => l), ['Export PNG (this slide)', 'Export PNG (all slides)', 'Export PDF', 'Export PPTX', 'Export deck file'])
assert.equal(safeSlug(named.name), 'Q4-review-draft')
const back = deckFromFile(JSON.parse(deckFileText(named)), 'x.deck.json')
assert.deepEqual(back, { name: named.name, slides: deck.slides }, 'the .deck.json did not open as the same deck')
assert.equal(deckFromFile({ page: 'kol-design-editor' }), null, 'a KOL file read as a deck')
assert.throws(() => deckFromFile({ kind: 'kol.deck', slides: [{}] }), /malformed/)

console.log(`deck: 3 slides, .deck.json round-trips, ${svgs.length} SVGs, PPTX of ${parts.size} slides (${bytes.length} bytes)`)
