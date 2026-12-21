# Session: Home and Labs in order (plan 115)

**Date:** 2026-12-21
**Agent:** Claude (Opus 5.5)
**Summary:** Plan 115 built and closed from his walk of Home, Library and Labs; KOL fixes made in kol-ds-ui source through the link, published by the kol-ds-ui session, and fxr bumped off the links.

## Changes Made

- Home: one Labs kind (Randomiser and Morph open in Labs), LYR orange, New from Generate/Tune gone, `?place=` takes folder ids; places list and Trash emptying after 30 days.
- Library: selection, stars and menu like Home's through KOL's new `CatalogListing`; Open and Duplicate beside the file title.
- Labs: Editor chrome (LeftRail with pages and layers, the Editor's right top row), a page is Effects or Generative, effect picker, picture card with From the app, Frame section (ratio, fill, focus), transport plus dice in the toolbar, Tools › Color Modes.
- Fills: Mesh and Freeform in fxr's gradients (`src/editor/compose/gradientRaster.js`); canvas gradient handles are KOL's `ObjectControlGradient` (`src/editor/compose/CanvasGradient.jsx`); old `GradientHandles.jsx` retired to `_local/retired/136-gradient-handles/`.
- FX: Tools › Color Modes colours the selected effect's colours (`src/fx/ColorModesFx.jsx`).
- KOL fixes in kol-ds-ui (search field, rail head ink, colour picker place, effect window, CatalogListing/Library/File, EffectSourceCard onApp); six narrating comments removed at the kol-ds-ui session's request.
- fxr bumped: kol-component 0.461.0, kol-shell 0.178.0, kol-theme 0.301.1; links to kol-ds-ui source replaced; build passes.
- Docs: Labs, Home, folders/trash/search, Library, layers, paints and FX screen updated; docs:check ok.

## Current State

### Working
- Every plan 115 phase checked in the browser; closing look in light and dark; build clean on published packages.

### Known Issues
- Labs' effect body still shows KOL's own roll buttons beside the dice.

## Next Steps
1. Push (package.json and lockfile changed).
2. His look at Home's grid/list switch (BrowseControlsViewIcons).
3. MenuPartsAndPickers-fxr ticket in the queue, on his word.
