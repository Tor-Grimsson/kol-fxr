/* A LOOP'S COLOURS AS THE EDITOR'S PAINT ROWS (plan 120 2.2): the numbers behind Parts.jsx RailColors. A colour setting
   `<key>` has an opacity when the schema holds a range `<key>Opacity` (the simulations' roles, penrose/host.js
   COLOR_PARAMS). The row reads it as a percent of that range's top, and the stored number stays in the range's own
   units (0 to 5 on a simulation), so a saved file draws as it did. */
export const opacityParam = (schema, key) => (schema ?? []).find((q) => q.key === `${key}Opacity` && q.type === 'range') ?? null
export const percentOf = (stored, max) => (Math.min(max, Math.max(0, Number(stored) || 0)) / max) * 100
export const storedOf = (percent, max) => Math.round((Math.min(100, Math.max(0, percent)) / 100) * max * 100) / 100
/* the eye: hidden is the stored 0 (the host swaps a hidden role for the background), and the value it had is kept in
   `_layerPrev` under the colour's key, as the Layers list kept it */
export const hidePatch = (layer, key, stored) => ({ [`${key}Opacity`]: 0, _layerPrev: { ...(layer._layerPrev ?? {}), [key]: stored } })
export const showPatch = (layer, key, op) => ({ [`${key}Opacity`]: layer._layerPrev?.[key] || op.default || op.max })
