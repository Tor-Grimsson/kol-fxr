import { useState } from 'react'
import ExportSection from './Export.jsx'
import { Act, shown, useBeside } from './parts.jsx'
import { useComposeState } from '../engine.js'
import { StyledSlot } from './Styles.jsx'
import { ColorInputRow, RailPaintField } from '@kolkrabbi/kol-component'
import PopoverPaint, { paintKindOf } from '../../ui/PopoverPaint.jsx'
import { paintAt } from '../../compose/paintSlot'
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

/* the closing section: Export, the selected layer's or frame's own settings (./Export.jsx, plan-2026-11-19 C8) */
export function TailSections() {
  return <ExportSection />
}

/* a paint row's name (plan 59 W3): the gradient's kind, the pattern's source, Image or Video */
export const paintRowLabel = (f) => (f.type === 'gradient' ? GRADIENT_KINDS.find((k) => k.value === gradientOf(f).kind).label
  : f.type === 'pattern' ? (f.source === 'loop' ? 'Generator' : 'Pattern') : paintKindOf(f))

/* a paint that is not solid, as its row (plan 59 W3): the paint's swatch and its name; a press opens its picker */
export function PaintField({ paint, palette, box, kind, lit, onOpen, actions }) {
  const swatch = paint.type === 'gradient' || (paint.type === 'image' && paint.src && paint.srcType !== 'video') ? paintBackground({ ...paint, mode: 'fill' }, palette, box) : undefined
  return <RailPaintField swatch={swatch} label={paintRowLabel(paint)} row={paintKindOf(paint).toLowerCase()} kind={kind} lit={lit} onOpen={onOpen} actions={actions} />
}

/* ONE PAINT ROW (plan 60 W1): a solid's colour row, or any other paint's swatch and name; either opens fxr's paint
   picker (PopoverPaint) on that paint's place (`slot`, compose/paintSlot.js), for `layers` at once where several are
   selected. `kinds` keeps its paint row to what the place holds. */
export function PaintSlotRow({ layer, layers, slot, kind, kinds, palette, color, opacity, onColor, onOpacity, hidden = false, actions }) {
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  const paint = paintAt(layer, slot)
  const hex = shown(color, palette)
  return (
    <div ref={ref} data-paint-slot={slot}>
      {paint?.type
        ? <PaintField paint={paint} palette={palette} box={layer} kind={kind} lit={open} onOpen={() => setOpen((o) => !o)} actions={actions} />
        : <ColorInputRow variant="joined" label={kind} value={hex ?? color} resolved={hex} hidden={hidden}
            onChange={onColor} onSwatch={() => setOpen((o) => !o)} lit={open}
            opacity={opacity} onOpacity={onOpacity} actions={actions} />}
      <PopoverPaint anchor={anchor} open={open} onClose={() => setOpen(false)} layer={layer} layers={layers} slot={slot} kinds={kinds} palette={palette}
        color={hex && /^#/.test(hex) ? hex.toUpperCase() : undefined} opacity={Math.round(opacity ?? 100)}
        onChange={({ value, opacity: o }) => { onColor(value.toLowerCase()); if (o !== Math.round(opacity ?? 100)) onOpacity?.(o) }} />
    </div>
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
  return next ? { color: next.color ?? null, fillOpacity: next.opacity ?? 1, fillHidden: !!next.hidden, fill: next.paint ?? null, fills: rest, fillStyle: next.style } : { color: null, fill: null, fillStyle: undefined }
}
export function promoteStroke(layer) {
  const [next, ...rest] = layer.strokes ?? []
  return next ? { stroke: next.color ?? null, strokeOpacity: next.opacity ?? 1, strokeHidden: !!next.hidden, strokePaint: next.paint ?? null, strokes: rest, strokeStyle: next.style } : { stroke: null, strokeWidth: 0, strokePaint: null, strokes: [], strokeStyle: undefined }
}
