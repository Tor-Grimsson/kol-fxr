/**
 * The palette generator's one pool (ColourOwnSwatches-fxr, 2026-12-16): the user's own hex. fxr ships no brand
 * swatches and reads no colour from CSS; the generator works from the hex the user sets, the first slot its seed.
 * A new file starts on NEUTRAL, an ink and a ground. A file saved with an older pool id (`brand`, `all-light`, a
 * single hue) opens on this pool with the colours it saved. The brand ramps this file held are in
 * `_local/retired/129-brand-swatches/`.
 *
 *   colors    — the hex eligible for sampling (none: the seed drives the harmony)
 *   defaults  — the six slots (primary, secondary, light, dark, accent, background)
 */

/* an ink and a ground, and the greys between */
const NEUTRAL = ['#1F1F1F', '#5C5C5C', '#F2F2F2', '#141414', '#8F8F8F', '#FAFAFA']

export const POOLS = [
  {
    id: 'seed',
    label: 'Seed color',
    colors: [],
    defaults: NEUTRAL,
    isSeed: true,
  },
]

export const MODES = [
  { id: 'random',              label: 'Random'      },
  { id: 'monochromatic',       label: 'Mono'        },
  { id: 'analogous',           label: 'Analogous'   },
  { id: 'complementary',       label: 'Complement'  },
  { id: 'triadic',             label: 'Triadic'     },
  { id: 'doubleComplementary', label: 'Double comp' },
]
