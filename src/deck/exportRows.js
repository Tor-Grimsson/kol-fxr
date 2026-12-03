/* EXPORT (plan 89 3.2, 2026-12-03): the project menu's Export rows for a deck, `[[label, run], ...]`, and the
   `.deck.json` both ways. The file is kol-deck's (DeckFile.jsx, 0.4.1): `{ kind: 'kol.deck', version: 1, name, exported,
   slides }`; Home's Open file reads it back through `deckFromFile` (files/portable.js). PNG of all slides is one download
   per slide: no zip library is a dependency here. File names are the deck's name, made safe. */
import { deckToPdfBlob, deckToPptxBlob, saveBlob, slideToPngBlob } from './slideExport.js'

export const DECK_FILE_KIND = 'kol.deck'
const KINDS = new Set([DECK_FILE_KIND, 'olina.deck'])
export const DECK_EXT = '.deck.json'

/* a deck's name as a file name: no path or reserved characters, spaces as dashes */
export const safeSlug = (name) => String(name ?? '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 80) || 'deck'
const nn = (i) => String(i + 1).padStart(2, '0')

/* the deck as its `.deck.json` text */
export const deckFileText = (deck) => JSON.stringify({ kind: DECK_FILE_KIND, version: 1, name: deck.name, exported: new Date().toISOString(), slides: deck.slides }, null, 2)

/* a parsed `.deck.json` → `{ name, slides }`, or a thrown Error; null when it is not a deck file at all */
export function deckFromFile(env, filename = '') {
  if (!env || !KINDS.has(env.kind)) return null
  if (!Array.isArray(env.slides) || !env.slides.every((s) => s?.doc && Array.isArray(s.doc.layers))) throw new Error('The file is a deck but its slides are malformed.')
  return { name: env.name || filename.replace(/\.deck\.json$|\.json$/i, '') || 'Untitled', slides: env.slides }
}

export function exportRows(deck, { active = 0 } = {}) {
  const slug = safeSlug(deck.name)
  const { slides } = deck
  return [
    ['Export PNG (this slide)', async () => saveBlob(await slideToPngBlob(slides[active].doc, 2), `${slug}-${nn(active)}.png`)],
    ['Export PNG (all slides)', async () => { for (let i = 0; i < slides.length; i += 1) saveBlob(await slideToPngBlob(slides[i].doc, 2), `${slug}-${nn(i)}.png`) }],
    ['Export PDF', async () => saveBlob(await deckToPdfBlob(slides), `${slug}.pdf`)],
    ['Export PPTX', async () => saveBlob(await deckToPptxBlob(slides, { title: deck.name }), `${slug}.pptx`)],
    ['Export deck file', async () => saveBlob(new Blob([deckFileText(deck)], { type: 'application/json' }), `${slug}${DECK_EXT}`)],
  ]
}
