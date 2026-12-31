import {
  EffectBody as KolEffectBody, EffectChips as KolEffectChips, EffectSourceCard, StackCards as KolStackCards, EFFECT_TABS,
} from '@kolkrabbi/kol-component'
import * as engine from './engine.js'
import { categoryOf, paramTab, resolvedChain } from './engine.js'
import { leadOf } from '../../filters/families'
import { InputList, ModulateList, ParamList } from './Params.jsx'
import { SweepStack } from './Parts.jsx'
import { pickMedia } from '../shell/windows/WindowMediaPicker.jsx'
import { useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'
import { APP_PICTURES } from '../app/sampleMedia.js'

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

/* the list holds an effect once, so a stage in any of its styles shows as that effect (filters/families.js) */
const CHIPS_ENGINE = { ...engine, resolvedChain: (layer) => resolvedChain(layer).map((s) => ({ ...s, id: leadOf(s.id) })) }
export function EffectChips(props) {
  return <KolEffectChips engine={CHIPS_ENGINE} {...props} />
}

/* a picture from the app, the media bucket (From library) or an upload (plan 115 4.2, his P10); Camera stays */
export function SourceCard(props) {
  const { updateLayer } = engine.useComposeState()
  const [app, setApp] = useState(null)
  return (
    <>
      <EffectSourceCard engine={engine} onLibrary={(layerId) => pickMedia({ layerId })} onApp={(id, el) => setApp({ id, el })} {...props} />
      <Menu aria-label="From the app" anchor={app?.el} open={!!app} placement="right-start" onClose={() => setApp(null)}
        groups={[APP_PICTURES]} onSelect={(r) => { updateLayer(app.id, { src: r.src, srcType: 'image' }); setApp(null) }} />
    </>
  )
}

/* in Labs a picture's fit is the Frame section's Fill (pages/Labs.jsx, plan 115 4.3), so the body leaves it out; the
   Editor's Parameters keep it */
const LABS_ENGINE = { ...engine, PHOTO_SCHEMA: engine.PHOTO_SCHEMA.filter((p) => p.key !== 'fit') }
export default function EffectBody(props) {
  return <KolEffectBody engine={props.editor ? engine : LABS_ENGINE} parts={PARTS} {...props} />
}
