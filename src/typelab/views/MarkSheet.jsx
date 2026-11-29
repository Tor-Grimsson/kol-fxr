/* Every estimated mark at once (plan 14, 5.3): each drawn in the project's design between the x-height and the
 * baseline lines, beside the letter it was read from, so the set can be judged as a set. A press opens the mark
 * in the Editor.
 * fxr (plan 69 1.1): a group's head in the rail's section-head type; a tile is fxr's file card's line, radius, name and
 * meta type (FileCard, the Library's grid), with no fill at rest and the hover fill. */

import { contourToD } from '../engine/index.js'

export default function MarkSheet({ marks, glyphOf, metrics, taken, onPick }) {
  const { ascender, descender, xHeight, capHeight } = metrics
  const top = ascender + 60, bot = descender - 60, h = top - bot
  const groups = [...new Set(marks.map((m) => m.group))]
  return (
    <div className="absolute inset-0 overflow-y-auto" data-mark-sheet>
      {groups.map((g) => (
        <section key={g} className="mb-6">
          <h3 className="mb-2 text-section text-text">{g}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2">
            {marks.filter((m) => m.group === g).map((m) => {
              /* an accented letter is its own picture; a mark or a figure stands beside the letter it was read from */
              const src = m.group === 'Accented' ? null : glyphOf(m.from)
              const gap = 60
              const w = (src ? src.advance + gap : 0) + m.advance
              const x0 = src ? src.advance + gap : 0
              return (
                <button key={m.name} type="button" onClick={() => onPick(m.char)} data-mark={m.name} data-taken={taken(m.char) || undefined}
                  className="flex flex-col gap-1 rounded-[var(--kol-radius-13)] border border-border p-2 text-left hover:bg-hover">
                  <svg viewBox={`${-40} ${-top} ${w + 80} ${h}`} className="h-[96px] w-full text-text">
                    {[0, xHeight, capHeight].map((y) => <line key={y} x1={-40} x2={w + 40} y1={-y} y2={-y} stroke="var(--color-construction-line)" strokeWidth={h / 300} />)}
                    <g transform="scale(1 -1)">
                      {src && <path d={src.contours.map(contourToD).join('')} fill="var(--color-construction-form)" fillOpacity={0.24} />}
                      <path d={m.contours.map(contourToD).join('')} transform={`translate(${x0} 0)`} fill="currentColor" />
                    </g>
                  </svg>
                  <span className="flex items-baseline justify-between">
                    <span className="text-section text-text">{m.name}</span>
                    <span className="text-label text-muted">{taken(m.char) ? 'in the font' : `from ${m.from}`}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
