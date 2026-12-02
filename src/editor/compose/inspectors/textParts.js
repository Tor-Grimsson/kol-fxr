/* What the text rail reads from the old TextPanel.jsx, which nothing mounts (it left with plan 77 W1 for
   _local/retired/080-w1-dead-code/): the keys Typography owns, the family switch's patch and the size list. */
import { clampWeight, stylesFor, isOutlineFamily, FAMILY_JB } from '../../modes/type/families'

/* Keys the Inspector's text sections own: Parameters filters these OUT of the text layer's schema-driven view (one home
 * per control). */
export const TEXT_TAB_KEYS = new Set([
  'text', 'width', 'weight', 'case', 'italic', 'textAlign', 'size', 'tracking', 'lineHeight',
  'axisBlend',
])

/* Family switch: one patch that keeps the weight legal in the target family: an outline family clamps it into its axis,
 * JetBrains claims the 'mono' width and its static weights, Google snaps weight to the family's nearest available stop. */
export function familyPatch(layer, familyId) {
  const patch = { family: familyId }
  const styles = stylesFor(familyId)
  if (isOutlineFamily(familyId)) {
    if (layer.width === 'mono') patch.width = undefined
    patch.weight = clampWeight(familyId, layer.weight ?? 600)
    patch.weight2 = clampWeight(familyId, layer.weight2 ?? 900)
  } else if (familyId === FAMILY_JB) {
    patch.width = 'mono'
    if (![400, 500, 600].includes(layer.weight)) patch.weight = 400
  } else {
    const weights = styles.map((s) => s.patch.weight)
    if (!weights.includes(layer.weight)) {
      patch.weight = weights.reduce((best, w) =>
        Math.abs(w - (layer.weight ?? 400)) < Math.abs(best - (layer.weight ?? 400)) ? w : best, weights[0] ?? 400)
    }
  }
  return patch
}

export const SIZE_PRESETS = [12, 16, 24, 32, 48, 64, 96, 128, 160, 192, 256, 320]
