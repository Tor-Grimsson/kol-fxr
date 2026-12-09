import { ColorInputRow, ColorPickerPopover } from '@kolkrabbi/kol-component'
import { resolveColor } from '../state'
import { useControlSize } from '../../params/controlSize'

/* Palette-ref grid shown in the swatch popover. */
export const PALETTE_REFS = [
  { value: 'palette:primary',   label: 'Primary' },
  { value: 'palette:secondary', label: 'Secondary' },
  { value: 'palette:light',     label: 'Light' },
  { value: 'palette:dark',      label: 'Dark' },
  { value: 'palette:accent',    label: 'Accent' },
  { value: 'palette:bg',        label: 'Background' },
]

/* A colour as swatch and hex: KOL's ColorInputRow (kol-component 0.429.0) with KOL's picker, fxr's palette references
   resolved against the file's palette, and the rail's control size. `inline` + `hideLabel` is the paint bar, `inline`
   alone the Labs row (swatch, label, hex). The hex commits on blur or Enter. fxr's own field is in
   `_local/retired/102-fxr-48-to-kol/`. */
export function ColorField({ value, onChange, palette, label = 'Color', hideLabel = false, autoValue = null, inline = false }) {
  return (
    <ColorInputRow value={value} onChange={onChange} picker={ColorPickerPopover} refs={PALETTE_REFS}
      resolveRef={(v) => resolveColor(v, palette)} autoValue={autoValue ?? undefined} label={label} hideLabel={hideLabel}
      inline={inline} size={useControlSize()} transparentTone={label === 'Stroke' ? 'error' : 'warning'} />
  )
}
