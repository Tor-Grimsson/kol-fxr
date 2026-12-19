/* THE PROOF (plan 105 2.6): one word on a canvas does not show how a font reads, so a paragraph is set in the live letters
   at the sizes it is read at. Each character is built once, whatever number of times it stands in the text, and the four settings are
   uses of it written as one string a size (a thousand elements cost React a third of the change), so a slider's move is one
   build of the alphabet. The text is the project's (`settings.proof`); the
   parameters are beside it in the right rail (RailSections.jsx ProofSections). Same letters, locks, own values and kerning as the string's. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { buildGlyph, canDraw, spaceAdvance } from '../engine/index.js'
import { lineHeight, paramsFor } from '../layout.js'

export const PROOF_SIZES = [72, 24, 16, 12]
export const PROOF_TEXT = 'A letter is judged by its company. Set in a line, the weight of every stem has to agree with the next, and the white inside each shape with the white between them. Quick brown foxes jump over lazy dogs; 1234567890 boxes were packed with five dozen jugs.'

/* the text broken into lines no wider than `width` (font units): [[{ ch, x }]] */
export function breakLines(text, width, advance, kern) {
  const lines = []
  for (const para of text.split('\n')) {
    let line = [], x = 0
    const put = (ch) => { const prev = line.at(-1); if (prev) x += kern[prev.ch + ch] ?? 0; line.push({ ch, x }); x += advance(ch) }
    for (const word of para.split(/(?<= )/)) {
      const wide = [...word.trimEnd()].reduce((w, c) => w + advance(c), 0)
      if (line.length && x + wide > width) { lines.push(line); line = []; x = 0 }
      for (const ch of word) put(ch)
    }
    lines.push(line)
  }
  return lines
}

export default function Proof({ text = PROOF_TEXT, params, locks, overrides, own, kern }) {
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const letters = useMemo(() => new Map([...new Set(text)].map((ch) => {
    const g = ch.trim() && (canDraw(ch) || overrides[ch]) ? buildGlyph(ch, paramsFor(ch, params, locks, own), overrides[ch]) : null
    return [ch, { d: g && !g.empty ? g.d : null, advance: g ? g.advance : spaceAdvance(params) }]
  })), [text, params, locks, overrides, own])
  const id = (ch) => `proof-${ch.codePointAt(0)}`
  return (
    <div className="absolute inset-0 overflow-y-auto px-10 py-8 text-surface-on-primary" data-proof>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>{[...letters].map(([ch, g]) => g.d && <path key={ch} id={id(ch)} d={g.d} />)}</defs>
      </svg>
      <div ref={ref} className="flex flex-col gap-10">
        {w > 0 && PROOF_SIZES.map((size) => {
          /* the small sizes at a reading measure, about 65 characters */
          const k = size / 1000, width = Math.min(w, size < 72 ? size * 34 : w)
          const lines = breakLines(text, width / k, (c) => letters.get(c).advance, kern), lh = lineHeight(params) * k
          return (
            <section key={size} data-proof-size={size}>
              <p className="kol-ui-help pb-2 text-oq-64">{size} px</p>
              <svg width={Math.ceil(width)} height={Math.ceil(lines.length * lh)} fill="currentColor" role="img" aria-label={`The text at ${size} pixels`} className="block overflow-visible">
                <g dangerouslySetInnerHTML={{ __html: lines.map((line, i) => `<g transform="translate(0 ${i * lh + params.ascender * k}) scale(${k} ${-k})">${line.map((c) => (letters.get(c.ch).d ? `<use href="#${id(c.ch)}" x="${c.x}"/>` : '')).join('')}</g>`).join('') }} />
              </svg>
            </section>
          )
        })}
      </div>
    </div>
  )
}
