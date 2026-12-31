/* INK AS AN EFFECT (plan 108 3.4): its popover beside the Effects row, small; the settings stay the Ink bar's. Three
 * rows: Ink on every glyph's bare paths, Ink on this glyph's, and Expand (this glyph's ink to shapes) */
import { Button, ButtonGroup } from '@kolkrabbi/kol-component'
import PopoverEffect from '../editor/ui/PopoverEffect.jsx'

export default function InkPopover({ anchor, open, onClose, onAll, onThis, onExpand }) {
  const row = (label, run, data) => <Button variant="secondary" className="w-full" disabled={!run} onClick={() => { run(); onClose() }} {...{ [data]: true }}>{label}</Button>
  return (
    <PopoverEffect anchor={anchor} open={open} onClose={onClose} name="Ink" icon="pen-nib" width={240}
      foot={<ButtonGroup columns={1} data-ink-popover>
        {row('Ink on all glyphs', onAll, 'data-ink-all')}
        {row('Ink on this glyph', onThis, 'data-ink-this')}
        {row('Expand', onExpand, 'data-ink-expand')}
      </ButtonGroup>} />
  )
}
