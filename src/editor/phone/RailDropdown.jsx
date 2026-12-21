import { MenuDropdown } from '@kolkrabbi/kol-component'
import DropdownStepper from '../ui/DropdownStepper.jsx'
import { usePhone } from './phone.js'

/* A DROPDOWN IN THE RAIL (plan 103 3.2): on a phone KOL's DropdownStepper, so a press either side walks the options, round
   the ends, with no menu opened; on a desk KOL's MenuDropdown as before. `name` names the two buttons. */
const val = (o) => (typeof o === 'object' && o !== null ? o.value : o)
export default function RailDropdown({ name, options = [], value, onChange, ...rest }) {
  const phone = usePhone()
  if (!phone) return <MenuDropdown fused={false} value={value} options={options} onChange={onChange} {...rest} />
  const list = options.filter((o) => !o?.disabled).map(val)
  const step = (dir) => {
    const at = list.findIndex((v) => String(v) === String(value))
    onChange(list[at < 0 ? (dir > 0 ? 0 : list.length - 1) : (at + dir + list.length) % list.length])
  }
  return (
    <DropdownStepper fused={false} value={value} options={options} onChange={onChange} onStep={step}
      prevLabel={name ? `Previous ${name}` : undefined} nextLabel={name ? `Next ${name}` : undefined} {...rest} />
  )
}
