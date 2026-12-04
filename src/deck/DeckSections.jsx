/* THE RIGHT RAIL'S SECTIONS (plan 89 2.3, 2026-12-03), under RightRailTop's Design tab, Figma Slides' order. Plan 91 10.1
   (measured from his Figma Slides shot, the table in the plan): the slide's name is the rail's title (RightRail's, in
   DeckScreen.jsx), so no Slide section; Template style is one card (a swatch of the deck's first three colours, the
   style's name and its two fonts under it, 8 in, 48 high, a press opens the window); Background is three icons in KOL's
   segmented group (solid, gradient, image), then a colour dropdown showing the swatch and the colour's name (KOL's
   Dropdown); Selection colours (every colour the picked layers use, each editable; with nothing picked, the slide's own); then the picked layer's own: a
   text's font, size, weight, tracking, line height, case and align; an image's fit; a rule's colour and stroke. Rows are
   fxr's (LabeledControl, Field), as Type's rail (typelab/RailSections.jsx). `ed` is the screen's state (DeckScreen.jsx). */
import { useRef, useState } from 'react'
import { ButtonGroup, ColorInputRow, Dropdown, LabeledControl, ModalDialog, Tooltip } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act, Field } from '../editor/shell/properties/parts.jsx'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'
import { Pick } from '../typelab/RailSections.jsx'
import { FONT_OPTIONS } from './webFonts.js'
import { BLACK, GREYS, resolveColor } from './slideDoc.js'
import { bgOf, bgString, colorsOf, deckColors, fontsOf, recolorLayers } from './deckOps.js'

const WEIGHTS = [200, 300, 400, 500, 600, 700, 800].map((w) => ({ value: w, label: String(w) }))
const ALIGN = [['left', 'text-align-left', 'Left'], ['center', 'text-align-center', 'Centre'], ['right', 'text-align-right', 'Right']]
/* the three kinds as Figma's three icons, each named by a tooltip */
const kind = (value, icon, name) => ({ value, label: <Tooltip variant="kolbox" label={name}><span role="img" aria-label={name} className="flex" data-bg-kind-icon={value}><IconLoader name={icon} size={16} /></span></Tooltip> })
const KINDS = [kind('solid', 'paint-bucket', 'Solid'), kind('gradient', 'paint-gradient', 'Gradient'), kind('image', 'paint-image', 'Image')]
/* a colour's name: the ramp's step ("Grey 900"), Black or White, else its hex */
const WHITE = 'var(--kol-color-absolute-white)'
export const colourName = (c) => {
  if (GREYS[c]) return `Grey ${c.slice(11, -1)}`
  if (c === BLACK) return 'Black'
  if (c === WHITE) return 'White'
  return hex(c)?.slice(1) ?? String(c)
}
const swatch = (c) => <span aria-hidden className="size-3 shrink-0 rounded-[2px]" style={{ background: resolveColor(c) }} />
const hex = (c) => { const h = resolveColor(c); return typeof h === 'string' && h.startsWith('#') ? h.slice(0, 7).toUpperCase() : null }
const fontLabel = (v) => FONT_OPTIONS.find((o) => o.value === v)?.label ?? v

/* a colour: KOL's kolbox ColorInputRow on fxr's one picker (Write's ColorRow, writer/Writer.jsx) */
export function Colour({ label, value, onChange, clearable = false }) {
  return (
    <div className="min-w-0 flex-1">
      <ColorInputRow variant="kolbox" picker={PopoverSolid} clearable={clearable} label={label} value={hex(value)} resolved={hex(value)} opacity={null}
        onChange={(v) => onChange(v ? `#${String(v).replace('#', '').slice(0, 6).toUpperCase()}` : undefined)} />
    </div>
  )
}
const ColourRow = ({ label, ...rest }) => <LabeledControl variant="kolbox" horizontal label={label}><Colour label={label} {...rest} /></LabeledControl>

/* THE COLOUR DROPDOWN (Figma Slides' Background colour): KOL's Dropdown, each option the swatch and the colour's name;
   the options are the deck's ramp, Black and White and every colour the deck uses, then Custom, which opens fxr's one
   picker (PopoverSolid) at the dropdown */
function ColourDropdown({ label, value, deck, onChange }) {
  const at = useRef(null)
  const [custom, setCustom] = useState(false)
  const values = [...Object.keys(GREYS), BLACK, WHITE]
  for (const c of [value, ...deckColors(deck)]) if (c && !values.some((v) => v === c || hex(v) === hex(c))) values.push(c)
  const options = [...values.map((c) => ({ value: c, label: <span className="flex min-w-0 items-center gap-2">{swatch(c)}<span className="truncate">{colourName(c)}</span></span> })), { value: '__custom', label: 'Custom…' }]
  return (
    <span ref={at} className="flex min-w-0 flex-1">
      <Dropdown variant="kolbox" ariaLabel={label} className="min-w-0 flex-1 font-sans" options={options} value={value} data-bg-colour
        onChange={(v) => (v === '__custom' ? setCustom(true) : onChange(v))} />
      <PopoverSolid anchor={at} open={custom} onClose={() => setCustom(false)} placement="bottom-start" color={hex(value)}
        onChange={({ value: v }) => v && onChange(`#${String(v).replace('#', '').slice(0, 6).toUpperCase()}`)} />
    </span>
  )
}

export default function DeckSections({ ed }) {
  const { deck, slide, layers, setDoc, patchLayers, recolor, pickImage, openTemplate } = ed
  const doc = slide.doc
  const fonts = fontsOf(deck)
  const bg = bgOf(doc.bg)
  const setBg = (b) => setDoc({ ...doc, bg: bgString(b) })
  const one = layers.length === 1 ? layers[0] : null
  const set = (k) => (v) => patchLayers({ [k]: v })
  const ground = bg.kind === 'image' ? [] : bg.colors.map(hex).filter(Boolean)
  const shown = layers.length ? colorsOf(layers) : [...new Set([...ground, ...colorsOf(doc.layers)])]
  const recolorSlide = (from, to) => setDoc({ ...recolorLayers(doc, doc.layers.map((l) => l.id), from, to), bg: bgString({ ...bg, colors: bg.colors.map((c) => (hex(c) === from ? to : c)) }) })

  return (
    <>
      <LabeledControlSection label="Template style" end={<Act icon="settings-sliders" label="Edit template style" onClick={openTemplate} data-open-template />}>
        {/* one card, 206 by 48 (Figma's, measured): the swatch 32 at 8 in (its line and 7), the style's name and its fonts at 48 */}
        <button type="button" onClick={openTemplate} className="flex h-12 w-[206px] items-center gap-2 rounded-[var(--kol-radius-5)] border border-(--kol-kolbox-line) p-[7px] text-left hover:bg-hover" data-template-card>
          <span className="flex size-8 shrink-0 overflow-hidden rounded-[2px]" data-deck-colours>
            {deckColors(deck).slice(0, 3).map((c) => <span key={c} title={c} className="h-full flex-1" style={{ background: c }} />)}
          </span>
          <span className="flex min-w-0 flex-col text-[11px] leading-4 text-text">
            <span className="truncate" data-template-name>Custom style</span>
            <span className="truncate" data-deck-font>{fontLabel(fonts.sans)}, {fontLabel(fonts.mono)}</span>
          </span>
        </button>
      </LabeledControlSection>

      <LabeledControlSection label="Background" end={bg.kind === 'image' ? <Act icon="image" label="Replace image" onClick={() => pickImage((src) => setBg({ ...bg, src }))} /> : null}>
        {/* audit 2026-12-03 (image 33, measured): the picked kind is Figma's sunken cell, the rail's ground (44) inside a 1
            line (62 to 68) on the group's field (56), flush with the group's edge; kolbox's track lit it 24% white */}
        <div className="mr-2 flex" data-bg-kind>
          <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Background" className="h-6 w-full p-0! [&>button]:px-0 [--kol-tabs-track-active:var(--color-panel)] [&>.is-active]:shadow-[inset_0_0_0_1px_var(--kol-ui-line)]" options={KINDS} value={bg.kind}
            onChange={(kind) => {
              const colors = kind === 'gradient' ? [bg.colors[0], bg.colors[1] ?? bg.colors[0]] : [bg.colors[0]]
              if (kind === 'image' && !bg.src) pickImage((src) => setBg({ kind, colors, src }))
              else setBg({ kind, colors, src: bg.src })
            }} />
        </div>
        {bg.colors.map((c, i) => (
          <div key={i} className="mr-2 flex" data-bg-colour-row>
            <ColourDropdown label={bg.kind === 'gradient' ? (i ? 'To' : 'From') : 'Colour'} value={c} deck={deck}
              onChange={(v) => v && setBg({ ...bg, colors: bg.colors.map((x, j) => (j === i ? v : x)) })} />
          </div>
        ))}
      </LabeledControlSection>

      {/* audit 2026-12-03 (image 33): with nothing picked on the slide the section lists the slide's own colours, its
          layers' and its ground's, as Figma Slides does; a change there runs through the whole slide */}
      {shown.length > 0 && (
        <LabeledControlSection label="Selection colours">
          {shown.map((c) => (
            <div key={c} className="flex" data-selection-colour={c}><Colour label="Selection colour" value={c} onChange={(v) => v && (layers.length ? recolor(c, v) : recolorSlide(c, v))} /></div>
          ))}
        </LabeledControlSection>
      )}

      {one?.type === 'text' && (
        <LabeledControlSection label="Text">
          <LabeledControl variant="kolbox" horizontal label="Font">
            <Dropdown variant="kolbox" ariaLabel="Font" className="min-w-0 flex-1" options={FONT_OPTIONS} value={one.font ?? 'sans'} onChange={set('font')} data-text-font />
          </LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Size"><Field aria-label="Size" value={String(one.size ?? '')} onCommit={(n) => n > 0 && set('size')(n)} data-text-size /></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Weight">
            <Dropdown variant="kolbox" ariaLabel="Weight" className="min-w-0 flex-1" options={WEIGHTS} value={one.weight ?? 400} onChange={(v) => set('weight')(Number(v))} />
          </LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Tracking">
            <Field aria-label="Tracking" trailing="em" value={String(parseFloat(one.tracking) || 0)} onCommit={(n) => set('tracking')(`${n}em`)} />
          </LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Line height"><Field aria-label="Line height" value={String(one.lineHeight ?? '')} onCommit={(n) => n > 0 && set('lineHeight')(n)} /></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Case">
            <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Case" className="w-full" value={one.case ?? 'none'} onChange={set('case')} options={[{ value: 'none', label: 'Aa' }, { value: 'upper', label: 'AA' }]} />
          </LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Align"><Pick label="Align" set={ALIGN} value={one.align ?? 'left'} onChange={set('align')} /></LabeledControl>
        </LabeledControlSection>
      )}
      {one?.type === 'image' && (
        <LabeledControlSection label="Image">
          <LabeledControl variant="kolbox" horizontal label="Fit">
            <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Fit" className="w-full" value={one.fit ?? 'cover'} onChange={set('fit')} options={[{ value: 'cover', label: 'Cover' }, { value: 'contain', label: 'Contain' }]} />
          </LabeledControl>
        </LabeledControlSection>
      )}
      {one?.type === 'rule' && (
        <LabeledControlSection label="Shape">
          <ColourRow label="Colour" value={one.color} onChange={(v) => v && set('color')(v)} />
          <ColourRow label="Stroke" value={one.stroke} clearable onChange={set('stroke')} />
        </LabeledControlSection>
      )}
    </>
  )
}

/* TEMPLATE STYLE'S WINDOW (Figma Slides' template style; fxr's window kind, as Type's Font window, typelab/FontWindow.jsx):
   the deck's two voices, each a family every text layer in it follows, and every colour the deck uses, each changed
   through the whole deck */
export function TemplateWindow({ ed, onClose }) {
  const { deck, setFont, recolorAll } = ed
  const fonts = fontsOf(deck)
  return (
    <ModalDialog variant="kolbox" open onClose={onClose} title="Template style">
      <div data-window="template">
        <LabeledControlSection label="Fonts">
          {[['sans', 'Sans'], ['mono', 'Mono']].map(([k, label]) => (
            <LabeledControl key={k} variant="kolbox" horizontal label={label}>
              <Dropdown variant="kolbox" ariaLabel={label} className="min-w-0 flex-1" options={FONT_OPTIONS} value={fonts[k]} onChange={(v) => setFont(k, v)} data-template-font={k} />
            </LabeledControl>
          ))}
        </LabeledControlSection>
        <LabeledControlSection label="Colours">
          {deckColors(deck).map((c) => <div key={c} className="flex" data-template-colour={c}><Colour label="Colour" value={c} onChange={(v) => v && recolorAll(c, v)} /></div>)}
        </LabeledControlSection>
      </div>
    </ModalDialog>
  )
}
