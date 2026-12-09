/* A Morph step from a catalog preset or from the generator on the stage. Kept from the rail's old picker, whose window is
   now kol-component's StepPicker (wrapped in morphScreen/StepPicker.jsx); the old file is in _local/retired/102-fxr-48-to-kol/. */
import { groupOfPreset, loopById, presetParams } from '../../loops/registry'
import { pickParams } from './morphStore'

export function stepFromPreset(p) {
  const group = groupOfPreset(p.id)
  const schema = loopById(p.loop)?.params ?? []
  return { loopId: p.loop, loopGroup: group, presetId: p.id, presetLabel: p.label, params: pickParams(presetParams(p), schema), source: { kind: 'preset', id: p.id, label: p.label } }
}
export function stepFromLayer(layer) {
  const schema = loopById(layer.loopId)?.params ?? []
  return { loopId: layer.loopId, loopGroup: layer.loopGroup, presetId: layer.presetId, presetLabel: layer.presetLabel, params: pickParams(layer, schema), source: { kind: 'stage', label: layer.presetLabel || 'Stage' } }
}
