// RailRack — Monitor's right Rail (plan 61 W6, pictures 08 and 13): the rack's `H` Rail (plan 16 W5: Zoom, Presets, the
// foot's Cables) and the Patch table (user 2026-09-01: "a table presentation overlay, useful for both desktop and
// mobile") as one Rail of sections, View, Patch table and Presets, on kolbox's parts as the Editor's right rail is.
// The Patch table reads the live registry (`desc.inputs` / `desc.outputs`) and `usePatchRouting`, no second port model;
// the rack enforces no type rule on a jack, so the port lists show each port's type instead of filtering by it. Its
// add row opens on the section's plus or `P`. The two it replaces are in `_tmp/2026-11-28-monitor-own-chrome/`.
import { useMemo, useState } from 'react'
import { Button, Dropdown, Input, LabeledControl, useModal } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../../editor/nav/LabeledControlSection.jsx'
import NavRow from '../../editor/ui/NavRow.jsx'
import Rail from '../../editor/nav/Rail.jsx'
import RailHeader from '../../editor/nav/RailHeader.jsx'
import { patches } from '../data/patches'
import { savePatchFile, loadPatchFile } from '../hooks/usePatchFile.js'
import { useLibrary, removeFromLibrary } from '../hooks/useLibraryStore.js'
import { useModuleRegistry } from '../hooks/useModuleRegistry.jsx'
import { usePatchRouting } from '../hooks/usePatchRouting.jsx'
import { MODULE_DEFS } from '../modules/registry'
import { RowAction } from './RailModules.jsx'

const VIRTUAL_LABELS = { stagecv: 'Stage CV', monitor: 'Monitor' }
const portOptions = (ports) => Object.entries(ports || {}).map(([port, meta]) => ({ value: port, label: `${port}, ${meta?.type || '?'}` }))
const placeholder = (label) => [{ value: '', label }]
/* the section's quiet glyph actions, as the Editor's left rail draws them (ui/LeftRail.jsx `action`) */
const action = (icon, label, onClick) => <Button variant="kolbox" iconOnly={icon} aria-label={label} onClick={onClick} className="size-4! text-text!" />

function PatchTable({ rows, adding }) {
  const { modulesRef } = useModuleRegistry()
  const { connections, addConnection, removeConnection } = usePatchRouting()

  // Rack order, labelled by the catalog; a repeated type gets a running number. Registered modules that are in no row
  // are VIRTUAL (the stage's CV strip and its monitor): they patch like any other, so they belong in both lists.
  const modules = useMemo(() => {
    const seen = {}
    const all = rows.flatMap((r) => r.modules || [])
    const count = {}
    all.forEach((m) => { count[m.type] = (count[m.type] || 0) + 1 })
    const list = all.map((m) => {
      const base = MODULE_DEFS[m.type]?.label || m.type
      seen[m.type] = (seen[m.type] || 0) + 1
      return { value: m.id, label: count[m.type] > 1 ? `${base} ${seen[m.type]}` : base }
    })
    const inRows = new Set(list.map((m) => m.value))
    const virtual = [...modulesRef.current.keys()].filter((id) => !inRows.has(id)).map((id) => ({ value: id, label: VIRTUAL_LABELS[id] || id }))
    return [...list, ...virtual]
  }, [rows, modulesRef, adding])
  const labelOf = (id) => modules.find((m) => m.value === id)?.label || id

  const [pick, setPick] = useState({ from: '', fromPort: '', to: '', toPort: '' })
  const outs = portOptions(modulesRef.current.get(pick.from)?.outputs)
  const ins = portOptions(modulesRef.current.get(pick.to)?.inputs)
  const pickFrom = (from) => setPick((p) => ({ ...p, from, fromPort: portOptions(modulesRef.current.get(from)?.outputs)[0]?.value || '' }))
  const pickTo = (to) => setPick((p) => ({ ...p, to, toPort: portOptions(modulesRef.current.get(to)?.inputs)[0]?.value || '' }))
  const canAdd = pick.from && pick.fromPort && pick.to && pick.toPort

  return <>
    {connections.length === 0 && <span className="font-mono text-value text-text">No cables</span>}
    {connections.map((c) => (
      <RowAction key={`${c.toModuleId}:${c.toPort}`} label={`${labelOf(c.fromModuleId)} ${c.fromPort} → ${labelOf(c.toModuleId)} ${c.toPort}`}
        action={<Button variant="kolbox" iconOnly="x" aria-label="Remove cable" onClick={() => removeConnection(c.toModuleId, c.toPort)} />} />
    ))}
    {adding && <>
      <LabeledControl variant="kolbox" label="From">
        <Dropdown variant="kolbox" className="min-w-0 flex-1" options={placeholder('From module').concat(modules)} value={pick.from} onChange={pickFrom} ariaLabel="From module" />
        <Dropdown variant="kolbox" className="w-16" options={outs.length ? outs : placeholder('out')} value={pick.fromPort} onChange={(fromPort) => setPick((p) => ({ ...p, fromPort }))} ariaLabel="From port" />
      </LabeledControl>
      <LabeledControl variant="kolbox" label="To">
        <Dropdown variant="kolbox" className="min-w-0 flex-1" options={placeholder('To module').concat(modules)} value={pick.to} onChange={pickTo} ariaLabel="To module" />
        <Dropdown variant="kolbox" className="w-16" options={ins.length ? ins : placeholder('in')} value={pick.toPort} onChange={(toPort) => setPick((p) => ({ ...p, toPort }))} ariaLabel="To port" />
      </LabeledControl>
      <Button variant="kolbox" disabled={!canAdd} onClick={() => addConnection(pick.from, pick.fromPort, pick.to, pick.toPort)}>Add cable</Button>
    </>}
  </>
}

export default function RailRack({ rack, routing, current, onPick, zoom, onZoomChange, cableVisibility, onCableVisibility, cableLocked, onCableLocked, adding, onAdding }) {
  const { modulesRef } = useModuleRegistry()
  const modal = useModal()
  const library = useLibrary()
  const load = (name, p) => {
    if (p.rows) rack.loadPreset(p)
    routing?.loadPatch(p.connections || [])
    onPick?.(name)
  }

  return (
    <Rail variant="kolbox" side="right" aria-label="Rack" header={<RailHeader variant="kolbox" title="Rack" />}>
      <LabeledControlSection variant="kolbox" label="View">
        <LabeledControl variant="kolbox" horizontal label="Zoom">
          <Button variant="kolbox" iconOnly="minus" aria-label="Zoom out" onClick={() => onZoomChange?.(Math.max(0.5, (zoom || 1) - 0.1))} />
          <Input variant="kolbox" value={String(Math.round((zoom || 1) * 100))} suffix="%" inputMode="numeric" aria-label="Zoom" className="min-w-0 flex-1"
            onCommit={(v) => { const n = parseInt(v, 10); if (!isNaN(n)) onZoomChange?.(Math.min(2, Math.max(0.5, n / 100))) }} />
          <Button variant="kolbox" iconOnly="plus" aria-label="Zoom in" onClick={() => onZoomChange?.(Math.min(2, (zoom || 1) + 0.1))} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Cables">
          <Button variant="kolbox" iconOnly={cableLocked ? 'lock' : 'unlock'} aria-label="Cable lock" pressed={cableLocked} onClick={() => onCableLocked?.(!cableLocked)} />
          <Dropdown variant="kolbox" className="min-w-0 flex-1" value={cableVisibility} onChange={onCableVisibility} ariaLabel="Cable visibility"
            options={[{ value: 'on', label: 'On' }, { value: 'trans', label: 'Trans' }, { value: 'off', label: 'Off' }]} />
        </LabeledControl>
      </LabeledControlSection>

      <LabeledControlSection variant="kolbox" label="Patch table" end={action('plus', 'Add cable', () => onAdding?.(!adding))}>
        <PatchTable rows={rack.rows} adding={adding} />
      </LabeledControlSection>

      <LabeledControlSection variant="kolbox" label="Presets" end={
        <span className="flex gap-1">
          <Button variant="kolbox" tone="ghost" onClick={() => {
            const caseName = sessionStorage.getItem('caseName')?.replace(/^"|"$/g, '') || 'Untitled'
            const desc = sessionStorage.getItem('caseDescription')?.replace(/^"|"$/g, '') || ''
            savePatchFile(rack, routing?.connections || [], modulesRef, caseName, desc || undefined)
          }}>Export</Button>
          <Button variant="kolbox" tone="ghost" onClick={async () => {
            let patch
            try { patch = await loadPatchFile() } catch { await modal?.alert("That file isn't a Monitor patch."); return }
            if (!patch) return
            if (patch.name) sessionStorage.setItem('caseName', JSON.stringify(patch.name))
            if (patch.description) sessionStorage.setItem('caseDescription', JSON.stringify(patch.description))
            if (patch.rows) rack.loadPreset(patch)
            if (patch.connections) routing?.loadPatch(patch.connections)
          }}>Import</Button>
        </span>
      }>
        {Object.keys(patches).map((name) => (
          <NavRow size="xs" key={name} label={name} count={patches[name].connections?.length ?? 0} selected={name === current} onClick={() => load(name, patches[name])} />
        ))}
        {/* your saved patches (the library, plan 13 W7), after the presets; a save can go (a tombstone when signed in) */}
        {library.map((item) => (
          <RowAction key={item.id} label={item.name} count={item.data.connections?.length ?? 0} active={item.id === current} onClick={() => load(item.id, item.data)}
            action={<Button variant="kolbox" iconOnly="x" aria-label={`Delete ${item.name}`} onClick={async () => {
              if (!modal || await modal.confirm(`Delete ${item.name}?`, { okLabel: 'Delete' })) removeFromLibrary(item.id)
            }} />} />
        ))}
      </LabeledControlSection>
    </Rail>
  )
}
