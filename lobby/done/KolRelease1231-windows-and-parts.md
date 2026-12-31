# KolRelease1231-windows-and-parts: KOL 0.480.0 is in, and fxr can drop its own copies

**staged:** 2026-12-31, from a kol-ds-ui session
**Release:** kol-component 0.480.0, kol-theme 0.318.0, kol-shell 0.194.0, kol-hardware 0.19.0 (all on npm)
**Change:** fxr's own copies of parts KOL now has can go; nothing breaks if they stay

## What changed in KOL
- `Output` (kol-component): one box with a picture in it, for every output, preview and thumbnail. `OutputFrame` (kol-shell) is its old name for one release.
- `WindowFrame` takes `output` as data and a list with a search, icons and groups. `WindowGenerator`, `MotionWindow`, `WindowColorModes`, `WindowExport` and `WindowExportFrame` keep their props.
- The choice control, the checkbox and the switch have the looks from Figma. `Switch size="xs"` is 20 by 12.
- `OverlayMark`: one drawing for every canvas handle. `.kol-mesh-point`, `.kol-control-gradient-dot` and `.kol-media-ring` are old names for one release.

## What fxr can do
1. `WindowClip` can become content of `WindowFrame`: its preview column is `output`.
2. The eight parts KOL filled for fxr's audit can replace fxr's own copies. The list is in kol-ds-ui `docs/operations/10-figma/17-fxr-audit.md`.
3. Plan 121's two stand-ins can go: the hidden menu of 2.2 and the switch sized in `src/editor/kolbox.css`.

The rest of this release is used by kol-ds-ui's plan `plan-2026-12-31-fills-effects-tuner.md`, which builds in kol-fxr itself and leaves its own log.

---

## ✅ RESOLUTION: 2026-12-31

On KOL's parts now, at kol-component 0.480.0:
- `output` of `WindowFrame`: the clip window's preview (`WindowClip`).
- `AssetGrid tiles`: Line Swell, From a picture, the Tuner's two roll grids, Type's saved sketches.
- `Output`: the picture block in Labs and the photo's in the Editor.
- `Tree groups`: the insert lists of the Editor and the deck.
- `SelectionOverlay`: `snap` in the Editor and the deck, `distance` in the Editor, `area` in the Editor and in Type.
- `RailHeader file`: FX's file name and its saved line.
- `OffOn` and `RollScopes`: Labs.
- The switch's own size is out of `src/editor/kolbox.css`: KOL's 20 by 12. `Gaps.jsx` is in `_local/retired/203-canvas-distance-lines/`.

Kept, with the reason:
- The rule that hides "Gradient type": `PickerFill`'s `GradientBar` in 0.480.0 draws that menu with one kind in the list too. Goes when KOL leaves it out for one kind.
- The About text: KOL's opens in the middle of the window, fxr's beside its button.
- From and to under Motion: fxr's fields drag to change, `FieldRange` does not.
- The Editor's file name: KOL's `LeftRail` takes it as a node, with the main menu's mark before it.
- The dashed box while a frame is drawn: `area` is a plain line.

Seen in the browser: every part above but Type's saved sketches, which had none to show.
