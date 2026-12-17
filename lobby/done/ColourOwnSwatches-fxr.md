# ColourOwnSwatches-fxr — no brand swatches: the user's saved palettes, hex only, a neutral new pattern

**Staged:** 2026-12-16, from kol-ds-ui (plan-2026-12-16-colour-tokens 4.2)
**Change:** code, no bump needed

## The problem

fxr ships KOL's brand colours as its own swatches and reads them from CSS. His words, 2026-12-16: *"kol-fxr could just set their own hex values as stored? they dont need to link or import some arbitary css for that?"*, *"fxr shouldnt even have anything saved I just realised, I should save my own, as a user."*, *"palette generator should not pick from saved css files. it should just work with hex, user sets it, not css in the background"*. KOL's brand ramps and brand sheet are leaving (marked `@deprecated 2026-12-16`; their home is kol-branding's `kol-brand`, ticket `BrandColoursHome-branding`).

## The fix

- Drop the `kol-brand-color.css` import (`src/index.lib.css:48`) and the `kol-color-handback.css` import (`src/editor/kolbox.css:31`) if nothing then needs it.
- Ship no brand swatches: `src/editor/modes/pattern/state.jsx` (`DEFAULT_COLOR_TOKENS` and the token list), `modes/palette/pools.js` (`RAMP` and the pools), `shell/properties/Pattern.jsx` (`ROW_WARM`, `ROW_GREY`). The user's saved palettes take their place.
- The palette generator works only on hex values the user sets, with no CSS reads: `resolveCssVar` goes from `pools.js`.
- A new pattern starts in a neutral ink and ground.
- A file saved with a brand token name (`--kol-color-blue-400` and its kind) is read as its hex, so it opens looking the same.
- The folder star in `src/editor/pages/Home.jsx:557` names `--kol-accent-secondary`; use the accent (`--kol-accent-primary`).
- Also found: `src/deck/` (`slideDoc.js`, `layouts.js`, `sets.js`, `RailDeckInserts.jsx`, `DeckStage.jsx`, `SlideRenderer.jsx` and the checks) reads `--grey-*`; it holds those values as its own data, or takes them from kol-branding.

## Definition of done

- [x] 0 reads of `--kol-color-<hue>-<n>` or `--grey-<n>` in `src/`, and no import of `kol-brand-color.css`.
- [x] 0 `resolveCssVar` calls in the palette generator.
- [x] A file saved before the change opens with the same colours.
- [x] Receipt to kol-ds-ui.

## ✅ RESOLUTION — 2026-12-16 · no bump

No brand swatches: pools.js keeps one seed pool on a neutral six; the pattern's swatches and random colours are the user's saved ones (kol.editor.swatches), else a rolled OKLCH pair; resolveCssVar gone from the generator; kol-brand-color.css and kol-color-handback.css no longer imported. Old files: src/editor/color/legacyColors.js turns the retired token names into their hex on open (checked: a draft with var(--kol-color-red-200) opened as #AD5038). The deck keeps its own greys (GREYS in slideDoc.js, defined on the slide), reading nothing from KOL. The folder star stays on --kol-accent-secondary, still yellow in the kolbox variant, until StarredColourRole gives it a role; the accent-primary swap would have made it blue.

**Remainder here:** none — kol-ds-ui none.

