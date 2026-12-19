// RackView — renders the eurorack case with modules in rows

import { memo, useMemo, useState, useRef, useEffect } from 'react'
import { ModuleInitContext } from '../hooks/useModuleEnabled'
import { MODULE_DEFS } from '../modules/registry'
import { findFreeOffset } from '../hooks/useRackState'
import { RackCase, RackRow, RackSlot, RackSlotArrows } from '@kolkrabbi/kol-hardware'
import { ModuleEditContext } from '../modules/utility/Module.jsx'
import { useModuleMenu } from './MenuModule.jsx'

/* the case, its rows, the slots and their move keys are KOL's (kol-hardware; kol-ds-ui plan-2026-12-09-fxr-forks-home
   4.3); where a module may move, the dwell and the menu stay here */
const ARROW_LABELS = { left: 'Move left', right: 'Move right', up: 'Move up', down: 'Move down' }

// Minimum dwell before arrows SWITCH from one module to another. First hover
// (no arrows visible yet) shows instantly — only the cross-module jump waits.
const SWITCH_DWELL_MS = 400

const ModuleSlot = memo(function ModuleSlot({ mod, row, rowIdx, rows, caseHp, editMode, siblingIdx, siblingCount, activeArrowsId, requestActivate, cancelActivate, onSendToWorkbench, onSwapInRow, onMoveToRow, onOpenMenu }) {
  const def = MODULE_DEFS[mod.type]
  if (!def) return null
  const Comp = def.component
  const u = def.u || 3
  const editCtx = editMode ? { editMode: true, onRemove: () => onSendToWorkbench(mod.id), hp: mod.hp } : null
  const active = editMode && activeArrowsId === mod.id

  let arrows = null
  if (active) {
    const targetHeight = u === 1 ? '1u' : '3u'
    const above = rows[rowIdx - 1]
    const below = rows[rowIdx + 1]
    const aboveRow = above && above.height === targetHeight && findFreeOffset(above.modules, mod.hp, caseHp) !== null ? above : null
    const belowRow = below && below.height === targetHeight && findFreeOffset(below.modules, mod.hp, caseHp) !== null ? below : null
    arrows = {
      onLeft: siblingIdx > 0 ? () => onSwapInRow(row.id, mod.id, 'left') : null,
      onRight: siblingIdx >= 0 && siblingIdx < siblingCount - 1 ? () => onSwapInRow(row.id, mod.id, 'right') : null,
      onUp: aboveRow ? () => onMoveToRow(mod.id, aboveRow.id) : null,
      onDown: belowRow ? () => onMoveToRow(mod.id, belowRow.id) : null,
    }
  }

  /* the clip lifts while the move keys show, so the edge-centred chevrons can overflow the panel */
  return (
    <RackSlot
      hp={mod.hp}
      u={u}
      overflow={!!arrows}
      /* each module is its own layer: a light or a slider that moves used to repaint the whole case, its 1040 rail holes
         with it (12 frames a second, 57 with this; plan 105 4.2). Not while the move keys hang over the neighbours */
      style={arrows ? undefined : { willChange: 'transform' }}
      data-module-id={mod.id}
      /* right-click: the module menu (plan 16 W2) — in and out of edit mode */
      onContextMenu={(e) => onOpenMenu(e, { mod })}
      onMouseEnter={() => { if (editMode) requestActivate(mod.id) }}
      onMouseLeave={() => { if (editMode) cancelActivate(mod.id) }}
    >
      <ModuleEditContext.Provider value={editCtx}>
        <ModuleInitContext.Provider value={mod.state}>
          <Comp id={mod.id} init={mod.state} />
        </ModuleInitContext.Provider>
      </ModuleEditContext.Provider>
      {arrows && <RackSlotArrows {...arrows} labels={ARROW_LABELS} />}
    </RackSlot>
  )
})

const RackRowContent = memo(function RackRowContent({ row, rowIdx, rows, caseHp, editMode, activeArrowsId, requestActivate, cancelActivate, onSendToWorkbench, onSwapInRow, onMoveToRow, onOpenMenu, rowRefs }) {
  const sorted = useMemo(() =>
    [...row.modules].sort((a, b) => a.offset - b.offset),
    [row.modules]
  )
  return (
    <RackRow height={row.height}>
      <div
        ref={el => { if (el) rowRefs.current[row.id] = el }}
        style={{ display: 'flex', width: '100%', height: '100%', gap: 2, alignItems: 'flex-start' }}
      >
        {sorted.map((mod, idx) => (
          <ModuleSlot
            key={mod.id}
            mod={mod}
            row={row}
            rowIdx={rowIdx}
            rows={rows}
            caseHp={caseHp}
            editMode={editMode}
            siblingIdx={idx}
            siblingCount={sorted.length}
            activeArrowsId={activeArrowsId}
            requestActivate={requestActivate}
            cancelActivate={cancelActivate}
            onSendToWorkbench={onSendToWorkbench}
            onSwapInRow={onSwapInRow}
            onMoveToRow={onMoveToRow}
            onOpenMenu={onOpenMenu}
          />
        ))}
      </div>
    </RackRow>
  )
})

export default memo(function RackView({ rows, caseHp, editMode, onSendToWorkbench, onSwapInRow, onMoveToRow, onDelete, rowRefs }) {
  const menu = useModuleMenu({ onPark: onSendToWorkbench, onDelete })
  // Shared across all ModuleSlots — only one module shows arrows at a time.
  // Once arrows are up on module A, they stay until another module dwells for
  // SWITCH_DWELL_MS. A glancing pass over B cancels its pending switch and
  // leaves A's arrows in place.
  const [activeArrowsId, setActiveArrowsId] = useState(null)
  const pendingRef = useRef({ id: null, timer: null })

  // When edit mode turns off, drop arrows. When it turns on, seed arrows on
  // the 2nd module in the first 3u row — that position generally has both
  // left and right neighbours, so the user immediately sees both swap arrows.
  useEffect(() => {
    if (!editMode) { setActiveArrowsId(null); clearPending(); return }
    if (activeArrowsId != null) return
    for (const row of rows) {
      if (row.height !== '3u' || row.modules.length < 2) continue
      const sorted = [...row.modules].sort((a, b) => a.offset - b.offset)
      setActiveArrowsId(sorted[1].id)
      return
    }
    // Fallback: any row, first available module.
    for (const row of rows) {
      if (row.modules.length === 0) continue
      const sorted = [...row.modules].sort((a, b) => a.offset - b.offset)
      setActiveArrowsId(sorted[0].id)
      return
    }
  }, [editMode])
  useEffect(() => clearPending, [])

  function clearPending() {
    if (pendingRef.current.timer) clearTimeout(pendingRef.current.timer)
    pendingRef.current = { id: null, timer: null }
  }

  const requestActivate = (id) => {
    // Fast path: nothing active yet → show instantly, no dwell.
    if (activeArrowsId == null) {
      clearPending()
      setActiveArrowsId(id)
      return
    }
    if (activeArrowsId === id) { clearPending(); return }
    if (pendingRef.current.id === id) return
    clearPending()
    pendingRef.current.id = id
    pendingRef.current.timer = setTimeout(() => {
      setActiveArrowsId(id)
      pendingRef.current = { id: null, timer: null }
    }, SWITCH_DWELL_MS)
  }

  const cancelActivate = (id) => {
    // Mouse left this module before the switch timer fired — cancel, keep
    // whatever arrows are currently up.
    if (pendingRef.current.id === id) clearPending()
  }

  return (
    <div
      data-rack-view
      // Leaving the rack cancels any pending switch but leaves the current
      // arrows up — they're an edit-mode affordance and persist until either
      // another module takes over or edit mode is turned off.
      onMouseLeave={clearPending}
    >
    <RackCase hp={caseHp}>
      {rows.map((row, rowIdx) => (
        <RackRowContent
          key={row.id}
          row={row}
          rowIdx={rowIdx}
          rows={rows}
          caseHp={caseHp}
          editMode={editMode}
          activeArrowsId={activeArrowsId}
          requestActivate={requestActivate}
          cancelActivate={cancelActivate}
          onSendToWorkbench={onSendToWorkbench}
          onSwapInRow={onSwapInRow}
          onMoveToRow={onMoveToRow}
          onOpenMenu={menu.openAt}
          rowRefs={rowRefs}
        />
      ))}
    </RackCase>
    {menu.element}
    </div>
  )
})
