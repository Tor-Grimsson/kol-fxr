# Plan — fxr takes KOL's new colour and gradient parts

**Raised:** 2026-12-21, his message: "I made gradient tools and new color picker and more, its in DS. you shoud talke it? does it need to come in through ticket to import?"
**Status:** DRAFT — 2026-12-21. Nothing built. Waits on: kol-ds-ui `plan-2026-12-20-freeform-gradient` W6 (the demo page's pickers, mesh and Freeform into `@kolkrabbi/kol-component`), on his yes there.
**Shape:** W › phase › list.
**Laws carried:** kol-ds-ui ARCHITECTURE §10: KOL owns every drawn part (pickers, handles, the gradient drawing); fxr owns the layer model, the renderer and export. No ticket: fxr is linked to the KOL source, so a part in the package is in fxr's build; a part only on the DS demo page is not, until the DS moves it. KOL source edits from here only on his yes.
**How a phase closes:** on its measurable acceptance line. One look in light and dark when the plan closes; anything that moves on a recording.

Where things stand (read 2026-12-21): fxr's fill picker is KOL's `PopoverPaint` and `PopoverSolid` (`src/editor/ui/PopoverPaint.jsx`); its gradient handles are fxr's own (`src/editor/compose/GradientHandles.jsx`). KOL's package already exports `PickerFill`, `ObjectControlGradient`, `OverlayGradientHandles`, `drawMesh` and `drawFreeform`, which fxr does not use. The newest pickers, the growing mesh and Freeform (points, spread, lines, the fold) are on the DS demo page (`_local/reference/parts/picker-fill.jsx`, `freeform.js`, `mesh.js`).

## W0 — The list

### 0.1 — What fxr draws itself that KOL now draws
- One row per colour or gradient part fxr uses or keeps its own copy of (pickers, swatches, gradient handles, the gradient drawing, the colour row), with its KOL counterpart and whether that counterpart is in the package or only on the demo page.
- Acceptance: every fxr file importing a colour or gradient part is in the list (a script counts the imports, 0 missing); each row names its KOL part or "none".

## W1 — The picker

### 1.1 — The Fill picker is KOL's PickerFill
- fxr's Fill, Stroke and Text colour open KOL's `PickerFill` (solid, linear, radial, angular, diamond, mesh, Freeform, image), with fxr's colour library and eyedropper handed in as today.
- `PopoverPaint.jsx` keeps only the host glue; the retired fork goes to `_local/retired/`.
- Acceptance: every paint kind the old picker made opens and saves the same layer value (deep equal on 20 saved files); 0 console errors; the picker's computed colours equal the DS demo page's in light and dark (0 changes).

## W2 — Gradients on the canvas

### 2.1 — The handles are KOL's
- Linear, radial, angular and diamond handles on the canvas are `OverlayGradientHandles` (and `ObjectControlGradient` in the rail); `GradientHandles.jsx` retires.
- Acceptance: dragging a stop 100px moves it 100px in the layer's value (within 1px); the drawn fill before and after the swap differs by 0 pixels on 10 files.

### 2.2 — Mesh and Freeform as fills
- A shape, a path, text and a frame take a mesh or a Freeform fill: the layer keeps KOL's value as it is, fxr's renderer draws it with `drawMesh` and `drawFreeform`, and export (PNG, SVG as a raster, video) draws the same.
- The points are edited on the object (freeform plan W5): press to add, Delete to take away, drag to move.
- Acceptance: a mesh and a Freeform fill saved and reopened deep equal; the canvas and the PNG export differ by 0 pixels; adding a point on the object adds 1 to the value's points.

## W3 — Where else fxr draws colour

### 3.1 — The same picker everywhere a colour is picked
- FX's colour rows, Labs, the Randomiser, Type, the Tuner and Monitor use the same KOL colour row and picker, with no local copies left.
- Acceptance: a search for fxr-local picker parts finds 0; each screen's colour row opens the picker (a script presses each, 0 errors).

## W4 — Look once, the plan closes
- Light and dark: a shape with each paint kind, Freeform being edited on the object (a recording), the picker beside the rail.
