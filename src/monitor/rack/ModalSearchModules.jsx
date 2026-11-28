// ModalSearchModules — ⌘K "add module" (plan 14 W2: "use categories … so it would be a two step modal"; plan 61 W6 on
// kolbox's search modal, picture 11). Categories and sizes first; a pick swaps the list to that category's modules,
// Backspace on an empty field goes back. Typing searches every module, grouped by category. The ShellSearchOverlay
// version is in `_tmp/2026-11-28-monitor-own-chrome/src/monitor/rack/ModuleSearch.jsx`.
import { useEffect, useState } from 'react'
import { CommandOverlay } from '@kolkrabbi/kol-component'
import { MODULE_DEFS, CATEGORIES } from '../modules/registry'
import { TOTAL_HP } from '../modules/utility/eurorack'

const title = (s) => s[0].toUpperCase() + s.slice(1)

const MODULE_ROWS = Object.entries(MODULE_DEFS).map(([type, def]) => ({
  id: type, label: def.label, hint: `${def.hp}HP ${def.u}U`, group: title(def.category), hp: def.hp, u: def.u, category: def.category,
}))

/* the drill-ins: the five categories, then the two sizes */
const COUNT = (pick) => MODULE_ROWS.filter(pick).length
const SCOPES = [
  ...CATEGORIES.map((c) => ({ id: `cat:${c}`, label: title(c), group: 'Categories', pick: (m) => m.category === c })),
  { id: 'u:1', label: '1U', group: 'Size', pick: (m) => m.u === 1 },
  { id: 'u:3', label: '3U', group: 'Size', pick: (m) => m.u !== 1 },
].map((s) => ({ ...s, hint: `${COUNT(s.pick)} modules` }))

/* the first row of the module's height with room for it */
function findCompatibleRow(rows, mod, capacity = TOTAL_HP) {
  const targetHeight = mod.u === 1 ? '1u' : '3u'
  return rows.find((r) => r.height === targetHeight && r.modules.reduce((s, m) => s + m.hp, 0) + mod.hp <= capacity)
}

/* rows with a `group` word as the overlay's titled groups, in the order the groups first come */
const grouped = (list) => {
  const groups = []
  for (const r of list) {
    let g = groups.find((x) => x.title === r.group)
    if (!g) groups.push((g = { title: r.group, rows: [] }))
    g.rows.push(r)
  }
  return groups
}

export default function ModalSearchModules({ open, onClose, rows, capacity, onAdd }) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState(null)
  const [active, setActive] = useState(0)
  /* a module with no row to land in is a disabled row, skipped by ↑↓, never added */
  const roomed = (list) => list.map((m) => (findCompatibleRow(rows, m, capacity) ? m : { ...m, disabled: true, disabledHint: 'no room' }))
  const q = query.trim().toLowerCase()
  const list = q
    ? roomed(MODULE_ROWS.filter((m) => m.label.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.category.includes(q)))
    : scope ? roomed(MODULE_ROWS.filter(scope.pick)).map((m) => ({ ...m, group: scope.label })) : SCOPES
  const groups = grouped(list)
  /* the lit row: the first that can run, each time the list changes */
  const first = Math.max(0, list.findIndex((r) => !r.disabled))
  useEffect(() => { setActive(first) }, [q, scope, open]) // eslint-disable-line react-hooks/exhaustive-deps

  /* back to all modules: Backspace on the empty field (the field keeps its keys, so this listens first) */
  useEffect(() => {
    if (!open || !scope || query) return undefined
    const on = (e) => { if (e.key === 'Backspace') { e.preventDefault(); setScope(null) } }
    window.addEventListener('keydown', on, true)
    return () => window.removeEventListener('keydown', on, true)
  }, [open, scope, query])

  const close = () => { setQuery(''); setScope(null); onClose() }
  return (
    <CommandOverlay variant="kolbox"
      open={open}
      onClose={close}
      query={query}
      onQueryChange={setQuery}
      placeholder="Search modules…"
      groups={groups}
      active={active}
      onActive={setActive}
      onSelect={(item) => {
        const s = SCOPES.find((x) => x.id === item.id)
        if (s) return setScope(s)
        const row = findCompatibleRow(rows, item, capacity)
        if (row) onAdd(item.id, row.id)
        close()
      }}
    />
  )
}
