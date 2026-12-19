import { useRef, useState } from 'react'
import { LabeledControl, LabeledControlSection, Menu, TabsRow } from '@kolkrabbi/kol-component'
import Icon from '../ui/Icon.jsx'
import { getPhoneRoll, openRolls, useHasRoll } from './phone.js'
import RailDropdown from './RailDropdown.jsx'
import { touchPair } from './touch.js'
import { transport, useComposeState, useTransport } from '../labs/engine.js'
import { labsAction } from '../ui/MenuMain.jsx'
import './phone.css'

/* THE PHONE'S EDITING PARTS (plan 102 3.1, 3.7), shared by Labs, Morph and the Randomiser: the top bar (the piece's
   name, which opens the catalog, its preset steps, Export and More), the rail's head controls (one Play, the loop chip,
   Undo, Redo, Grab, Roll) and the catalog list the rail shows in place of the settings. The sizes are phone.css's one table
   (plan 103 3.1): a control --phone-ctl, a list row --phone-row, type --phone-text, a small label --phone-small, an icon
   ICON, a chevron CHEVRON; a button is fully round. */
export const ICON = 20
export const CHEVRON = 16

const go = (hash) => () => { window.location.hash = hash }

/* a round icon button */
export function Tap({ icon, label, onClick, lit = false, disabled = false, size = ICON, ground = false, ...rest }) {
  return (
    <button type="button" aria-label={label} aria-pressed={lit || undefined} disabled={disabled} onClick={onClick} {...rest}
      className={`flex size-(--phone-ctl) shrink-0 items-center justify-center rounded-full outline-none disabled:opacity-40 ${lit ? 'bg-(--kol-fg-16) text-accent-primary' : `text-surface-on-primary ${ground ? 'bg-(--phone-ground) active:opacity-80' : 'active:bg-(--kol-fg-08)'}`}`}>
      <Icon name={icon} size={size} />
    </button>
  )
}

/* the filled button, Export's and Roll's */
const FILLED = 'flex h-(--phone-ctl) shrink-0 items-center gap-1 rounded-full bg-accent-primary px-3 text-(length:--phone-text) font-medium text-accent-on-primary outline-none select-none active:opacity-80'

/* a menu on a button: the rows as [{ label, run, check }] groups */
export function TapMenu({ icon, label, groups, children, className = '', ground = false }) {
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      {children
        ? <button ref={at} type="button" aria-label={label} onClick={() => setOpen(true)} className={className}>{children}</button>
        : <span ref={at} className="flex"><Tap icon={icon} label={label} ground={ground} onClick={() => setOpen(true)} /></span>}
      <Menu aria-label={label} anchor={at} open={open} onClose={() => setOpen(false)} onSelect={(row) => row.run?.()} size="lg"
        groups={groups.map((g) => g.map((r) => ({ ...r })))} />
    </>
  )
}

/* THE TOP BAR: the name (a tap opens the catalog), the steps, Export, More. data-phone-top: the rail reads its foot.
   It has no band (plan 103 1.2): each control stands on its own ground and the picture runs between them; the bar itself
   takes no touch, so the picture under it does. */
export function PhoneTop({ title, sub, onName, onStep, onExport, more }) {
  return (
    <header data-phone-top className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-[var(--phone-top)] items-end px-2 pb-1 pt-[env(safe-area-inset-top)] text-surface-on-primary *:*:pointer-events-auto">
      <div className="flex h-(--phone-ctl) w-full items-center gap-1">
        <span className="pointer-events-none! flex min-w-0 flex-1">
          <button type="button" onClick={onName} aria-label="Choose a piece" className="pointer-events-auto flex h-(--phone-ctl) max-w-full min-w-0 items-center gap-1 rounded-full bg-(--phone-ground) px-3 text-left outline-none active:opacity-80" data-phone-name>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-(length:--phone-text) leading-5 font-medium">{title || 'Choose a piece'}</span>
              {sub && <span className="truncate text-(length:--phone-small) leading-4 text-oq-64">{sub}</span>}
            </span>
            <Icon name="chevron-down" size={CHEVRON} className="shrink-0" />
          </button>
        </span>
        {onStep && <Tap icon="chevron-left" size={CHEVRON} ground label="Previous preset" onClick={() => onStep(-1)} />}
        {onStep && <Tap icon="chevron-right" size={CHEVRON} ground label="Next preset" onClick={() => onStep(1)} />}
        {onExport && <button type="button" className={FILLED} onClick={onExport}>Export</button>}
        <TapMenu icon="more" label="More" ground groups={more} />
      </div>
    </header>
  )
}

/* the rows every editing screen's More ends with: the places */
export const PLACES = [
  { label: 'Home', run: go('#/home') },
  { label: 'Labs', run: go('#/labs') },
  { label: 'Morph', run: go('#/morph') },
  { label: 'Randomiser', run: () => openRolls() },
]

const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 30]
const secs = (n) => `${Math.round(n * 100) / 100} s`

/* THE LOOP CHIP: the length; tapped, the lengths and the loop switch */
export function LoopChip({ seconds, loop, onSeconds, onLoop }) {
  const rows = LENGTHS.map((n) => ({ label: secs(n), check: Math.abs(n - seconds) < 0.01, run: () => onSeconds(n) }))
  return (
    <TapMenu label="Loop length" groups={[[{ label: 'Loop', check: loop, run: () => onLoop(!loop) }], rows]}
      className="flex h-(--phone-ctl) shrink-0 items-center gap-1 rounded-full px-2 text-(length:--phone-text) tabular-nums text-surface-on-primary outline-none active:bg-(--kol-fg-08)">
      <Icon name="repeat" size={ICON} className={loop ? '' : 'opacity-40'} />{secs(seconds)}
    </TapMenu>
  )
}

/* ROLL: a tap rolls what the body hands first, a long press lists every roll the body has. The hold shows itself, a fill
   that runs the button's width over HOLD ms; a finger that slid off the button rolls nothing (plan 103 5.3). */
const HOLD = 450
export function RollTap() {
  const has = useHasRoll()
  const at = useRef(null)
  const fill = useRef(null)
  const press = useRef(null)
  const [open, setOpen] = useState(false)
  if (!has) return null
  const rows = getPhoneRoll() ?? []
  const stop = () => {
    if (!press.current) return false
    clearTimeout(press.current.timer)
    press.current.run?.cancel()
    press.current = null
    return true
  }
  const over = (e) => { const r = at.current.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }
  return (
    <>
      <button ref={at} type="button" aria-label="Roll" data-phone-roll
        onPointerDown={() => {
          stop()
          press.current = {
            timer: setTimeout(() => { stop(); setOpen(true) }, HOLD),
            run: fill.current?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: HOLD, easing: 'linear' }),
          }
        }}
        onPointerMove={(e) => { if (press.current && !over(e)) stop() }}
        onPointerUp={(e) => { if (stop() && over(e)) getPhoneRoll()?.[0]?.run() }}
        onPointerCancel={stop}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); getPhoneRoll()?.[0]?.run() } }}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative overflow-hidden ${FILLED}`}>
        <span ref={fill} aria-hidden className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-(--kol-fg-24)" data-roll-fill />
        <Icon name="dices" size={ICON} />Roll
      </button>
      <Menu aria-label="Roll" anchor={at} open={open} onClose={() => setOpen(false)} onSelect={(row) => row.run?.()} size="lg"
        groups={[rows.map((r) => ({ label: r.label, run: r.run }))]} />
    </>
  )
}

/* the rail's tab row */
export function PhoneTabs({ tabs, value, onChange }) {
  if (!tabs?.length) return null
  return <TabsRow variant="track" fill className="w-full" tabs={tabs} value={value} onChange={onChange} />
}

/* THE CATALOG: the sections, a section's list, Back; opens on the section of the piece on the stage. Its head, the title,
   Done and All, stays while the list scrolls (plan 103 2.1); a swipe down on it closes the catalog (PhoneRail). */
export function PhoneCatalog({ rows, onPicked, onClose }) {
  const [open, setOpen] = useState(() => rows.find((r) => r.sub?.some((s) => s.active))?.key ?? null)
  const section = rows.find((r) => r.key === open) ?? null
  const list = section ? section.sub ?? [] : rows
  const row = (r, onClick, back = false) => (
    <button key={r.key} type="button" onClick={onClick} data-catalog-row={r.key}
      className={`flex h-(--phone-row) w-full shrink-0 items-center gap-3 rounded-[12px] px-3 text-left text-(length:--phone-text) outline-none active:bg-(--kol-fg-08) ${r.active ? 'bg-(--kol-fg-08) text-accent-primary' : 'text-surface-on-primary'}`}>
      {r.icon && <Icon name={r.icon} size={ICON} />}
      <span className="min-w-0 flex-1 truncate">{r.label}</span>
      {!back && !section && (r.sub?.length > 0 || r.page) && <Icon name="chevron-right" size={CHEVRON} />}
    </button>
  )
  return (
    <div className="flex flex-col gap-1 px-2" data-phone-catalog>
      <div className="sticky top-0 z-1 flex touch-none flex-col gap-1 bg-surface-secondary pt-1" data-catalog-head>
        <div className="flex h-(--phone-ctl) items-center justify-between pl-3">
          <span className="text-(length:--phone-text) font-medium text-surface-on-primary">{section ? section.label : 'Choose a piece'}</span>
          {onClose && <button type="button" onClick={onClose} className="flex h-(--phone-ctl) items-center rounded-full px-3 text-(length:--phone-text) text-surface-on-primary outline-none active:bg-(--kol-fg-08)">Done</button>}
        </div>
        {section && row({ key: 'back', icon: 'arrow-left', label: 'All' }, () => setOpen(null), true)}
      </div>
      {list.map((r) => row(r, () => {
        if (!section && (r.sub?.length || r.page)) { setOpen(r.key); return }
        r.run?.()
        onPicked?.(r)
      }))}
      {/* a row with a page of its own (From a picture, plan 104 4.1): drawn in the list's place, `page(done)` */}
      {section?.page && <div className="-mx-2">{section.page(() => onPicked?.(section))}</div>}
    </div>
  )
}

/* THE ROLLS (plan 103 4.1): the Randomiser's panel for a generator, as large buttons, two to a row */
export function PhoneRolls({ all, onScopes, groups }) {
  return (
    <div className="flex flex-col gap-4 px-3 pt-1" data-phone-rolls>
      <div className="flex items-center gap-2">
        <button type="button" onClick={all} className={`${FILLED} flex-1 justify-center`}><Icon name="dices" size={ICON} />Randomize all</button>
        <Tap icon="nav-settings" label="What Randomize all rolls" onClick={onScopes} />
      </div>
      {groups.map((g, i) => (
        <div key={g.label ?? i} className="flex flex-col gap-2">
          {g.label && <span className="text-(length:--phone-small) text-oq-64">{g.label}</span>}
          <div className="grid grid-cols-2 gap-2">
            {g.rows.map((r) => (
              <button key={r.label} type="button" onClick={r.run} className="h-(--phone-ctl) min-w-0 truncate rounded-full bg-(--kol-fg-08) px-3 text-(length:--phone-text) text-surface-on-primary outline-none last:odd:col-span-2 active:bg-(--kol-fg-16)">{r.label}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* WHAT ONE FINGER DRIVES (plan 103 1.4): the two sliders under it, or off. Not drawn for a piece that takes the finger
   itself (phone/touch.js). */
export function TouchRows({ layer, setProp }) {
  const pair = touchPair(layer)
  if (!pair?.list.length) return null
  const options = [{ value: 'off', label: 'Off' }, ...pair.list.map((p) => ({ value: p.key, label: p.label }))]
  return (
    <LabeledControlSection variant="editor" label="Touch">
      <LabeledControl horizontal label="X"><RailDropdown name="X" value={pair.x?.key ?? 'off'} options={options} onChange={(v) => setProp('_touchX', v)} /></LabeledControl>
      <LabeledControl horizontal label="Y"><RailDropdown name="Y" value={pair.y?.key ?? 'off'} options={options} onChange={(v) => setProp('_touchY', v)} /></LabeledControl>
    </LabeledControlSection>
  )
}

/* Play and the loop, the head's first two: one button that plays and pauses, the length chip */
export function PlayLoop() {
  const tr = useTransport()
  return (
    <>
      <Tap icon={tr.playing ? 'pause' : 'play'} label={tr.playing ? 'Pause' : 'Play'} onClick={() => transport.toggle()} />
      <LoopChip seconds={tr.loopSeconds} loop={!!transport.clock.state.looping} onSeconds={tr.setLoopSeconds} onLoop={(on) => transport.clock.set({ looping: on })} />
    </>
  )
}

/* Undo and Redo on the screen's history */
export function UndoRedo() {
  const { canUndo, canRedo } = useComposeState()
  return (
    <>
      <Tap icon="undo" label="Undo" disabled={!canUndo} onClick={labsAction('undo')} />
      <Tap icon="redo" label="Redo" disabled={!canRedo} onClick={labsAction('redo')} />
    </>
  )
}
