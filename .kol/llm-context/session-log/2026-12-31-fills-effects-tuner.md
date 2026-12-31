# Fills, effects, keyframes and the Tuner

**Date:** 2026-12-31
**By:** the kol-ds-ui session and its agents, on the owner's word

Built from `kol-ds-ui/.kol/llm-context/plan-2026-12-31-fills-effects-tuner.md`, on kol-component 0.480.0, kol-theme 0.318.0, kol-shell 0.194.0 and kol-hardware 0.19.0. All folders are free again, `src/editor/compose`, `src/typelab` and `src/fx` too.

- **Fill:** Shader is a kind, with eight shaders (`src/loops/shader/`). They are saved as Generator fills. The plus adds a fill at once. The selection frame hides while a fill's handles are out. Pattern has a layout, size, softness, offset and stroke.
- **Keyframes:** with the timeline open, values in the rail and in a shader fill have a diamond (`src/editor/params/keyframes.jsx`). The timeline lists keys inside fills.
- **Effects:** a flat menu of 13, then a picker with pictures and a search. Dither, ASCII, Dots, Glow and Adjustment are one row each with a Style (`src/filters/families.js`); saved ids are unchanged. Tune and Form are in the layer's right-click menu.
- **Tuner:** types in the left rail, tabs in the right, KOL's handles on the board, ranges past zero. The open settings are kept in the draft (`src/lyr/keptForms.js`).
- **Ellipse and type lab:** Start, Sweep and Ratio handles; three mirroring buttons for picked points.

Seen in the browser once: the eight shaders, a Clouds fill after a reload, keys on X and on a fill, the type lab, the effects menu and picker, both Tuner views, a Generate draft after a reload. The `.check.mjs` files were not run; the Tuner's `parity.fixture.json`, `canvas.check.mjs` and `rules.check.mjs` are out of date.

## Left open

- No diamond on frames, several selected layers, W and H of a path or group, single corner radii, or a generator's dropdowns and switches. Align and flip can write over keys.
- Frame and page fills offer no Shader.
- Labs' settings list draws no row for a colour with opacity or a ramp.
- Back then Forward to a new form file can show it as the unnamed draft, and Done then writes to the draft.
