# SelectionRadiusHandlesAndPixelSnap: the selection lands on whole pixels, and its corners carry radius handles for you to drag

**staged:** 2026-12-31, from a kol-ds-ui session
**Release:** kol-component 0.478.0
**Change:** one branch in the editor's pointer router and two props on the single selection's `SelectionOverlay`

His words, comparing the editor with Figma at the same zoom: "do the shape containers corner boxes in editor snap to pixel? I see them changing ratio on zoom?" and, of Figma: "it also gives you corner control on screen, and if you hold alt you get individual control."

## What KOL now gives
All of it is in `SelectionOverlay`'s `variant="corners"` build (`packages/component/src/utilities/SelectionOverlay.jsx`, the header comment has the detail).

- **The snap.** With no rotation, the line and the four squares land on whole device pixels at any zoom and pan: every square 6 by 6, the line one even width. Nothing to do here: it works from the `scale` you already pass. It needs `scale` to be the layer's true screen scale, which `useScreenScale()` is. A rotated box, or one inside a rotated group, draws as before.
- **`radius`**: a number, or four numbers in the order NW, NE, SE, SW (the order of `layer.radii`). Set, and with `showHandles` on, a round handle stands inside each corner: a 10 screen px white disc with a 1 px accent edge, in from the corner along the diagonal by that corner's radius on screen, 12 px at the least. They hide when the box's shorter side is under 34 screen px. Unset, none are drawn.
- **The four names.** Each radius handle carries `data-handle="RAD-NW"`, `"RAD-NE"`, `"RAD-SE"` or `"RAD-SW"`.
- **`radiusActive`**: `'NW'`, `'NE'`, `'SE'`, `'SW'` or `'all'`. While set, a chip beside the handle reads `Radius 10` (that corner's value, rounded; NW's for `'all'`) and the box's rounded outline is drawn. Unset, neither.

The part draws only. It has no drag of its own.

## What is fxr's to build
1. **The router.** `src/editor/compose/CanvasArea.jsx:661` turns every `data-handle` that is not `ROT` into `resize-${dir}`. A `RAD-*` name must be caught before that line and start a radius drag, one undo entry (`beginTransaction`, `commitTransaction`), as the resize does.
2. **The drag.** It sets the shape's corner radius from the pointer's distance in from the dragged corner, in the layer's own space (rotation and flips as `ShapeHandles.jsx` already does for its dots). By default all four corners take the value (`radius`, `radii: null`). While Alt is held only the dragged corner changes (`radii`, as `Properties.jsx:463` writes them). Read Alt on every move, so it can be pressed and let go during the drag.
3. **The clamp.** The radius is never under 0 and never over half the box's shorter side.
4. **Pass it back.** On the single selection's overlay (`CanvasArea.jsx:2153`) pass `radius={Array.isArray(l.radii) ? l.radii : l.radius ?? 0}` for the layers that have a corner radius, and `radiusActive` during the drag: the corner's name with Alt held, `'all'` without. Leave both unset for every other overlay (hover, a multi-selection's members, the frame, the deck).

## Not asked
- The star's and polygon's radius dot in `ShapeHandles.jsx` stays as it is; this is the rectangle's four corners. If you want the two to be one thing, that is his call.
- `src/deck/DeckStage.jsx:50` reads `data-handle` too. It sees no `RAD-*` name until it passes `radius`.

## Done when
- [x] kol-component bumped to 0.478.0.
- [x] A selected rectangle shows four round handles inside its corners at any zoom; a text layer and a multi-selection show none.
- [x] A drag on one rounds all four corners, the chip reads `Radius N` and the Properties rail's radius field follows; one undo puts it back.
- [x] With Alt held only the dragged corner changes, and `layer.radii` holds four values.
- [x] The radius stops at half the shorter side.
- [x] At 37%, 80%, 133%, 250% and 370% the four squares of an unrotated selection measure the same whole-pixel size (`getBoundingClientRect()` times `devicePixelRatio`).

## ✅ RESOLUTION: 2026-12-31

`src/editor/compose/CanvasArea.jsx`: a `RAD-*` press starts a radius drag, one undo step, all four corners or the dragged one with Alt, 0 to half the shorter side. The handles stand on an unlocked rectangle alone. A flipped or turned one works in its own corners. Verified in the Editor: the drag, Alt, undo, the clamp, no handles on a text or on several layers, and four squares of one size at 37, 80, 133, 250 and 370 percent.
