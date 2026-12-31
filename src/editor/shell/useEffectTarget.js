import { useComposeState } from '../compose/state'
import { findLayerDeep } from '../compose/helpers'
import { bareChain } from '../compose/filterChain'
import { effectHost } from '../compose/inspectors/effectCategories'
import { pack } from '../packs'

const fx = () => pack('effects')
const filterById = (id) => fx()?.filterById(id) ?? null
/* an effect with styles is in the chain under any of them (filters/families.js) */
const leadOf = (id) => fx()?.leadOf(id) ?? id

/**
 * The selected layer as an effect target (plan 28 § 4b), one rule for the menus. Engine (GL) filters need a pixel
 * source: photo layers AND 2d loop layers get the full catalog, other positioned layers the canvas set; engine loops
 * take the canvas + pixi tiers but never a GL engine stage. One engine stage max. With no target the whole catalog
 * shows, greyed. The menu rows that stood beside it are in `_local/retired/224-deck-slide-shape-window-drop-zone/LiveFilterRows.jsx`.
 */
export function useEffectTarget() {
  const { layers, selectedId, addFilter, updateLayer } = useComposeState()
  const layer = selectedId && selectedId !== 'canvas' ? findLayerDeep(layers, selectedId) : null
  const target = layer && ['shape', 'text', 'pattern', 'path', 'loop', 'misc', 'photo'].includes(layer.type) ? layer : null
  const chain = target ? bareChain(target) : []
  const hasEngine = chain.some((s) => filterById(s.id)?.kind === 'engine')
  /* the one rule (compose/inspectors/effectCategories.js effectHost, plan 77 W1): a picture fill takes the GL engines too */
  const engineHost = !!target && effectHost(target).engineHost
  const options = (fx()?.FILTERS ?? []).filter((f) => !target || f.kind !== 'engine' || (engineHost && !hasEngine))
  return {
    target, chain, options,
    inChain: (id) => chain.some((s) => leadOf(s.id) === leadOf(id)),
    apply: (f) => {
      if (!target) return
      addFilter(target.id, f.id)
      window.dispatchEvent(new CustomEvent('kol:open-effects'))
    },
    clear: () => target && updateLayer(target.id, { filters: [] }),
  }
}
