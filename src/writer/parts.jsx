/* Folio's parts (kol-ds-ui apps/folio/src/folio/parts.jsx): the writer reads only `Icon`, copied as it is; the shelf's
   jackets, the frame and the mockup parts stayed behind (plan 61 1.1). And Write's picker, DropdownUnder. */
import { IconLoader as KolIcon } from '@kolkrabbi/kol-icons'
import { Dropdown, Menu } from '@kolkrabbi/kol-component'

export const Icon = ({ name, size = 16 }) => <KolIcon name={name} size={size} />

/* A picker whose list opens UNDER it (plan 66 12.1, Figma's and Preview's rule): the DS kolbox Dropdown lays its list
   over its own field (its Menu's `placement="over"` is fixed, and its `align` is read and dropped), so its `menu` slot
   draws the same rows as the base Menu at its default place, 4 under the field with the left edges together, and over
   it only where there is no room under it (the footer's pickers open upward). The rows are the Dropdown's own: a check
   on the current option, the keys starting there. `options` strings or { value, label }; `onChange` gets a number
   option's value as a number, every other as a string, as the Dropdown's does */
export function DropdownUnder({ options = [], value, onChange, ariaLabel, ...rest }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const current = opts.find((o) => String(o.value) === String(value))
  const rows = opts.map((o) => ({ label: o.label, value: o.value, check: current ? o === current : undefined, highlighted: o === current }))
  return (
    <Dropdown variant="kolbox" options={options} value={value} ariaLabel={ariaLabel} {...rest}
      menu={({ anchor, open, onClose }) => (
        <Menu variant="kolbox" anchor={anchor} open={open} onClose={onClose} groups={[rows]} aria-label={ariaLabel} minWidth={anchor.current?.offsetWidth}
          onSelect={(row) => onChange?.(typeof row.value === 'number' ? row.value : String(row.value))} />
      )} />
  )
}
