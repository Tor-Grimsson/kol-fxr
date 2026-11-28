import { Button, DEFAULT_KINDS, Dropdown, Input, LabeledControl, LabeledControlSection } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'

/* The generator window's own parts (plan 64 5.2; his ruling 2026-11-28: "generator also will be here"): what
   Generate's, Repeat's and Type's window (`ModalSettings.jsx`) draws that is more than one base control. Copied from
   kol-component's molecules/SettingsControls.jsx and organisms/SettingsPanel.jsx (SettingsDisclosure), class for class:
   their look was utilities already, on KOL's float type. The fields inside (Input, Dropdown, Button, LabeledControl,
   LabeledControlSection) stay KOL's base parts. One file: the parts are small and share the label and ink types.
     SettingsGrid        the two-up grid a group lays its rows in (12 across, 7 down)
     SettingsPoint       an X / Y pair of Inputs (the prefix names the axis)
     SettingsRamp        an A to B row, `LabeledControl horizontal`: value A, curve, value B; `SettingsRampHead` the
                         VALUE A, CURVE, VALUE B row over them
     SettingsLights      a list of points (X, Y, radius, intensity Inputs, delete) and Add light
     SettingsFieldMap    the field's gradient strip: FIELD MAP over a 26 strip (`background`) and two captions
     SettingsDisclosure  a group that starts closed: its label is the toggle (the 12 chevron, the title, its note right)
   `disabled` on a part dims it to 40% and takes it out of the tab order (a control whose engine param does not exist).
   SETTINGS_BASE, the files window's settings model, is here too: the media library's defaults, as kol-component's
   organisms/MediaLibraryPages.jsx has them, the kinds read from KOL's own list. */

const LABEL = 'text-[10px] leading-[12px] text-oq-64 font-(family-name:--kol-font-family-float)'
const INK = 'text-[11px] leading-[13px] text-fg-96 font-(family-name:--kol-font-family-float)'
/* a Dropdown filling its cell */
const FILL = 'w-full [&_.kol-dd-trigger]:w-full [&_.kol-dd-trigger]:justify-between'
const num = (s, fallback) => { const n = parseFloat(String(s).replace(',', '.')); return Number.isFinite(n) ? n : fallback }

/* a disabled part: a fieldset disables every input and button inside it natively */
const Dim = ({ disabled, className = '', children, ...rest }) => (
  <fieldset disabled={disabled || undefined} aria-disabled={disabled || undefined} {...rest}
    className={`min-w-0 m-0 p-0 border-0 ${disabled ? 'opacity-40' : ''} ${className}`.trim()}>
    {children}
  </fieldset>
)

export const SettingsGrid = ({ className = '', children }) => <div className={`grid grid-cols-2 gap-x-3 gap-y-[7px] ${className}`.trim()}>{children}</div>

export function SettingsPoint({ value = [0.5, 0.5], onChange, min, max, disabled, 'aria-label': ariaLabel }) {
  const [x, y] = value
  const clamp = (n) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n))
  const field = (axis, v, set) => (
    <Input size="sm" prefix={axis} value={String(v)} disabled={disabled} aria-label={`${ariaLabel ?? 'Point'} ${axis}`}
      onCommit={(s) => set(clamp(num(s, v)))} width="100%" />
  )
  return (
    <Dim disabled={disabled} className="grid grid-cols-2 gap-2">
      {field('X', x, (n) => onChange?.([n, y]))}
      {field('Y', y, (n) => onChange?.([x, n]))}
    </Dim>
  )
}

/* the head over a ramp table: an empty label column (the float label width), then the three columns */
export const SettingsRampHead = () => (
  <div className="grid grid-cols-[var(--kol-float-label-w)_minmax(0,87fr)_minmax(0,122fr)_minmax(0,87fr)] gap-x-2 pb-0.5" aria-hidden="true">
    <span />
    {['Value A', 'Curve', 'Value B'].map((t) => <span key={t} className={`${LABEL} uppercase text-center`}>{t}</span>)}
  </div>
)

export function SettingsRamp({ label, value = { a: 0, b: 1, curve: 'linear' }, onChange, curves = [], disabled, partial, ...rest }) {
  const set = (k) => (v) => onChange?.({ ...value, [k]: v })
  const box = (k) => (
    <Input size="sm" value={String(value[k])} aria-label={`${label} value ${k.toUpperCase()}`} disabled={disabled || partial?.[k]}
      onCommit={(s) => set(k)(num(s, value[k]))} width="100%" className={partial?.[k] ? 'opacity-40' : ''} />
  )
  return (
    <Dim disabled={disabled} {...rest}>
      <LabeledControl horizontal label={label}>
        <div className="grid grid-cols-[minmax(0,87fr)_minmax(0,122fr)_minmax(0,87fr)] gap-x-2 items-center">
          {box('a')}
          <div className={partial?.curve ? 'opacity-40' : ''}>
            <Dropdown size="sm" value={value.curve} onChange={set('curve')} options={curves} ariaLabel={`${label} curve`} disabled={disabled || partial?.curve} className={FILL} />
          </div>
          {box('b')}
        </div>
      </LabeledControl>
    </Dim>
  )
}

export function SettingsLights({ value = [], onChange, disabled }) {
  const set = (i, k, n) => onChange?.(value.map((l, j) => (j === i ? { ...l, [k]: n } : l)))
  const cell = (i, k, v, label) => (
    <Input size="sm" value={String(v)} aria-label={`Light ${i + 1} ${label}`} width="100%"
      onCommit={(s) => set(i, k, num(s, v))} />
  )
  return (
    <Dim disabled={disabled} className="flex flex-col gap-1">
      <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_28px] gap-x-2 pb-0.5" aria-hidden="true">
        {['X', 'Y', 'Radius', 'Intensity'].map((t) => <span key={t} className={`${LABEL} uppercase`}>{t}</span>)}
        <span />
      </div>
      {value.map((l, i) => (
        <div key={i} className="grid grid-cols-[repeat(4,minmax(0,1fr))_28px] gap-x-2 items-center">
          {cell(i, 'x', l.x, 'X')}{cell(i, 'y', l.y, 'Y')}{cell(i, 'radius', l.radius, 'radius')}{cell(i, 'intensity', l.intensity, 'intensity')}
          <Button tone="ghost" size="sm" iconOnly="trash" aria-label={`Delete light ${i + 1}`} onClick={() => onChange?.(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      <Button tone="ghost" size="sm" className="self-start" onClick={() => onChange?.([...value, { x: 0.5, y: 0.5, radius: 0.3, intensity: 1 }])}>+ Add light</Button>
    </Dim>
  )
}

export function SettingsFieldMap({ background, left, right, label = 'Field map' }) {
  return (
    <div className="flex flex-col">
      <span className={`${LABEL} uppercase pb-[9px]`}>{label}</span>
      <div className="h-[26px] rounded-[4px] bg-surface-primary" style={{ background }} role="img" aria-label={`${label}: ${left ?? ''}`} />
      <div className="flex justify-between gap-2 pt-2.5 pr-6">
        <span className={INK}>{left}</span>
        <span className={`${LABEL} !text-(--kol-fg-64)`}>{right}</span>
      </div>
    </div>
  )
}

export function SettingsDisclosure({ label, note, open, onToggle, children }) {
  const head = (
    <button type="button" aria-expanded={!!open} onClick={() => onToggle?.(!open)}
      className="flex flex-1 items-center gap-[11px] h-[19px] text-left rounded focus-visible:outline-none focus-visible:shadow-[var(--kol-float-focus)]">
      {/* the chevron is the 12 token, never a typed › */}
      <IconLoader name="chevron-right" size="var(--kol-float-chev-sm)" className={`shrink-0 text-oq-64 transition-transform ${open ? 'rotate-90' : ''}`} />
      <span className={`text-[11px] leading-[13px] text-fg-96 font-(family-name:--kol-font-family-float) font-medium`}>{label}</span>
      {note && <span className={`text-[10px] leading-[12px] text-oq-64 font-(family-name:--kol-font-family-float) ml-auto`}>{note}</span>}
    </button>
  )
  return (
    <LabeledControlSection variant="settings" label={head} gap={4} rowGap="settings">
      {open ? children : null}
    </LabeledControlSection>
  )
}

/* the files window's settings model: kol-r2b2's BASE, as MediaLibraryPages has it */
const ROW_COL_DEFAULTS = { date: 96, size: 80 }
export const SETTINGS_BASE = {
  kinds: [...DEFAULT_KINDS],
  flat: false,
  groupVariants: true,
  foldSegments: true,
  pageSize: 200,
  videoPreview: 'poster', // 'poster' | 'none' | 'autoload'
  layout: 'off', // 'off' | 'grid' | 'list'
  folderView: 'columns', // 'rows' | 'columns'
  sortBy: 'name',
  sortDir: 'asc',
  columnHeight: 528, // px, any CSS length, or 'fill'
  columnWidths: {},
  rowPreview: true,
  view: 'columns', // 'columns' | 'rows' | 'grid' | 'list'
  filters: false,
  rowColumns: false,
  rowColumnWidths: { ...ROW_COL_DEFAULTS },
  countLine: 'auto', // 'auto' | 'on' | 'off'
}
