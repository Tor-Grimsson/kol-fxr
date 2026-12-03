/* Plan 89 § 4.1: fxr's starter layouts, a PROPOSAL waiting on his word. Eight slide documents in kol-deck's
 * format (`{ bg, layers }` on the 1920 by 1080 stage), none of kol-deck's client set and no client words.
 *
 * THE GRID. One margin, 96, on all four edges: the content box is x 96 to 1824, y 96 to 984. Twelve columns of
 * 100 with 48 gutters (column i starts at 96 + i * 148); half the box is 6 columns, 840 wide, the second half
 * starts at 984. The header row sits on the top margin (y 96), the footer row on the bottom one (y 968, 16 tall,
 * ends at 984); the body runs from 192 to 888, one 96 step inside both.
 *
 * THE TYPE is the deck's two voices, so the theme's families draw it (fxr: Inter and JetBrains Mono): DISPLAY
 * (sans, upper, tight) for titles, CHROME (mono, upper, small) for the header and footer rows, and plain sans
 * for body and quote. THE COLOURS are the deck's ramp only: ground grey-900, titles grey-50, body grey-200,
 * secondary grey-300, chrome grey-400. */
import { text, image, CHROME, DISPLAY, ROLE } from './slideDoc.js'

const G = (n) => `var(--grey-${n})`
const BG = G(900)
const M = 96
const W = 1920 - 2 * M          /* 1728, the content box */
const HALF = 840                /* 6 columns */
const COL2 = M + HALF + 48      /* 984 */
const WIDE = 1136               /* 8 columns */
const FOOT_Y = 1080 - M - 16    /* 968 */

const header = (t) => [text({ ...CHROME, text: t, x: M, y: M, w: HALF, h: 16 })]
const footer = () => [
  text({ ...CHROME, role: ROLE.NAME, text: 'Deck name', x: M, y: FOOT_Y, w: HALF, h: 16 }),
  text({ ...CHROME, role: ROLE.NUMBER, text: '01', x: COL2, y: FOOT_Y, w: HALF, h: 16, align: 'right' }),
]
const title = (t, y = 192) => text({ ...DISPLAY, text: t, x: M, y, w: W, h: 81, size: 96 })
const BODY = { font: 'sans', size: 32, weight: 400, tracking: '0', lineHeight: 1.4, case: 'none', color: G(200) }
const BODY_TEXT = 'Body text. A paragraph or two that carries the point of the slide, set in the deck\'s sans at a size that reads from the back of the room.'

export const LAYOUTS = [
  { slug: 'cover', name: 'Cover', doc: { bg: BG, layers: [
    text({ ...CHROME, role: ROLE.NAME, text: 'Deck name', x: M, y: M, w: HALF, h: 16 }),
    text({ ...CHROME, role: ROLE.DATE, text: 'Date', x: COL2, y: M, w: HALF, h: 16, align: 'right' }),
    text({ ...DISPLAY, text: 'Title', x: M, y: 600, w: W, h: 202, size: 240 }),
    text({ ...BODY, text: 'Subtitle', x: M, y: 840, w: WIDE, h: 48, size: 40, color: G(300), lineHeight: 1.2 }),
  ] } },

  { slug: 'section', name: 'Section', doc: { bg: BG, layers: [
    text({ ...CHROME, text: '01', x: M, y: 400, w: HALF, h: 16 }),
    text({ ...DISPLAY, text: 'Section', x: M, y: 448, w: W, h: 168, size: 200 }),
    ...footer(),
  ] } },

  { slug: 'text', name: 'Text', doc: { bg: BG, layers: [
    ...header('Section'),
    title('Title'),
    text({ ...BODY, text: BODY_TEXT, x: M, y: 336, w: WIDE, h: 552 }),
    ...footer(),
  ] } },

  { slug: 'two-columns', name: 'Two columns', doc: { bg: BG, layers: [
    ...header('Section'),
    title('Title'),
    text({ ...BODY, text: 'Heading', x: M, y: 336, w: HALF, h: 48, size: 40, weight: 600, lineHeight: 1.2, color: G(50) }),
    text({ ...BODY, text: BODY_TEXT, x: M, y: 408, w: HALF, h: 480 }),
    text({ ...BODY, text: 'Heading', x: COL2, y: 336, w: HALF, h: 48, size: 40, weight: 600, lineHeight: 1.2, color: G(50) }),
    text({ ...BODY, text: BODY_TEXT, x: COL2, y: 408, w: HALF, h: 480 }),
    ...footer(),
  ] } },

  { slug: 'image', name: 'Image', doc: { bg: BG, layers: [
    ...header('Caption'),
    image({ src: '', x: M, y: 192, w: W, h: 696 }),
    ...footer(),
  ] } },

  { slug: 'quote', name: 'Quote', doc: { bg: BG, layers: [
    ...header('Section'),
    text({ ...BODY, text: 'A short quote that says one thing well, set large enough to hold the room.', x: M, y: 288, w: 1432, h: 384, size: 88, lineHeight: 1.1, tracking: '-0.02em', valign: 'end', color: G(50) }),
    text({ ...CHROME, text: 'Name, role', x: M, y: 720, w: HALF, h: 16, color: G(300) }),
    ...footer(),
  ] } },

  { slug: 'end', name: 'End', doc: { bg: BG, layers: [
    text({ ...DISPLAY, text: 'Thank you', x: M, y: 600, w: W, h: 202, size: 240 }),
    text({ ...BODY, text: 'Contact', x: M, y: 840, w: WIDE, h: 48, size: 40, color: G(300), lineHeight: 1.2 }),
    ...footer(),
  ] } },

  { slug: 'blank', name: 'Blank', doc: { bg: BG, layers: [] } },
]
