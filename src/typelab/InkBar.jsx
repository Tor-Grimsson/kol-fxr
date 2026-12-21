/* THE INK BAR (plan 108 3.1, 3.3): with the Ink tool, at the foot of the edit view beside the info boxes, the picked
 * knots' nib as Width, Height and Angle (typed; several knots: their common value, else empty), the stroke style they
 * hold, and Create, Reset and Detach, as LTTR/INK's bar. A number typed is the knots' own (the style is left); Create
 * makes a style of the first knot's nib and gives it to every picked knot; Reset gives them their style's nib (no style:
 * the default, 30, 15 at 45°); Detach keeps their numbers and drops the style. Drawn as the info boxes are. */
import { Button, Input, MenuDropdown } from '@kolkrabbi/kol-component'

const BOX = 'pointer-events-auto flex h-[41px] items-center gap-3 rounded-[var(--kol-radius-8)] bg-surface-secondary px-3 font-sans text-[11px] leading-4 font-normal text-surface-on-primary'
const Key = ({ children }) => <span className="text-(--kol-oq-48)">{children}</span>
const r1 = (v) => Math.round(v * 10) / 10

function Num({ label, k, value, onCommit }) {
  const on = (t) => { const v = Number(String(t).replace(',', '.')); if (t !== '' && Number.isFinite(v)) onCommit(v) }
  return (
    <span className="flex w-12 items-center gap-1" data-v={k}>
      <Key>{label}</Key>
      <Input variant="bare" aria-label={`Nib ${k === 'w' ? 'width' : k === 'h' ? 'height' : 'angle'}`} data-ink-nib={k} value={value == null ? '' : String(value)} placeholder={value == null ? 'Mix' : undefined}
        onCommit={on} minChars={2} disabled={!onCommit} className="w-full"
        inputClassName="h-4 w-full min-w-0 rounded-[var(--kol-radius-2)] hover:bg-(--kol-fg-04) focus:bg-ui-field" />
    </span>
  )
}

export default function InkBar({ pick, styles }) {
  const common = (f) => { if (!pick) return null; const vs = [...new Set(pick.nibs.map(f))]; return vs.length === 1 ? vs[0] : null }
  const id = common((x) => x.id ?? '')
  const style = id ? styles.find((x) => x.id === id) : null
  const set = pick ? (k) => (v) => pick.setNum(k, v) : () => null
  return (
    <div className={BOX} data-ink-bar data-picked={pick?.picks.length ?? 0}>
      <Num label="W" k="w" value={common((x) => r1(x.w))} onCommit={pick && set('w')} />
      <Num label="H" k="h" value={common((x) => r1(x.h))} onCommit={pick && set('h')} />
      <Num label="∠" k="a" value={common((x) => r1(x.a))} onCommit={pick && set('a')} />
      <MenuDropdown fused={false} size="xs" ariaLabel="Stroke style" data-ink-style className="w-28" disabled={!pick}
        options={[{ value: '', label: 'No style' }, ...styles.map((x) => ({ value: x.id, label: x.name }))]}
        value={!pick ? '' : style ? style.id : id == null ? 'Mixed' : ''} onChange={(v) => (v ? pick.give(v) : pick.detach())} />
      <Button size="xs" variant="ghost" disabled={!pick} onClick={() => pick.create()} data-ink-create>Create</Button>
      <Button size="xs" variant="ghost" disabled={!pick} onClick={() => pick.reset()} data-ink-reset>Reset</Button>
      <Button size="xs" variant="ghost" disabled={!pick || !pick.nibs.some((x) => x.id)} onClick={() => pick.detach()} data-ink-detach>Detach</Button>
    </div>
  )
}
