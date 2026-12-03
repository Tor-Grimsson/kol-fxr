/* THE RIGHT RAIL'S SECTIONS (plan 89 2.3, 2026-12-03), under RightRailTop's Design tab, Figma Slides' order: Slide (its
   name), Template style (the deck's two voices and its colours; edited in their window, TemplateWindow below),
   Background (solid, gradient or image, and its colour), Selection colours (every colour the picked layers use, each
   editable), then the picked layer's own: a text's font, size, weight, tracking, line height, case and align; an image's
   fit; a rule's colour and stroke. Rows are fxr's (LabeledControl, Field), as Type's rail (typelab/RailSections.jsx).
   `ed` is the screen's state (DeckScreen.jsx). */
import { ButtonGroup, ColorInputRow, Dropdown, Input, LabeledControl, ModalDialog } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act, Field } from '../editor/shell/properties/parts.jsx'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'
import { Pick } from '../typelab/RailSections.jsx'
import { FONT_OPTIONS } from './webFonts.js'
import { resolveColor } from './slideDoc.js'
import { bgOf, bgString, colorsOf, deckColors, fontsOf } from './deckOps.js'

const WEIGHTS = [200, 300, 400, 500, 600, 700, 800].map((w) => ({ value: w, label: String(w) }))
const ALIGN = [['left', 'text-align-left', 'Left'], ['center', 'text-align-center', 'Centre'], ['right', 'text-align-right', 'Right']]
const KINDS = [{ value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }, { value: 'image', label: 'Image' }]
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

export default function DeckSections({ ed }) {
  const { deck, slide, layers, setSlide, setDoc, patchLayers, recolor, pickImage, openTemplate } = ed
  const doc = slide.doc
  const fonts = fontsOf(deck)
  const bg = bgOf(doc.bg)
  const setBg = (b) => setDoc({ ...doc, bg: bgString(b) })
  const one = layers.length === 1 ? layers[0] : null
  const set = (k) => (v) => patchLayers({ [k]: v })

  return (
    <>
      <LabeledControlSection label="Slide">
        <LabeledControl variant="kolbox" horizontal label="Name">
          <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Slide name" value={slide.name ?? ''} data-slide-name
            onChange={(e) => setSlide({ name: e.target.value || undefined })} />
        </LabeledControl>
      </LabeledControlSection>

      <LabeledControlSection label="Template style" end={<Act icon="settings-sliders" label="Edit template style" onClick={openTemplate} data-open-template />}>
        <LabeledControl variant="kolbox" horizontal label="Sans"><span className="min-w-0 flex-1 truncate px-2" data-deck-font="sans">{fontLabel(fonts.sans)}</span></LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Mono"><span className="min-w-0 flex-1 truncate px-2" data-deck-font="mono">{fontLabel(fonts.mono)}</span></LabeledControl>
        <div className="flex flex-wrap gap-1" data-deck-colours>
          {deckColors(deck).map((c) => <span key={c} title={c} className="size-4 rounded-xs" style={{ background: c }} />)}
        </div>
      </LabeledControlSection>

      <LabeledControlSection label="Background" end={bg.kind === 'image' ? <Act icon="image" label="Replace image" onClick={() => pickImage((src) => setBg({ ...bg, src }))} /> : null}>
        <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Background" className="w-full" options={KINDS} value={bg.kind} data-bg-kind
          onChange={(kind) => {
            const colors = kind === 'gradient' ? [bg.colors[0], bg.colors[1] ?? bg.colors[0]] : [bg.colors[0]]
            if (kind === 'image' && !bg.src) pickImage((src) => setBg({ kind, colors, src }))
            else setBg({ kind, colors, src: bg.src })
          }} />
        {bg.colors.map((c, i) => (
          <ColourRow key={i} label={bg.kind === 'gradient' ? (i ? 'To' : 'From') : 'Colour'} value={c}
            onChange={(v) => v && setBg({ ...bg, colors: bg.colors.map((x, j) => (j === i ? v : x)) })} />
        ))}
      </LabeledControlSection>

      {layers.length > 0 && colorsOf(layers).length > 0 && (
        <LabeledControlSection label="Selection colours">
          {colorsOf(layers).map((c) => (
            <div key={c} className="flex" data-selection-colour={c}><Colour label="Selection colour" value={c} onChange={(v) => v && recolor(c, v)} /></div>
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
