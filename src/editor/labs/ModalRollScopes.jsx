import { ModalRollScopes as KolModalRollScopes } from '@kolkrabbi/kol-component'
import { deriveScopes, rollEffectsOn, rollScopeOn, setAppSetting, setRollScope, useAppSettings } from './engine.js'

/* "What Settings rolls" is KOL's `ModalRollScopes` (kol-component 0.422.0): one switch per scope the lab has and one for
   Effects, the app settings `rollScopes` and `rollEffects` every Randomize all reads. fxr's window, and the engine's
   RollScopesDialog it replaced (no caller), are in `_local/retired/102-fxr-48-to-kol/`. */
export default function ModalRollScopes({ open, onClose, schema, layer }) {
  useAppSettings()
  if (!open) return null
  const scopes = deriveScopes(schema ?? [], layer).map((s) => ({ id: s.id, label: s.label, on: rollScopeOn(s.id) }))
  return <KolModalRollScopes open onClose={onClose} scopes={scopes} onScope={setRollScope} effects={rollEffectsOn()} onEffects={(on) => setAppSetting('rollEffects', !!on)} />
}
