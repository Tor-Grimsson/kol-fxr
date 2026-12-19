import { Button, ButtonGroup, LabeledControlSection } from '@kolkrabbi/kol-component'
import { computeRoll, deriveScopes, resolvedChain, useComposeState, useRollSeed } from './engine.js'
import { computeFilterRoll } from '../params/rolls.jsx'
import { PhoneRolls } from '../phone/PhoneParts.jsx'
import { usePhone } from '../phone/phone.js'

/* THE RANDOMISER IN LABS (plan 103 4.1 on a phone, plan 105 3.6 on a desk too): its rolls are a tab of Labs' right rail, so
   nothing stands over the picture being rolled. `all` is the big roll, `groups` the rest, `grid` the nine (Variations.jsx). */
export default function Rolls({ all, onScopes, groups, grid }) {
  const phone = usePhone()
  const shown = groups.filter((g) => g && g.rows.length)
  if (phone) return <PhoneRolls all={all} onScopes={onScopes} groups={grid ? [{ rows: [{ label: grid.on ? 'Back to one' : 'Nine at once', run: grid.toggle }] }, ...shown] : shown} />
  return (
    <div data-rolls>
      <LabeledControlSection variant="editor">
        <div className="flex items-center gap-1">
          <Button variant="accent" iconLeft="dices" className="min-w-0 flex-1" onClick={all}>Randomize all</Button>
          {onScopes && <Button iconOnly="nav-settings" aria-label="What Randomize all rolls" onClick={onScopes} />}
        </div>
        {grid && <Button variant="secondary" className="w-full" pressed={grid.on} aria-pressed={grid.on} onClick={grid.toggle}>{grid.on ? 'Back to one' : 'Nine at once'}</Button>}
      </LabeledControlSection>
      {shown.map((g, i) => (
        <LabeledControlSection key={g.label ?? i} variant="editor" label={g.label}>
          <ButtonGroup layout="grid">
            {g.rows.map((r) => <Button key={r.label} variant="secondary" className="min-w-0" onClick={r.run}>{r.label}</Button>)}
          </ButtonGroup>
        </LabeledControlSection>
      ))}
    </div>
  )
}

/* the effects on a piece, as the Randomiser rolls them: which effects, then each one's own scopes */
export function useChainRolls(layer) {
  const { updateLayer } = useComposeState()
  const seed = useRollSeed(layer)
  const chain = resolvedChain(layer)
  if (!chain.length) return []
  const rollStage = (i, sc) => {
    const patch = computeRoll({ ...layer, ...chain[i].params, id: layer.id }, sc.params, seed.take(), { stripNoRandom: !!sc.motion })
    updateLayer(layer.id, { filters: chain.map(({ def: _def, ...s }, j) => (j === i ? { ...s, params: { ...s.params, ...patch } } : s)) })
  }
  return [
    { label: 'Effects', rows: [{ label: 'Randomize', run: () => { const filters = computeFilterRoll(layer, seed.take()); if (filters) updateLayer(layer.id, { filters }) } }] },
    ...chain.map((stage, i) => ({ label: stage.def?.label ?? stage.id, rows: (stage.def ? deriveScopes(stage.def.params, { ...layer, ...stage.params, id: layer.id }) : []).map((sc) => ({ label: sc.label ?? sc.id, run: () => rollStage(i, sc) })) })),
  ]
}

/* a picture's rolls are its effects' */
export function PictureRolls({ layer }) {
  const groups = useChainRolls(layer)
  return <Rolls all={groups[0]?.rows[0].run} groups={groups.slice(1)} />
}
