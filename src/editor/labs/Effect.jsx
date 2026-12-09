import {
  EffectBody as KolEffectBody, EffectChips as KolEffectChips, EffectSourceCard, StackCards as KolStackCards, EFFECT_TABS,
} from '@kolkrabbi/kol-component'
import * as engine from './engine.js'
import { categoryOf, paramTab, resolvedChain } from './engine.js'
import { InputList, ModulateList, ParamList } from './Params.jsx'
import { SweepStack } from './Parts.jsx'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'

/* The effect page's settings are KOL's `EffectBody` (kol-component 0.423.0, Effect and Motion tabs over the layer's
   filter chain), on fxr's engine module and its schema renderers. `effectTitle` stays fxr's. fxr's panel is in
   `_local/retired/102-fxr-48-to-kol/`. */
export { EFFECT_TABS }

const PARTS = { ParamList, InputList, ModulateList, SweepStack }

export function effectTitle(layer) {
  if (layer.fxGroup) return 'Effects'
  const chain = resolvedChain(layer)
  const stage = chain.find((s) => !s.def?.first)
  return stage && categoryOf(stage.id) !== 'halftone' ? stage.def.label : null
}

export function StackCards(props) {
  return <KolStackCards ParamList={ParamList} paramTab={paramTab} {...props} />
}

export function EffectChips(props) {
  return <KolEffectChips engine={engine} {...props} />
}

export function SourceCard(props) {
  return <EffectSourceCard engine={engine} onLibrary={(layerId) => pickMedia({ layerId })} {...props} />
}

export default function EffectBody(props) {
  return <KolEffectBody engine={engine} parts={PARTS} {...props} />
}
