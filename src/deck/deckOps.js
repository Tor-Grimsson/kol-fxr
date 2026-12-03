/* THE DECK'S OWN EDITS (plan 89 W2, 2026-12-03): what the screen does to a deck beyond one slide's layers (those are
   ./layerOps.js). Pure, so ./deckOps.check.mjs runs them in node.
   A slide entry is `{ id, doc, name?, notes?, section? }`: `name` the slide's own (Design's Slide), `notes` its presenter
   notes (2.4), `section` the name of a section that STARTS at this slide and holds every slide after it up to the next
   one (2.1; the smallest model: a flag that travels with its slide). The deck carries `fonts`, its two voices
   `{ sans, mono }` (Template style: a text layer whose `font` is the voice's family is in that voice). */
import { clone, newId, resolveColor } from './slideDoc.js'

export const DEFAULT_FONTS = { sans: 'sans', mono: 'mono' }
export const fontsOf = (deck) => ({ ...DEFAULT_FONTS, ...deck.fonts })

/* a slide from a layout, placed after slide `at` */
export function addSlide(slides, at, layout) {
  const next = [...slides]
  next.splice(at + 1, 0, { id: newId('slide'), doc: clone(layout.doc) })
  return next
}
export function removeSlide(slides, at) {
  return slides.filter((_, i) => i !== at)
}
/* one slide moved from `from` to `to`; its section flag goes with it */
export function moveSlide(slides, from, to) {
  if (from === to) return slides
  const next = [...slides]
  const [s] = next.splice(from, 1)
  next.splice(to, 0, s)
  return next
}
export const patchSlide = (slides, at, patch) => slides.map((s, i) => (i === at ? { ...s, ...patch } : s))

/* the rail's rows: a section's head before the slide that starts it, then the slides, those under a folded section
   left out. `folded` is a Set of slide ids whose section is folded */
export function railRows(slides, folded) {
  const rows = []
  let hidden = false
  slides.forEach((s, i) => {
    if (s.section != null) {
      hidden = folded.has(s.id)
      rows.push({ kind: 'section', id: s.id, name: s.section, at: i, folded: hidden })
    }
    if (!hidden) rows.push({ kind: 'slide', id: s.id, at: i })
  })
  return rows
}

/* TEMPLATE STYLE'S FONTS: the voice `which` becomes `family`, and every text layer in that voice follows it */
export function setDeckFont(deck, which, family) {
  const fonts = fontsOf(deck)
  const was = fonts[which]
  if (was === family) return deck
  const slides = deck.slides.map((s) => ({
    ...s,
    doc: { ...s.doc, layers: s.doc.layers.map((l) => (l.type === 'text' && (l.font ?? 'sans') === was ? { ...l, font: family } : l)) },
  }))
  return { ...deck, fonts: { ...fonts, [which]: family }, slides }
}

/* THE COLOURS: every colour a set of layers uses (fill, text and stroke), as hex, first seen first */
const hexOf = (c) => { const h = resolveColor(c); return typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h) ? h.toUpperCase() : null }
export function colorsOf(layers) {
  const out = []
  for (const l of layers) for (const c of [l.color, l.stroke]) { const h = hexOf(c); if (h && !out.includes(h)) out.push(h) }
  return out
}
/* every colour equal to `from` (as hex) on these layers becomes `to` */
const swap = (l, from, to) => {
  const next = { ...l }
  for (const k of ['color', 'stroke']) if (hexOf(l[k]) === from) next[k] = to
  return next
}
/* SELECTION COLOURS: on the picked layers only */
export const recolorLayers = (doc, ids, from, to) => ({ ...doc, layers: doc.layers.map((l) => (ids.includes(l.id) ? swap(l, from, to) : l)) })

/* TEMPLATE STYLE'S COLOURS: every colour the deck's layers and solid grounds use, and a change through the whole deck */
export function deckColors(deck) {
  const out = colorsOf(deck.slides.flatMap((s) => s.doc.layers))
  for (const s of deck.slides) { const b = bgOf(s.doc.bg); for (const c of b.colors) { const h = hexOf(c); if (h && !out.includes(h)) out.push(h) } }
  return out
}
export function recolorDeck(deck, from, to) {
  return {
    ...deck,
    slides: deck.slides.map((s) => {
      const b = bgOf(s.doc.bg)
      const bg = b.colors.some((c) => hexOf(c) === from) ? bgString({ ...b, colors: b.colors.map((c) => (hexOf(c) === from ? to : c)) }) : s.doc.bg
      return { ...s, doc: { ...s.doc, bg, layers: s.doc.layers.map((l) => swap(l, from, to)) } }
    }),
  }
}

/* THE BACKGROUND (2.3): a slide's `bg` stays one CSS background, so the renderer, the thumbnails and Present draw it as
   they are. Three kinds: solid (a colour), gradient (two colours, top to bottom), image (a picture covering the slide,
   a colour behind it) */
const GRADIENT = /^linear-gradient\(180deg, (.+), (.+)\)$/
const IMAGE = /^url\("(.+)"\) center \/ cover no-repeat, (.+)$/
export function bgOf(bg = '') {
  let m = GRADIENT.exec(bg)
  if (m) return { kind: 'gradient', colors: [m[1], m[2]] }
  m = IMAGE.exec(bg)
  if (m) return { kind: 'image', src: m[1], colors: [m[2]] }
  return { kind: 'solid', colors: [bg] }
}
export function bgString({ kind, colors, src }) {
  if (kind === 'gradient') return `linear-gradient(180deg, ${colors[0]}, ${colors[1] ?? colors[0]})`
  if (kind === 'image' && src) return `url("${src}") center / cover no-repeat, ${colors[0]}`
  return colors[0]
}
/* a kind picked: the colours carried over, an image's picture kept when it has one */
export function bgKind(bg, kind, src) {
  const b = bgOf(bg)
  return bgString({ kind, colors: kind === 'gradient' ? [b.colors[0], b.colors[1] ?? b.colors[0]] : [b.colors[0]], src: src ?? b.src })
}
