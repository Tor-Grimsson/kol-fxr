import { useMemo, useRef, useState } from 'react'
import { cssColorHex, resolveColor } from '../engine.js'
import { Button, Input, InputGroup, Menu, RailAct, RailDim, RailHeadAct, RailHeadSplit } from '@kolkrabbi/kol-component'

/* The right rail's small shared pieces (moved out of Properties.jsx, round 3, 2.1, so the per-type sections share them).
   Act, HeadAct, HeadSplit, Dim, Field and ModeField are KOL's (`RailSections`, kol-ds-ui plan-2026-12-09-fxr-forks-home
   3.17), under their old names here; fxr's own drawing is in `_local/retired/120-panels-rows/`. */
export { RailAct as Act, RailHeadAct as HeadAct, RailHeadSplit as HeadSplit, RailDim as Dim }

/* Field and ModeField: KOL retired RailField and RailFieldMode for an Input with scrub and onCommit, and an InputGroup
   with an Input and a Menu (kol-ds-ui 04-retirements); these hand the inspector's numbers to those KOL parts */
const commitNumber = (onCommit) => (text) => { const n = num(text); if (n != null) onCommit?.(n) }
export function Field({ value, onCommit, lead, icon, trailing, ...rest }) {
  const unit = typeof trailing === 'string'
  const glued = unit && value !== '' && value != null
  return <Input size="xs" prefix={lead} iconLeft={icon} {...(glued ? {} : unit ? { suffix: trailing } : { slotRight: trailing })}
    value={glued ? `${value}${trailing}` : value} onCommit={commitNumber(onCommit)} className="w-full" hug scrub {...rest} />
}
export function ModeField({ value, onCommit, lead, sizing, ...rest }) {
  const box = useRef(null)
  const [open, setOpen] = useState(false)
  const picked = sizing.modes.find((m) => m.value === sizing.mode)
  return (
    <>
      <span ref={box} className="flex w-full min-w-0">
        <InputGroup size="xs" className="w-full">
          <Input size="xs" prefix={lead} value={value} onCommit={commitNumber(onCommit)} className="w-full" scrub {...rest} />
          <Button size="xs" iconOnly={sizing.mode === 'fixed' ? 'chevron-down' : undefined} aria-label={picked?.label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{sizing.mode === 'fixed' ? undefined : picked?.label}</Button>
        </InputGroup>
      </span>
      <Menu anchor={box} open={open} onClose={() => setOpen(false)} placement="bottom-start" aria-label={picked?.label}
        onSelect={(row) => sizing.onMode?.(row.value)} groups={[sizing.modes.map((m) => ({ label: m.label, value: m.value, check: m === picked }))]} />
    </>
  )
}

/* the reasons a control is dimmed, said once */
export const WHY = {
  locked: 'The layer is locked',
}
export const pct = (v) => `${Math.round((v ?? 1) * 100)}%`
export const num = (raw) => { const n = parseFloat(raw); return Number.isFinite(n) ? n : null }

/* a theme variable is read where the engine's canvas reads it (as apps/minimal's Inspector does) */
export function shown(value, palette) {
  const r = resolveColor(value, palette)
  const m = typeof r === 'string' && /^var\((--[^,)]+)/.exec(r)
  if (!m) return r
  const box = document.querySelector('[data-canvas] .kol-design-editor')
  /* as a hex, whatever the theme declares (a color-mix under KOL's default theme showed raw, R1) */
  return (box && cssColorHex(r, box)) || null
}

/* two cells and a 16 icon at the right: the sidebar's 88, 88 and 16 (Figma plan 8.1) */
export const Row3 = ({ children }) => <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">{children}</div>
export const Narrow = ({ className = '', icon, label, lit, ...props }) => <Button iconOnly={icon} aria-label={label} aria-expanded={lit} {...props} className={`w-4! ${className}`}/>

/* a cell with its name over it, for a two-up row whose fields need their words (the real RuleRow's Section labels) */
export const Cell = ({ label, children }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-1">
    <span className="truncate text-help text-oq-64">{label}</span>
    {children}
  </div>
)

/* an anchor at the rail's outer edge, level with a row: a panel opens beside the rail, never over it (inside a panel
   that already stands beside the rail, beside that panel) */
export function useBeside() {
  const ref = useRef(null)
  const anchor = useMemo(() => ({
    getBoundingClientRect() {
      const row = ref.current?.getBoundingClientRect()
      const rail = ref.current?.closest('[data-kolbox-popover], [data-rail]')?.getBoundingClientRect()
      return { left: rail?.left ?? 0, right: rail?.left ?? 0, top: row?.top ?? 0, bottom: row?.top ?? 0 }
    },
    contains: (t) => !!ref.current?.contains(t),
  }), [])
  return [ref, anchor]
}
