/* THE INK BAR (plan 108 3.1, 3.3): with the Ink tool, at the foot of the edit view beside the info boxes, the picked
 * knots' nib as Width, Height and Angle (typed; several knots: their common value, else empty), the stroke style they
 * hold, and Create, Reset and Detach, as LTTR/INK's bar. A number typed is the knots' own (the style is left); Create
 * makes a style of the first knot's nib and gives it to every picked knot; Reset gives them their style's nib (no style:
 * the default, 30, 15 at 45°); Detach keeps their numbers and drops the style. The box and its three numbers are KOL's
 * TypeInfoNib (kol-component 0.485.0). */
import { Button, MenuDropdown, TypeInfoNib } from '@kolkrabbi/kol-component'

const r1 = (v) => Math.round(v * 10) / 10

export default function InkBar({ pick, styles }) {
  const common = (f) => { if (!pick) return null; const vs = [...new Set(pick.nibs.map(f))]; return vs.length === 1 ? vs[0] : null }
  const id = common((x) => x.id ?? '')
  const style = id ? styles.find((x) => x.id === id) : null
  const set = pick ? (k) => (v) => pick.setNum(k, v) : () => null
  return (
    <TypeInfoNib width={common((x) => r1(x.w))} height={common((x) => r1(x.h))} angle={common((x) => r1(x.a))}
      numbers={pick ? { setWidth: set('w'), setHeight: set('h'), setAngle: set('a') } : undefined}>
      <MenuDropdown fused={false} size="xs" ariaLabel="Stroke style" data-ink-style className="w-28" disabled={!pick}
        options={[{ value: '', label: 'No style' }, ...styles.map((x) => ({ value: x.id, label: x.name }))]}
        value={!pick ? '' : style ? style.id : id == null ? 'Mixed' : ''} onChange={(v) => (v ? pick.give(v) : pick.detach())} />
      <Button size="xs" variant="ghost" disabled={!pick} onClick={() => pick.create()} data-ink-create>Create</Button>
      <Button size="xs" variant="ghost" disabled={!pick} onClick={() => pick.reset()} data-ink-reset>Reset</Button>
      <Button size="xs" variant="ghost" disabled={!pick || !pick.nibs.some((x) => x.id)} onClick={() => pick.detach()} data-ink-detach>Detach</Button>
    </TypeInfoNib>
  )
}
