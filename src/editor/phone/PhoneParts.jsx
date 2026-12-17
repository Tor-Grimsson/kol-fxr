import { useRef, useState } from 'react'
import { Button, Menu, TabsRow } from '@kolkrabbi/kol-component'
import Icon from '../ui/Icon.jsx'
import { getPhoneRoll, useHasRoll } from './phone.js'
import { transport, useComposeState, useTransport } from '../labs/engine.js'
import { labsAction } from '../ui/MenuMain.jsx'
import './phone.css'

/* THE PHONE'S EDITING PARTS (plan 102 3.1, 3.7), shared by Labs, Morph and the Randomiser: the top bar (the piece's
   name, which opens the catalog, its preset steps, Export and More), the rail's head controls (one Play, the loop chip,
   Undo, Redo, Grab, Roll) and the catalog list the rail shows in place of the settings. Every control 44 square. */

const go = (hash) => () => { window.location.hash = hash }

/* a 44 square icon button */
export function Tap({ icon, label, onClick, lit = false, disabled = false, ...rest }) {
  return (
    <button type="button" aria-label={label} aria-pressed={lit || undefined} disabled={disabled} onClick={onClick} {...rest}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full outline-none disabled:opacity-40 ${lit ? 'bg-(--kol-fg-16) text-accent-primary' : 'text-surface-on-primary active:bg-(--kol-fg-08)'}`}>
      <Icon name={icon} size={22} />
    </button>
  )
}

/* a menu on a button: the rows as [{ label, run, check }] groups */
export function TapMenu({ icon, label, groups, children, className = '' }) {
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      {children
        ? <button ref={at} type="button" aria-label={label} onClick={() => setOpen(true)} className={className}>{children}</button>
        : <span ref={at} className="flex"><Tap icon={icon} label={label} onClick={() => setOpen(true)} /></span>}
      <Menu aria-label={label} anchor={at} open={open} onClose={() => setOpen(false)} onSelect={(row) => row.run?.()} size="lg"
        groups={groups.map((g) => g.map((r) => ({ ...r })))} />
    </>
  )
}

/* THE TOP BAR: the name (a tap opens the catalog), the steps, Export, More. data-phone-top: the rail reads its foot. */
export function PhoneTop({ title, sub, onName, onStep, onExport, more }) {
  return (
    <header data-phone-top className="fixed inset-x-0 top-0 z-30 flex h-[var(--phone-top)] items-end bg-surface-primary px-2 pb-1 pt-[env(safe-area-inset-top)] text-surface-on-primary">
      <div className="flex h-11 w-full items-center gap-1">
        <button type="button" onClick={onName} aria-label="Choose a piece" className="flex h-11 min-w-0 flex-1 items-center gap-1 rounded-full pr-2 pl-3 text-left outline-none active:bg-(--kol-fg-08)" data-phone-name>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[16px] leading-5 font-medium">{title || 'Choose a piece'}</span>
            {sub && <span className="truncate text-[12px] leading-4 text-oq-64">{sub}</span>}
          </span>
          <Icon name="chevron-down" size={16} />
        </button>
        {onStep && <Tap icon="chevron-left" label="Previous preset" onClick={() => onStep(-1)} />}
        {onStep && <Tap icon="chevron-right" label="Next preset" onClick={() => onStep(1)} />}
        {onExport && <Button tone="accent" size="lg" className="mx-1 h-11!" onClick={onExport}>Export</Button>}
        <TapMenu icon="more" label="More" groups={more} />
      </div>
    </header>
  )
}

/* the rows every editing screen's More ends with: the places */
export const PLACES = [
  { label: 'Home', run: go('#/home') },
  { label: 'Labs', run: go('#/labs') },
  { label: 'Morph', run: go('#/morph') },
  { label: 'Randomiser', run: go('#/randomiser') },
]

const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 30]
const secs = (n) => `${Math.round(n * 100) / 100} s`

/* THE LOOP CHIP: the length; tapped, the lengths and the loop switch */
export function LoopChip({ seconds, loop, onSeconds, onLoop }) {
  const rows = LENGTHS.map((n) => ({ label: secs(n), check: Math.abs(n - seconds) < 0.01, run: () => onSeconds(n) }))
  return (
    <TapMenu label="Loop length" groups={[[{ label: 'Loop', check: loop, run: () => onLoop(!loop) }], rows]}
      className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-[16px] tabular-nums text-surface-on-primary outline-none active:bg-(--kol-fg-08)">
      <Icon name="repeat" size={18} className={loop ? '' : 'opacity-40'} />{secs(seconds)}
    </TapMenu>
  )
}

/* ROLL: a tap rolls what the body hands first, a long press lists every roll the body has */
export function RollTap() {
  const has = useHasRoll()
  const at = useRef(null)
  const press = useRef(null)
  const [open, setOpen] = useState(false)
  if (!has) return null
  const rows = getPhoneRoll() ?? []
  return (
    <>
      <button ref={at} type="button" aria-label="Roll" data-phone-roll
        onPointerDown={() => { press.current = setTimeout(() => { press.current = null; setOpen(true) }, 450) }}
        onPointerUp={() => { if (press.current) { clearTimeout(press.current); press.current = null; getPhoneRoll()?.[0]?.run() } }}
        onPointerCancel={() => { clearTimeout(press.current); press.current = null }}
        onContextMenu={(e) => e.preventDefault()}
        className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-accent-primary px-4 text-[16px] font-medium text-accent-on-primary outline-none select-none active:opacity-80">
        <Icon name="dices" size={18} />Roll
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

/* THE CATALOG: the sections, a section's list, Back; opens on the section of the piece on the stage */
export function PhoneCatalog({ rows, onPicked, onClose }) {
  const [open, setOpen] = useState(() => rows.find((r) => r.sub?.some((s) => s.active))?.key ?? null)
  const section = rows.find((r) => r.key === open) ?? null
  const list = section ? section.sub : rows
  const row = (r, onClick, back = false) => (
    <button key={r.key} type="button" onClick={onClick} data-catalog-row={r.key}
      className={`flex h-12 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[16px] outline-none active:bg-(--kol-fg-08) ${r.active ? 'bg-(--kol-fg-08) text-accent-primary' : 'text-surface-on-primary'}`}>
      {r.icon && <Icon name={r.icon} size={20} />}
      <span className="min-w-0 flex-1 truncate">{r.label}</span>
      {!back && !section && r.sub?.length > 0 && <Icon name="chevron-right" size={16} />}
    </button>
  )
  return (
    <div className="flex flex-col gap-1 px-2 pt-1" data-phone-catalog>
      <div className="flex h-11 items-center justify-between pr-1 pl-3">
        <span className="text-[16px] font-medium text-surface-on-primary">{section ? section.label : 'Choose a piece'}</span>
        {onClose && <Button tone="ghost" size="lg" onClick={onClose}>Done</Button>}
      </div>
      {section && row({ key: 'back', icon: 'arrow-left', label: 'All' }, () => setOpen(null), true)}
      {list.map((r) => row(r, () => {
        if (!section && r.sub?.length) { setOpen(r.key); return }
        r.run?.()
        onPicked?.(r)
      }))}
    </div>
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
