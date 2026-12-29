import { RailRandomiser as KolRailRandomiser } from '@kolkrabbi/kol-component'
import {
  allScopeParams, computeFilterRoll, computePresetRoll, computeRoll, deriveScopes, effectHost, groupById, loopById, openFiles, pack,
  presetLayerPatch, presetsInGroup, resolvedChain, rollEffectsOn, rollScopeOn, setAppSetting, setRollScope, transport, useAppSettings,
  useComposeFile, useComposeState, useLabsKeys, useRollSeed,
} from './engine.js'
import { useClock } from '../labs/Transport.jsx'
import { generatePatch, randomGenerate, rollGenerate } from '../generate/labsGenerate'
import { presetsOf } from '../../generate/index.js'
import { effectCategories, iconOf, useRailCap } from './Screens.jsx'
import { GENERATIVE_TREE } from './engine.js'

/* The randomiser's control panel is KOL's `RailRandomiser` (kol-component 0.422.0). fxr builds its `engine` from the layer
   on the stage (the rolls, the chain, the clock, save and download; mobile's WorkRandomiser reads the same one) and keeps R and Shift+R (useLabsKeys). fxr's panel is
   in `_local/retired/102-fxr-48-to-kol/`. */
export function useRandomiserEngine(layer) {
  const { updateLayer, addFilter, removeFilter, aspect } = useComposeState()
  const { onExportPng } = useComposeFile()
  const cap = useRailCap()
  const clock = useClock()
  const seed = useRollSeed(layer)
  useAppSettings()

  const reset = () => {
    if (layer?.type === 'generate') { updateLayer(layer.id, generatePatch(layer, layer.genStyle, layer.genPreset)); return }
    const preset = layer?.type === 'loop' && presetsInGroup(layer.loopGroup).find((p) => p.id === layer.presetId)
    if (preset) updateLayer(layer.id, presetLayerPatch(preset, layer.loopGroup))
  }
  const isLoop = layer?.type === 'loop'
  const isGen = layer?.type === 'generate'
  const schema = isLoop ? (loopById(layer.loopId)?.params ?? []) : []
  const rollAll = () => {
    if (isGen) { updateLayer(layer.id, rollGenerate(layer, seed.take())); return }
    if (!isLoop) return
    updateLayer(layer.id, computeRoll(layer, allScopeParams(schema, layer), seed.take(), { withFilters: true }))
  }
  useLabsKeys(reset, rollAll)
  if (!layer) return null

  const resolved = resolvedChain(layer)
  const chain = resolved.map((stage, i) => {
    const view = { ...layer, ...stage.params, id: layer.id }
    return { key: stage.key ?? i, label: stage.def?.label ?? stage.id, scopes: stage.def ? deriveScopes(stage.def.params, view) : [], view }
  })
  const scopes = isLoop ? deriveScopes(schema, layer) : []
  return {
    kind: isLoop ? 'loop' : isGen ? 'generate' : 'media',
    title: isLoop ? groupById(layer.loopGroup).label : isGen ? 'Generate' : 'Media',
    subtitle: isLoop ? layer.presetLabel : isGen ? layer.genLabel : null,
    scopes,
    rollScope: (scope) => updateLayer(layer.id, computeRoll(layer, scope.params, seed.take(), { stripNoRandom: !!scope.motion })),
    rollAll,
    shufflePreset: () => { const patch = computePresetRoll(layer, seed.take()); if (patch) updateLayer(layer.id, patch) },
    genPreset: () => { const ps = presetsOf(layer.genStyle); const s = seed.take(); const p = ps[s % ps.length]; updateLayer(layer.id, { ...generatePatch(layer, layer.genStyle, p?.id), _rollSeed: s }) },
    genStyle: () => updateLayer(layer.id, randomGenerate(layer, seed.take())),
    reset,
    retrigger: () => transport.rewind(),
    chain,
    removeEffect: (i) => removeFilter(layer.id, i),
    rollStage: (i, sc) => {
      const patch = computeRoll(chain[i].view, sc.params, seed.take(), { stripNoRandom: !!sc.motion })
      const bare = resolved.map(({ def: _def, ...s }) => s)
      updateLayer(layer.id, { filters: bare.map((s, j) => (j === i ? { ...s, params: { ...s.params, ...patch } } : s)) })
    },
    rollFilters: () => { const filters = computeFilterRoll(layer, seed.take()); if (filters) updateLayer(layer.id, { filters }) },
    effectable: effectHost(layer).effectable,
    motion: pack('motion'),
    clock,
    save: () => openFiles({ focusName: true }),
    download: () => onExportPng(2),
    aspect,
    rollScopes: {
      scopes: scopes.map((s) => ({ id: s.id, label: s.label, on: rollScopeOn(s.id) })),
      onScope: setRollScope, effects: rollEffectsOn(), onEffects: (on) => setAppSetting('rollEffects', !!on),
    },
    generators: GENERATIVE_TREE,
    iconOf,
    effectCategories: effectCategories(layer, resolved),
    addEffect: (id) => addFilter(layer.id, id),
    transport,
    cap,
  }
}

export default function RailRandomiser({ layer, ...props }) {
  return <KolRailRandomiser engine={useRandomiserEngine(layer)} {...props} />
}
