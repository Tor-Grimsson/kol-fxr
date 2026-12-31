# Session: The gradient in Labs, radius handles, KOL's new names

**Date:** 2026-12-31
**Agent:** Grim (Claude Opus 5.6)
**Summary:** Plan 121 is built: every colour row in Labs takes the Editor's gradient. Both inbox tickets are closed: KOL's renamed parts, and corner radius handles on the Editor's canvas.

## Changes Made

### Gradients in Labs (plan 121)
- `src/loops/lib/paints.js`, `paintedLoop.js`, `src/loops/penrose/crisp.js`, `host.js`, `src/loops/gl/paint3d.js`: one way to lay a gradient on a piece's colour, for flat pieces, simulations and 3D. `<key>Paint` holds it; no gradient draws as before.
- Rail: `src/editor/labs/Params.jsx`, `Parts.jsx`, `GradientRow.jsx`: the Editor's paint row, picker and canvas handles. Line Swell got Colors, Ink and Ground rows.
- Finish has a Gradient on 15 simulations, and on Droste and Apollonius diagram, which make their own hues (`toneTable`). A gradient whose ends differ runs there and back round Droste.
- Morphs and crossfades carry each step's gradients.
- `src/editor/kolbox.css`: `xs` switches are 12 by 8, and the Finish picker's one-item kind menu is hidden. Both stand in for KOL until ticket `SwitchXsAndRowStatesFromLabs` is answered.

### Lobby
- `KolNames1231-fxr`: `ChassisEditor`, `ChassisHome`, `FilesList`, icons `home` and `file`, through `src/`, docs and `scripts/figma/`. kol-component 0.479.0, kol-shell 0.193.0, kol-icons 0.89.0, kol-framework 0.99.0, kol-theme 0.317.0.
- `SelectionRadiusHandlesAndPixelSnap`: `src/editor/compose/CanvasArea.jsx` drags a rectangle's corner radius, all four or one with Alt, 0 to half the shorter side, one undo step. Flipped and turned ones too.

## Current State

### Working
- Tried in Labs and the Editor on the desk; Home, Morph, FX, Morfx, Type and Deck open without errors on the new packages.
- The inbox is empty.

### Known Issues
- Gradients on a colour are untried on the phone, in the Editor and in exports.
- Under a gradient a few older simulations' trails shift by 1 to 4 levels of 255 (boids, layered, attractor, aizawa, thomas).

## Next Steps
1. When KOL's fix for the `xs` switch and the kind menu is out, take the two rules at the end of `src/editor/kolbox.css` out.

## Amended — 2026-12-31

- `docs/documentation/04-editor/05-selection-and-the-layer-menu.md`: the radius handles, and `Alt` for one corner.
- `docs/documentation/04-editor/07-paints-and-stroke.md`: a broken link fixed.
- `docs/documentation/17-phone/02-the-rest-of-the-app-on-a-phone.md`: `ChassisEditorDocked` for the old name. No documentation is owed.
