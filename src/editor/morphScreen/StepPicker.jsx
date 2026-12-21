import { useMemo } from 'react'
import { groupById, groupOfPreset, loopById, useLabsLayer } from '../labs/engine.js'
import { addStep, isToolPreset, loadLibrary, loopSnapshot, pickParams, PRESETS, setMorph, stepFromLayer, stepFromPreset, useMorph } from './engine.js'
import { StepPicker as KolStepPicker } from '@kolkrabbi/kol-component'

/* The add-step picker is KOL's `StepPicker` (kol-component 0.422.0); fxr builds the rows and makes the step. fxr's window
   is in `_local/retired/102-fxr-48-to-kol/`. Open while the store's `picker` is set (the Steps plus sets it, as the real slot).
   Rows, in order: Current stage (the generator on the stage, while it can be a step), My files (saved labs files),
   then every catalog preset under its generator. In Blend mode after a first step only that generator is listed (one
   schema to tween). The empty field lists the stage, My files and one row per generator; a generator opens its
   presets, All categories goes back; a query searches every row. A pick adds the step and closes; the first step also
   puts its generator on the stage. Up, Down and Enter move and pick, as the search modal's. */
function stepFromFile(item, loopId) {
  const l = loopId ? loopSnapshot(item, loopId) : (item.layers ?? []).find((x) => x?.type === 'loop')
  if (!l) return null
  const schema = loopById(l.loopId)?.params ?? []
  return { loopId: l.loopId, loopGroup: l.loopGroup, presetId: l.presetId, presetLabel: l.presetLabel, params: pickParams(l, schema), source: { kind: 'file', id: item.id, label: item.name || 'Untitled' } }
}

export default function StepPicker() {
  const morph = useMorph()
  const { layer, setOnly } = useLabsLayer()
  const open = !!morph.picker
  const only = morph.mode === 'blend' ? morph.loopId : null
  const stageOk = layer?.type === 'loop' && (morph.steps.length < 2 || morph.editing != null)

  const { rows, make } = useMemo(() => {
    const rows = [], make = new Map()
    if (!open) return { rows, make }
    if (stageOk && (!only || layer.loopId === only)) {
      rows.push({ id: 'stage', label: layer.presetLabel || 'Current stage', group: 'Current stage', hint: groupById(layer.loopGroup)?.label })
      make.set('stage', () => stepFromLayer(layer))
    }
    for (const it of (loadLibrary().preset ?? []).filter((x) => !x.shipped && x.mode !== 'rules')) {
      if (it.mode === 'morph' || !(only ? loopSnapshot(it, only) : (it.layers ?? []).some((x) => x?.type === 'loop'))) continue
      const id = `file:${it.id}`
      rows.push({ id, label: it.name || 'Untitled', group: 'My files' })
      make.set(id, () => stepFromFile(it, only))
    }
    for (const p of PRESETS) {
      if (isToolPreset(p) || (only && p.loop !== only)) continue
      const id = `preset:${p.id}`
      rows.push({ id, label: p.label, group: groupById(groupOfPreset(p.id))?.label ?? p.loop, hint: p.sub, category: true })
      make.set(id, () => stepFromPreset(p))
    }
    return { rows, make }
  }, [open, only, stageOk, layer])

  const onClose = () => setMorph({ picker: null })
  const onPick = (row) => {
    const step = make.get(row?.id)?.()
    if (!step) return
    if (morph.steps.length === 0) setOnly('loop', { loopGroup: step.loopGroup, presetId: step.presetId, presetLabel: step.presetLabel, loopId: step.loopId, ...step.params })
    addStep(step)
    onClose()
  }
  return <KolStepPicker open={open} onClose={onClose} rows={rows} onPick={onPick} />
}
