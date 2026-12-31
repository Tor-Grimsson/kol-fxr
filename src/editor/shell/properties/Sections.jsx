import { useState } from 'react'
import ExportSection from './Export.jsx'
import { Act, shown, useBeside } from './parts.jsx'
import { useComposeState } from '../engine.js'
import { StyledSlot } from './Styles.jsx'
import { ColorInputRow, RailPaintField } from '@kolkrabbi/kol-component'
import PopoverPaint, { paintKindOf, PopoverSolid } from '../../ui/PopoverPaint.jsx'
import { PaintRowFrame } from './PaintStack.jsx'
import { paintAt } from '../../compose/paintSlot'
import { useKeysOn } from '../../params/keyframes.jsx'
import { paintBackground } from '../../compose/paintFill'
import { GRADIENT_KINDS, gradientOf } from '../../compose/gradient'

/* The sections his design draws for a selection (149:26890, W19.1; frame and layer alike): Position, Layout,
   Appearance, then (from the caller) Fill, Stroke, Effects, and the closing Export. The frame (Canvas.jsx) and a layer (Properties.jsx)
   hand in their own values and writes; a control whose write is left out is dimmed with its reason (`Act`'s `reason`,
   `Dim`), never live and dead. The sections are KOL's (`RailSections`, kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17),
   under their old names here; this file keeps the paint rows' wiring. fxr's own drawing is in
   `_local/retired/120-panels-rows/`. */
export {
  RailAlignment as AlignmentRow, RailPosition as PositionSection, RailSizeRow as SizeRow, RailLayout as LayoutSection,
  RailAppearance as AppearanceSection, RailHeaderActions as HeaderActions, RailStrokeLine as StrokeLine,
} from '@kolkrabbi/kol-component'

/* the picked row and the order of a section's rows (plan 120, 2.2) */
export { PaintStack, PaintRowFrame } from './PaintStack.jsx'

/* the closing section: Export, the selected layer's or frame's own settings (./Export.jsx, plan-2026-11-19 C8) */
export function TailSections() {
  return <ExportSection />
}

/* a paint row's name (plan 59 W3): the gradient's kind, the pattern's source, Shader, Image or Video */
export const paintRowLabel = (f) => (f.type === 'gradient' ? GRADIENT_KINDS.find((k) => k.value === gradientOf(f).kind).label
  : f.type === 'pattern' && paintKindOf(f) !== 'Shader' ? (f.source === 'loop' ? 'Generator' : 'Pattern') : paintKindOf(f))

/* a paint that is not solid, as its row (plan 59 W3): the paint's swatch and its name; a press opens its picker */
export function PaintField({ paint, palette, box, kind, lit, onOpen, actions, columns, opacity, onOpacity }) {
  const swatch = paint.type === 'gradient' || (paint.type === 'image' && paint.src && paint.srcType !== 'video') ? paintBackground({ ...paint, mode: 'fill' }, palette, box) : undefined
  return <RailPaintField swatch={swatch} label={paintRowLabel(paint)} row={paintKindOf(paint).toLowerCase()} kind={kind} lit={lit} onOpen={onOpen} actions={actions} columns={columns} opacity={opacity} onOpacity={onOpacity} />
}

/* a fill row has two icon columns; its diamond is a third, so while the diamonds show (the timeline open) the row's
   last column is as wide as what is in it (FieldPair's `columns`, kol-component 0.485.0) */
export const KEY_ROOM = 'own'

/* ONE PAINT ROW (plan 60 W1): a solid's colour row, or any other paint's swatch and name; either opens fxr's paint
   picker (PopoverPaint) on that paint's place (`slot`, compose/paintSlot.js), for `layers` at once where several are
   selected. `kinds` keeps its paint row to what the place holds. The row is picked by a press and, in a PaintStack,
   dragged by its grip (`PaintRowFrame`). Plan 120, 2.2, a colour that belongs to no layer (Labs' simulation colours):
   `solid` draws the colour row alone with the solid picker, `pickId` names it for the pick, and with no PaintStack
   around it nothing drags; the eye is the `actions` it is handed, and a row with no minus is handed none. */
export function PaintSlotRow({ swatches, layer, layers, slot, kind, kinds, palette, color, opacity, onColor, onOpacity, hidden = false, actions, solid = false, pickId, drag }) {
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  const keysOn = useKeysOn()
  const paint = paintAt(layer, slot)
  const hex = shown(color, palette)
  if (solid) {
    return (
      <PaintRowFrame slot={slot} pickId={pickId} drag={drag} data-paint-slot={slot}>
        <ColorInputRow variant="joined" picker={PopoverSolid} label={kind} value={hex ?? color} resolved={hex} hidden={hidden}
          onChange={onColor} opacity={opacity} onOpacity={onOpacity} actions={actions} />
      </PaintRowFrame>
    )
  }
  return (
    <PaintRowFrame ref={ref} slot={slot} pickId={pickId} drag={drag} data-paint-slot={slot}>
      {paint?.type
        ? <PaintField paint={paint} palette={palette} box={layer} kind={kind} lit={open} onOpen={() => setOpen((o) => !o)} actions={actions} columns={keysOn ? KEY_ROOM : undefined} opacity={opacity} onOpacity={onOpacity} />
        : <ColorInputRow variant="joined" columns={keysOn ? KEY_ROOM : undefined} label={kind} value={hex ?? color} resolved={hex} hidden={hidden}
            onChange={onColor} onSwatch={() => setOpen((o) => !o)} lit={open}
            opacity={opacity} onOpacity={onOpacity} actions={actions} />}
      <PopoverPaint anchor={anchor} open={open} onClose={() => setOpen(false)} layer={layer} layers={layers} slot={slot} kinds={kinds} palette={palette} swatches={swatches}
        color={hex && /^#/.test(hex) ? hex.toUpperCase() : undefined} opacity={Math.round(opacity ?? 100)}
        onChange={({ value, opacity: o }) => { onColor(value.toLowerCase()); if (o !== Math.round(opacity ?? 100)) onOpacity?.(o) }} />
    </PaintRowFrame>
  )
}

/* SEVERAL FILLS AND STROKES (W6.2, Figma's lists): the rows above a layer's own fill or stroke (`fills` / `strokes`,
   bottom first, each { color, opacity, hidden, paint }), drawn top first as Figma lists them, each with its paint,
   opacity, eye and minus. `onRows` writes the whole list. A row takes any paint (plan 60 W1.2), its picker fxr's. */
export function PaintRows({ rows = [], kind, palette, onRows, layer }) {
  const at = (i, patch) => onRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const list = kind === 'Stroke' ? 'strokes' : 'fills'
  const { styles } = useComposeState()
  return rows.map((r, i) => i).reverse().map((i) => {
    const r = rows[i]
    const eyeMinus = (
      <>
        <Act icon={r.hidden ? 'eye-off' : 'eye-on'} label={r.hidden ? `Show ${kind.toLowerCase()}` : `Hide ${kind.toLowerCase()}`} onClick={() => at(i, { hidden: !r.hidden })} />
        <Act icon="minus" label={`Remove ${kind.toLowerCase()}`} onClick={() => onRows(rows.filter((_, j) => j !== i))} />
      </>
    )
    /* W7: a row that uses a style shows the style */
    if (layer && r.style && styles.colors.some((st) => st.id === r.style)) {
      return <StyledSlot key={i} layer={layer} slot={`${list}:${i}`} hidden={!!r.hidden} write={(patch) => onRows(patch[list])} actions={eyeMinus} />
    }
    return (
      <PaintSlotRow key={i} layer={layer} slot={`${list}:${i}`} kind={kind} palette={palette}
          color={r.color} hidden={!!r.hidden}
          onColor={(v) => at(i, { color: v })}
          opacity={(r.opacity ?? 1) * 100} onOpacity={(n) => at(i, { opacity: n / 100 })}
          actions={eyeMinus} />
    )
  })
}

/* the own row's minus with rows above it: the lowest row takes its place, so the list loses one row and keeps the rest */
export function promoteFill(layer) {
  const [next, ...rest] = layer.fills ?? []
  return next ? { color: next.color ?? null, fillOpacity: next.opacity ?? 1, fillHidden: !!next.hidden, fill: next.paint ? { ...next.paint, ...((next.opacity ?? 1) < 1 ? { opacity: next.opacity } : null) } : null, fills: rest, fillStyle: next.style } : { color: null, fill: null, fillStyle: undefined }
}
export function promoteStroke(layer) {
  const [next, ...rest] = layer.strokes ?? []
  return next ? { stroke: next.color ?? null, strokeOpacity: next.opacity ?? 1, strokeHidden: !!next.hidden, strokePaint: next.paint ?? null, strokes: rest, strokeStyle: next.style } : { stroke: null, strokeWidth: 0, strokePaint: null, strokes: [], strokeStyle: undefined }
}
