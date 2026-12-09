/* THE INFO BOXES (plan 91 12.10, Glyphs' edit view): two rounded boxes side by side at the foot of the edit view, in
   the UI sans, never mono. The first: the glyph's name centred with its Unicode value at the right; under it the left
   side-bearing, the width in the middle and the right side-bearing. Glyphs' metric keys and kerning groups are not
   drawn: fxr's font stores neither. The second: the origin picker, X and Y of the selection's box at that origin,
   its width and height, the count of points and of points selected, and with two points picked the distance between
   them. Measured from his screenshot (2.25 px a point, 1 point to 1 px): the boxes 223 by 60 and 216 by 41, 2 apart,
   the second's foot on the first's, the figures 11 (Glyphs' cap 8.4: 11.6). They replace the mono cards.
   EDITABLE, AS GLYPHS' (audit 2026-12-03, 12.10): the glyph's own numbers live here, not in the right rail. Each value is
   KOL's Input `bare` (Glyphs' figures are text that takes a caret, no field drawn round them): L, W and R set the
   glyph's side-bearings and width (`numbers`, the screen's letterNums); X, Y, W and H move and size the selection (or the
   whole glyph) round the picked origin (`onBox`). */
import { useState } from 'react'
import { Input, OriginPicker } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'

const n = (v) => Math.round(v)
const BOX = 'pointer-events-auto rounded-[8px] bg-surface-secondary px-3 font-sans text-[11px] leading-4 font-normal text-surface-on-primary'
const Key = ({ children }) => <span className="text-(--kol-oq-48)">{children}</span>
/* a figure that takes a caret: the value commits on Enter or leaving, Escape puts it back (KOL's field commit) */
function Num({ value, onCommit, align = 'left', ...rest }) {
  const on = (t) => { const v = Number(String(t).replace(',', '.')); if (t !== '' && Number.isFinite(v)) onCommit(v) }
  return <Input variant="bare" value={String(n(value))} onCommit={on} minChars={2} disabled={!onCommit}
    inputClassName={`h-4 w-full min-w-0 rounded-[2px] hover:bg-(--kol-fg-04) focus:bg-ui-field ${align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : ''}`}
    className="w-full" {...rest} />
}

export function LetterBox({ name, unicode, lsb, width, rsb, numbers }) {
  return (
    <div className={`${BOX} grid h-[60px] w-[223px] grid-cols-3 content-center gap-x-1 gap-y-2`} data-info-box="letter">
      <span />
      <span className="truncate text-center text-[12px] font-[450]" data-v="name">{name}</span>
      <span className="text-right" data-v="code"><Key>{unicode}</Key></span>
      <span data-v="lsb"><Num value={lsb} onCommit={numbers?.setLsb} aria-label="Left side-bearing" data-letter-lsb /></span>
      <span data-v="width"><Num value={width} onCommit={numbers?.setWidth} align="center" aria-label="Width" data-letter-width /></span>
      <span data-v="rsb"><Num value={rsb} onCommit={numbers?.setRsb} align="right" aria-label="Right side-bearing" data-letter-rsb /></span>
    </div>
  )
}

/* box { x0, y0, x1, y1 } of the selection (or the glyph when nothing is selected); `points` all, `picked` selected,
   `contours` the paths (the one being drawn counted); `distance` between two picked points, else null; `onBox(next)`
   moves and sizes what the box holds to the box `next` */
export function SelectionBox({ box, points, picked, contours, distance, onBox }) {
  const [origin, setOrigin] = useState([0, 1])
  const x = box ? box.x0 + (box.x1 - box.x0) * origin[0] : 0
  const y = box ? box.y1 - (box.y1 - box.y0) * origin[1] : 0
  const w = box ? box.x1 - box.x0 : 0, h = box ? box.y1 - box.y0 : 0
  const set = box && onBox ? (k) => (v) => {
    /* the picked origin stays where it is while the width or the height changes; X and Y move the box */
    const ox = box.x0 + w * origin[0], oy = box.y1 - h * origin[1]
    const nw = k === 'w' ? Math.max(1, v) : w, nh = k === 'h' ? Math.max(1, v) : h
    const nx = k === 'x' ? v : ox, ny = k === 'y' ? v : oy
    const x0 = nx - nw * origin[0], y1 = ny + nh * origin[1]
    onBox({ x0, x1: x0 + nw, y0: y1 - nh, y1 })
  } : () => null
  return (
    <div className={`${BOX} flex h-[41px] min-w-[216px] items-center gap-3`} data-info-box="selection" data-contours={contours}>
      <OriginPicker value={origin} onChange={setOrigin} ariaLabel="Origin" size="xs" />
      <span className="flex w-12 flex-col"><span className="flex gap-1" data-v="x"><Key>X</Key><Num value={x} onCommit={set('x')} aria-label="X" data-box-x /></span>
        <span className="flex gap-1" data-v="y"><Key>Y</Key><Num value={y} onCommit={set('y')} aria-label="Y" data-box-y /></span></span>
      {/* Glyphs' two arrows for the width and the height (your icons: arrows-vertical, the width's turned a quarter) */}
      <span className="flex w-12 flex-col"><span className="flex items-center gap-1" data-v="w"><span className="rotate-90 text-(--kol-oq-48)"><IconLoader name="arrows-vertical" size={12} /></span><Num value={w} onCommit={set('w')} aria-label="Width of the selection" data-box-w /></span>
        <span className="flex items-center gap-1" data-v="h"><span className="text-(--kol-oq-48)"><IconLoader name="arrows-vertical" size={12} /></span><Num value={h} onCommit={set('h')} aria-label="Height of the selection" data-box-h /></span></span>
      {/* Glyphs' two marks: an open square the points, a filled one those selected */}
      <span className="ml-auto flex flex-col"><span className="flex items-center gap-1.5" title="Points"><span className="text-(--kol-oq-48)"><IconLoader name="square" size={10} /></span><span data-v="points" data-points={points}>{points}</span></span>
        <span className="flex items-center gap-1.5" title="Selected"><span className="m-px size-2 rounded-[2px] bg-(--kol-oq-48)" /><span data-v="picked">{picked}</span></span></span>
      {/* the distance between two picked points (it was the right rail's Distance) */}
      {distance != null && <span className="flex flex-col"><Key>Distance</Key><span data-v="distance" data-distance={distance}>{distance}</span></span>}
    </div>
  )
}
