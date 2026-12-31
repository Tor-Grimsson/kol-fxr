// The EFFECTS pack — the filter catalog (filters/) and the Effects tab, registered into the core
// through the seam (editor/packs.js). Owns the filter chain on photo and loop layers.
import { registerPack } from '../editor/packs'
import { FILTERS, filterById } from '../filters'
import { leadOf, restyle } from '../filters/families'
import { makeSweep } from '../filters/sweeps'
import { runChain, invalidateSource, stillOf } from '../filters/fxCore'
import { effectCategories, liveFilterGroups, liveFilterLabel } from '../editor/compose/inspectors/effectCategories'

export const effects = {
  FILTERS, filterById, leadOf, restyle, makeSweep, runChain, invalidateSource, stillOf, effectCategories, liveFilterGroups, liveFilterLabel,
  /* GPU tiers stay lazy — loaded when a chain first needs them */
  loadPixiPipeline: () => import('../filters/pixi/pipeline.js'),
  loadGlHost: () => import('../filters/gl/host.js'),
}

registerPack('effects', effects)
