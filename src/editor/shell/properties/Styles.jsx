import { useState } from 'react'
import { Button, DividerLabel, FieldPair, OptionRow, PopoverStyles, RailFieldButton, Swatch } from '@kolkrabbi/kol-component'
import { FAMILY_OPTIONS, familyCssFor, useComposeState } from '../engine.js'
import { colorPatch, detachPatch, styleAt, textPatch, textValueOf } from '../../compose/styles.js'
import { Act, shown, useBeside } from './parts.jsx'
import { PaintRowFrame } from './PaintStack.jsx'
import { PopoverSolid } from '../../ui/PopoverPaint.jsx'

/* STYLES (plan-2026-11-20-kolbox-everything-left W7, Figma's style picker). A section's Styles button opens the picker
   beside the rail: KOL's `PopoverStyles` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.12) draws it, fxr hands in the
   file's own styles (compose/styles.js) and their edits, so an edit reaches every layer that uses one, one undo step.
   fxr's StyleRow and StyleEdit are in `_local/retired/113-style-type-popovers/`. */

const swatch = (s, palette) => <Swatch size={16} frame hex={`color-mix(in srgb, ${shown(s.color, palette) ?? s.color} ${(s.opacity ?? 1) * 100}%, transparent)`} />

/* the picker: `kind` 'color' | 'text'; `current` the style in use (checked); `onApply(style)`; `onCreate()` saves the
   section's value as a new style and applies it; `editId` opens on that style's settings (the page's Styles list) */
export default function StylesPopover({ kind, ...props }) {
  const { styles, palette, updateStyle, removeStyle } = useComposeState()
  const list = (kind === 'text' ? styles.texts : styles.colors).map((s) => (kind === 'text'
    ? { ...s, font: { fontFamily: familyCssFor(s.value), fontWeight: s.value.weight } }
    : { ...s, shown: shown(s.color, palette) }))
  return <PopoverStyles kind={kind} styles={list} families={FAMILY_OPTIONS} picker={PopoverSolid} onChange={updateStyle} onDelete={removeStyle} {...props} />
}

/* a fill or stroke row that uses a style: the swatch and the style's name in place of the hex, then detach, eye and
   minus (Figma's row with a style) */
export function StyledPaintRow({ style, palette, hidden, onOpen, onDetach, actions }) {
  return (
    <FieldPair size="xs" span data-style-paint={style.name} trailing={(
      <>
        <Act icon="link" label="Detach style" onClick={onDetach} />
        {actions}
      </>
    )} first={(
      /* KOL's RailFieldButton (plan 90 4.3): the swatch its leading node, muted when hidden */
      <RailFieldButton icon={swatch(style, palette)} muted={hidden} onClick={onOpen} aria-label={`Style ${style.name}`}>{style.name}</RailFieldButton>
    )} />
  )
}

/* a text style applied: the layer's type becomes the style's, pointing at it */
export const applyTextStyle = (style) => ({ ...textPatch(style.value), textStyle: style.id })

/* A SECTION'S STYLES BUTTON for a color: it opens the picker for `slot` on each of `layers` (one, or the selection);
   a pick writes the style's color there, the plus saves `value` ({ color, opacity }) as a new style and applies it.
   `write(layer, patch)` lands each patch (one undo step is the caller's) */
export function ColorStylesButton({ layers, slot, value, write, label = 'Styles' }) {
  const { saveStyle, beginTransaction, commitTransaction } = useComposeState()
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  /* one undo step for every layer it lands on (and, from the plus, the new style with it) */
  const apply = (st) => { beginTransaction(); layers.forEach((l) => write(l, colorPatch(l, slot, st))); commitTransaction() }
  return (
    <>
      <span ref={ref} className="inline-flex"><Act icon="circles-grid" label={label} lit={open} onClick={() => setOpen((o) => !o)} /></span>
      <StylesPopover kind="color" anchor={anchor} open={open} onClose={() => setOpen(false)} current={layers.length === 1 ? styleAt(layers[0], slot) : null}
        onApply={apply}
        onCreate={value?.color ? () => {
          beginTransaction('Create style')
          const id = saveStyle('color', { color: value.color, opacity: value.opacity ?? 1 })
          apply({ id, color: value.color, opacity: value.opacity ?? 1 })
          commitTransaction()
          return id
        } : undefined} />
    </>
  )
}

/* Typography's Styles button: the picker for the layer's type, the plus saving the layer's own as a new style */
export function TextStylesButton({ layer, write }) {
  const { saveStyle, beginTransaction, commitTransaction } = useComposeState()
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  return (
    <>
      <span ref={ref} className="inline-flex"><Act icon="circles-grid" label="Styles" lit={open} onClick={() => setOpen((o) => !o)} /></span>
      <StylesPopover kind="text" anchor={anchor} open={open} onClose={() => setOpen(false)} current={layer.textStyle ?? null}
        onApply={(st) => write(applyTextStyle(st))}
        onCreate={() => { beginTransaction('Create style'); const id = saveStyle('text', { value: textValueOf(layer) }); write({ textStyle: id }); commitTransaction(); return id }} />
    </>
  )
}

/* A ROW THAT USES A STYLE (Figma's): the swatch and the style's name; a press opens the picker for this row, so another
   style lands on it; detach keeps the color and drops the style. `style` null: the row's style is gone, nothing drawn */
export function StyledSlot({ layer, slot, write, hidden, actions }) {
  const { styles, palette } = useComposeState()
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  const id = styleAt(layer, slot)
  const style = styles.colors.find((s) => s.id === id)
  if (!style) return null
  return (
    <PaintRowFrame ref={ref} slot={slot}>
      <StyledPaintRow style={style} palette={palette} hidden={hidden} onOpen={() => setOpen((o) => !o)}
        onDetach={() => write(detachPatch(layer, slot))} actions={actions} />
      <StylesPopover kind="color" anchor={anchor} open={open} onClose={() => setOpen(false)} current={id}
        onApply={(st) => write(colorPatch(layer, slot, st))} />
    </PaintRowFrame>
  )
}

/* the slot a section's Styles button works on: its top row (Figma lists the top first), else the layer's own */
export const topSlot = (layer, kind) => {
  const list = kind === 'stroke' ? 'strokes' : 'fills'
  const n = Array.isArray(layer?.[list]) ? layer[list].length : 0
  return n ? `${list}:${n - 1}` : kind
}
/* the color at a slot, for the plus to save */
export const valueAt = (layer, slot) => {
  const [list, at] = slot.split(':')
  if (at != null) { const r = layer[list]?.[Number(at)]; return r ? { color: r.color, opacity: r.opacity ?? 1 } : null }
  return slot === 'stroke' ? { color: layer.stroke, opacity: layer.strokeOpacity ?? 1 } : { color: layer.color, opacity: layer.fillOpacity ?? 1 }
}

/* THE PAGE'S STYLES LIST (Figma's, nothing selected): the file's text styles, then its color styles, each row opening
   its settings; the plus saves the page color as a color style */
export function usePageStyles(pageColor) {
  const { styles, palette, saveStyle } = useComposeState()
  const [ref, anchor] = useBeside()
  const [edit, setEdit] = useState(null)
  const group = (kind, list, title) => list.length > 0 && (
    <div className="flex flex-col" data-styles-group={kind}>
      {/* KOL's DividerLabel; fxr's heading is in `_local/retired/218-plan-126-scan-swaps/Styles.jsx` */}
      <DividerLabel>{title}</DividerLabel>
      {list.map((s) => (
        <OptionRow key={s.id} as="button" size="xs" onClick={() => setEdit({ kind, id: s.id })} data-style-row={s.name} label={s.name}
          leading={kind === 'text' ? <span className="w-4 shrink-0 text-center" style={{ fontFamily: familyCssFor(s.value), fontWeight: s.value.weight }}>Ag</span> : swatch(s, palette)} />
      ))}
    </div>
  )
  return {
    end: <Act icon="plus" label="Create style" onClick={() => { if (pageColor) setEdit({ kind: 'color', id: saveStyle('color', { color: pageColor, opacity: 1 }) }) }} />,
    body: (
      <div ref={ref} className="flex flex-col gap-3">
        {group('text', styles.texts, 'Text styles')}
        {group('color', styles.colors, 'Color styles')}
        <StylesPopover kind={edit?.kind ?? 'color'} anchor={anchor} open={!!edit} editId={edit?.id ?? null} onClose={() => setEdit(null)} onApply={() => {}} />
      </div>
    ),
  }
}
