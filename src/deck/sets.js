/* SETS (plan 91 10.2, 10.3, 2026-12-03): what New slide's window offers. A set is a run of slides `{ id, name, slides:
   [{ slug?, name, doc }] }`. Three groups:
   - Basic, shipped: Light slides and Dark slides, each the eight layouts of ./layouts.js (cover, section, text, two
     columns, image, quote, end, blank); Dark is the layouts as drawn, Light the same with the ramp turned over.
   - his own: a deck saved as a set ("Save as a set", Figma's Publish template) is a deck file flagged `set`, stored and
     synced as every deck is (./deckFiles.js saveDeck); `userSets` reads them back.
   - Recents: the ids of the sets last picked from, newest first, in this browser's localStorage. */
import { LAYOUTS } from './layouts.js'
import { setFiles } from './deckFiles.js'

const RAMP = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900']
/* var(--grey-N) to its mirror on the ramp (50 and 900, 100 and 800, ...), any other colour as it is */
const flip = (c) => (typeof c === 'string' ? c.replace(/var\(--grey-(\d+)\)/g, (m, n) => (RAMP.includes(n) ? `var(--grey-${RAMP[RAMP.length - 1 - RAMP.indexOf(n)]})` : m)) : c)
const light = (doc) => ({ ...doc, bg: flip(doc.bg), layers: doc.layers.map((l) => ({ ...l, ...(l.color ? { color: flip(l.color) } : {}), ...(l.stroke ? { stroke: flip(l.stroke) } : {}) })) })

const run = (map) => LAYOUTS.map((l) => ({ slug: l.slug, name: l.name, doc: map(l.doc) }))
export const BASIC = [
  { id: 'basic-light', name: 'Light slides', slides: run(light) },
  { id: 'basic-dark', name: 'Dark slides', slides: run((d) => d) },
]
/* the set a deck adds from when it names none: the layouts as drawn, as the plus added before sets */
export const DEFAULT_SET = 'basic-dark'

/* his own sets, from the library */
export const userSets = () => setFiles().map((f) => ({ id: f.id, name: f.name || 'Untitled', slides: f.deck.slides.map((s, i) => ({ name: s.name || `Slide ${i + 1}`, doc: s.doc })) }))
export const findSet = (id) => [...BASIC, ...userSets()].find((s) => s.id === id)

/* the slide the plus adds from a set: its blank, else its last slide */
export const plusSlide = (set) => set.slides.find((s) => s.slug === 'blank') ?? set.slides[set.slides.length - 1]

/* RECENTS */
const KEY = 'fxr:deck-recent-sets'
export const recentIds = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] } }
export const touchRecent = (id) => { try { localStorage.setItem(KEY, JSON.stringify([id, ...recentIds().filter((x) => x !== id)].slice(0, 4))) } catch { /* no storage: no recents */ } }
