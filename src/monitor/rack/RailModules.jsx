// RailModules — Monitor's left Rail (plan 61 W6, pictures 08 to 10): the bottom Rail's three views (plan 16 W3: Edit,
// Rack, Library) as the Rail's tabs, on kolbox's parts as Labs' rail is.
//   EDIT     Case (the case width and the rows) and Parked (modules taken out of the rack, each drawn whole: a press
//            returns it, the trash deletes it)
//   RACK     the modules in this rack, row by row, each with a trash that deletes it; search at the top
//   LIBRARY  every module; Add drops it into the first row with room; search at the top
// Right-click on a module anywhere here opens the module menu. The bottom Rail it replaces is in
// `_tmp/2026-11-28-monitor-own-chrome/src/monitor/rack/Workbench.jsx`.
import { useState } from 'react'
import { Button, Input, LabeledControl, TabsRow } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../editor/nav/LabeledControlSection.jsx'
import NavRow from '../../editor/ui/NavRow.jsx'
import Rail from '../../editor/nav/Rail.jsx'
import RailHeader from '../../editor/nav/RailHeader.jsx'
import { MODULE_DEFS, CATEGORIES } from '../modules/registry'
import { TOTAL_HP, hpToPx } from '../modules/utility/eurorack'
import { useModuleMenu } from './MenuModule.jsx'

const VIEWS = [{ value: 'edit', label: 'Edit' }, { value: 'rack', label: 'Rack' }, { value: 'library', label: 'Library' }]
const title = (s) => s[0].toUpperCase() + s.slice(1)
const used = (row) => row.modules.reduce((s, m) => s + m.hp, 0)

/* a module's drawn size at 1×: its HP wide, its U tall (the rack's own aspect) */
const nativeSize = (hp, u) => {
  const w = hpToPx(hp)
  return { w, h: (w * TOTAL_HP) / (hp * (u === 1 ? 12 : 4)) }
}
/* a list row with a button at its end: NavRow (fxr's navigation row, editor/ui/NavRow.jsx) is itself a button, so the button lies over the row's end and the row
   keeps a space for it (the Editor's layer rows, shell/layers/LayersList.jsx) */
export function RowAction({ action, space = 'w-6', active, ...row }) {
  return (
    <div className="relative">
      <NavRow size="xs" {...row} selected={!!active} trailing={<span className={`${space} shrink-0`} />} />
      <span className="absolute inset-y-0 right-2 flex items-center">{action}</span>
    </div>
  )
}

/* the parked shelf's module height in the Rail */
const SHELF_H = 160

export default function RailModules({ modules, rows, caseHp = TOTAL_HP, onSetCaseHp, onReturn, onPark, onDelete, onAddRow, onRemoveRow, onSetRowHeight, onAddModule }) {
  const [view, setView] = useState('library')
  const [searchText, setSearchText] = useState('')
  const menu = useModuleMenu({ onPark, onReturn, onDelete })

  const q = searchText.trim().toLowerCase()
  const matches = (type) => !q || MODULE_DEFS[type]?.label?.toLowerCase().includes(q) || type.toLowerCase().includes(q)
  const roomFor = (def) => rows?.find((r) => r.height === (def.u === 1 ? '1u' : '3u') && used(r) + def.hp <= caseHp)

  const search = (
    <div className="px-4 pb-3">
      <Input variant="kolbox" iconLeft="search" placeholder="Search…" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
    </div>
  )

  return (
    <Rail variant="kolbox" side="left" aria-label="Modules"
      header={<>
        <RailHeader variant="kolbox" title={VIEWS.find((v) => v.value === view)?.label} />
        <div className="flex px-4 pb-3">
          <TabsRow variant="kolbox" className="w-full" value={view} onChange={setView} tabs={VIEWS} />
        </div>
      </>}
    >
      <div className="contents">
        {view === 'library' && <>
          {search}
          {CATEGORIES.map((cat) => {
            const list = Object.entries(MODULE_DEFS).filter(([t, d]) => d.category === cat && matches(t))
            if (list.length === 0) return null
            return (
              <LabeledControlSection variant="kolbox" key={cat} label={title(cat)}>
                {list.map(([type, def]) => {
                  const row = roomFor(def)
                  return <RowAction key={type} label={def.label} count={`${def.hp}HP ${def.u}U`} space={row ? 'w-12' : 'w-18'}
                    action={<Button variant="kolbox" tone="ghost" disabled={!row} onClick={() => row && onAddModule?.(type, row.id)}>{row ? 'Add' : 'No room'}</Button>} />
                })}
              </LabeledControlSection>
            )
          })}
        </>}

        {view === 'rack' && <>
          {search}
          {rows?.map((row, i) => {
            const mods = [...row.modules].sort((a, b) => a.offset - b.offset).filter((m) => matches(m.type))
            return (
              <LabeledControlSection variant="kolbox" key={row.id} label={`Row ${i + 1}, ${row.height.toUpperCase()}, ${used(row)}/${caseHp}HP`}>
                {mods.map((m) => {
                  const label = MODULE_DEFS[m.type]?.label ?? m.type
                  return (
                    <div key={m.id} data-rack-row-id={m.id} className="contents" onContextMenu={(e) => menu.openAt(e, { mod: m })}>
                      <RowAction label={label} count={`${m.hp}HP`}
                        action={<Button variant="kolbox" iconOnly="trash" aria-label={`Delete ${label}`} onClick={() => onDelete?.(m.id)} />} />
                    </div>
                  )
                })}
                {mods.length === 0 && <span className="font-mono text-value text-text">Empty</span>}
              </LabeledControlSection>
            )
          })}
        </>}

        {view === 'edit' && <>
          <LabeledControlSection variant="kolbox" label="Case">
            {/* the case width, edited here; never narrower than what is mounted: the rack clamps */}
            <LabeledControl variant="kolbox" horizontal label="Case">
              <Input variant="kolbox" value={String(caseHp)} suffix="HP" inputMode="numeric" aria-label="Case width" onCommit={(v) => onSetCaseHp?.(v)} />
            </LabeledControl>
            {rows?.map((row, i) => (
              <LabeledControl variant="kolbox" horizontal key={row.id} label={`Row ${i + 1}`}>
                <Button variant="kolbox" onClick={() => onSetRowHeight?.(row.id, row.height === '1u' ? '3u' : '1u')}>{row.height.toUpperCase()}</Button>
                <span className="font-mono text-value text-text">{used(row)}hp</span>
                {rows.length > 1 && <Button variant="kolbox" iconOnly="x" aria-label="Remove row" onClick={() => onRemoveRow?.(row.id)} />}
              </LabeledControl>
            ))}
            <div className="flex gap-2">
              <Button variant="kolbox" iconLeft="plus" onClick={() => onAddRow?.('3u')}>3U row</Button>
              <Button variant="kolbox" iconLeft="plus" onClick={() => onAddRow?.('1u')}>1U row</Button>
            </div>
          </LabeledControlSection>
          <LabeledControlSection variant="kolbox" label="Parked">
            {modules.length === 0 && <span className="font-mono text-value text-text">Nothing parked</span>}
            {modules.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {modules.map((mod) => {
                  const def = MODULE_DEFS[mod.type]
                  if (!def) return null
                  const Comp = def.component
                  const { w, h } = nativeSize(mod.hp, def.u || 3)
                  const k = SHELF_H / h
                  return (
                    <div
                      key={mod.id}
                      data-parked-id={mod.id}
                      onClick={() => onReturn(mod.id)}
                      onContextMenu={(e) => menu.openAt(e, { mod, parked: true })}
                      /* a parked module is a picture you press to return; `transform`, not `zoom`: the module lays out at
                         its native size and its canvases measure it, the scale is paint-only */
                      className="group relative shrink-0 cursor-pointer opacity-80 transition-opacity hover:opacity-100"
                      style={{ width: w * k, height: SHELF_H }}
                    >
                      <div style={{ width: w, height: h, transform: `scale(${k})`, transformOrigin: 'top left' }}><Comp id={mod.id} /></div>
                      <div className="absolute top-0 right-0 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button variant="kolbox" iconOnly="trash" aria-label={`Delete ${def.label}`} onClick={(e) => { e.stopPropagation(); onDelete?.(mod.id) }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </LabeledControlSection>
        </>}
      </div>
      {menu.element}
    </Rail>
  )
}
