/* THE DECK'S TEXT, SHAPES AND INSERTS (plan 91 10.4, 2026-12-03, his words on Figma Slides' icon column: "look you get
   TEXT SHAPEs and INSERT in the switcher rail"): the panel the switcher's button puts in the left rail in place of the
   slides. Text: the deck's text styles; Shapes: the shapes a slide holds (a rule, drawn as a line or a box); Inserts:
   everything that can be placed, those two and a picture. A press places the thing at the slide's centre; a drag drops it
   where it lands on the slide (`application/x-deck-insert`, DeckScreen's stage). The rows are the File screen's
   (editor/ui/RailInserts.jsx): KOL's TreeRow list, 24 high, 8 apart, 8 in, the name at 400. */
import { TreeRow } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { CHROME, DISPLAY, rule, text } from './slideDoc.js'

const G = (n) => `var(--grey-${n})`
/* each maker puts its layer's middle on (x, y), in slide px */
const mid = (l, x, y) => ({ ...l, x: Math.round(x - l.w / 2), y: Math.round(y - l.h / 2) })
export const TEXT_STYLES = [
  { id: 'title', icon: 'heading', label: 'Title', make: (x, y) => mid(text({ ...DISPLAY, text: 'Title', w: 1200, h: 81, size: 96 }), x, y) },
  { id: 'heading', icon: 'heading-2', label: 'Heading', make: (x, y) => mid(text({ font: 'sans', size: 40, weight: 600, tracking: '0', lineHeight: 1.2, case: 'none', color: G(50), text: 'Heading', w: 840, h: 48 }), x, y) },
  { id: 'body', icon: 'pilcrow', label: 'Body', make: (x, y) => mid(text({ font: 'sans', size: 32, weight: 400, tracking: '0', lineHeight: 1.4, case: 'none', color: G(200), text: 'Body text', w: 840, h: 45 }), x, y) },
  { id: 'caption', icon: 'letter-text', label: 'Caption', make: (x, y) => mid(text({ ...CHROME, text: 'Caption', w: 400, h: 16 }), x, y) },
]
export const SHAPES = [
  { id: 'line', icon: 'line', label: 'Line', make: (x, y) => mid(rule({ w: 400, h: 1, color: G(500) }), x, y) },
  { id: 'box', icon: 'square', label: 'Box', make: (x, y) => mid(rule({ w: 400, h: 240, color: G(700) }), x, y) },
]
export const IMAGE = { id: 'image', icon: 'image', label: 'Image' }
export const INSERTS = [...TEXT_STYLES, ...SHAPES, IMAGE]

const PANEL = { text: ['Text', [TEXT_STYLES]], shapes: ['Shapes', [SHAPES]], inserts: ['Inserts', [TEXT_STYLES, SHAPES, [IMAGE]]] }

/* which: 'text' | 'shapes' | 'inserts'; onPlace(item) places it at the slide's centre */
export default function RailDeckInserts({ which, onPlace }) {
  const [label, groups] = PANEL[which]
  return (
    <LabeledControlSection variant="kolbox" label={label}>
      <div className="-mr-2 -ml-4 flex flex-col gap-4 px-2 pt-1" data-rail-inserts={which}>
        {groups.map((g) => (
          <div key={g[0].id} className="flex flex-col gap-2" data-inserts-group>
            {g.map((r) => (
              <TreeRow list key={r.id} icon={r.icon} label={r.label} onClick={() => onPlace(r)} data-insert={r.id}
                draggable onDragStart={(e) => { e.dataTransfer.setData('application/x-deck-insert', r.id); e.dataTransfer.effectAllowed = 'copy' }}
                className="h-6! [--kol-tree-row-title-weight:var(--kol-ui-list-row-weight)]" />
            ))}
          </div>
        ))}
      </div>
    </LabeledControlSection>
  )
}
