# Plan — the Editor behaves like Figma: getting in and out, closing, typing

**Raised:** 2026-12-17, the user. Points verbatim, numbered here:
- P1: *"can you walk through editor and do basic ui behaviour figma checks?"*
- P2: *"click away to close open dialogs"*
- P3: *"enter when layer is selcte enters layer, shift enter goes back etc."*

**Status:** GO, 2026-12-17: *"yeah build a plan sure if you need and sent tickets"*. Built the same day, all but 3.2 and 6.1, which wait on KOL.
**Shape:** W › phase › list. A phase marked **(mine)** is the agent's suggestion.
**Laws carried:** KOL draws the controls; a KOL control is never patched here, a KOL gap is a ticket. Keys fxr already gives another job (N, S, G, M, D, `/`) keep it. Nothing starts playing by itself.
**How a phase closes:** on its acceptance line, by the walk's scripts in `_local/tmp/063-editor-figma-walk/` run again. One browser look when the plan closes, light and dark; dragging closes on a recording.

## What was walked, 2026-12-17

A page with a frame, rectangles, a group and a text, all drawn with real presses and keys at 1440 by 900, dark. About 100 behaviours, each compared with what Figma does, from knowledge of Figma and not side by side with it.

| Right already | |
|---|---|
| Selecting | Click, Shift click, marquee and Shift marquee, click away, Escape, right click, a locked layer ignored |
| In and out | Enter on one frame, Enter on a shape (its points), Shift+Enter from one layer to its frame |
| Moving | Arrows and Shift+arrows, Option drag copies, Shift and Option while resizing |
| Edit | Copy, cut, paste in place, Cmd+D in place, undo, delete, hide, lock, ungroup |
| Fields | A click selects the number, arrows step 1 and 10, Tab commits and goes on |
| Menus | Every menu closes on a click away and on Escape, and that click does nothing else |

## Built, 2026-12-17

- The acceptance lines pass by `accept.mjs`, `accept2.mjs` and `accept3.mjs` in the walk's folder, except 3.2 and 6.1 (tickets `PopoverClosesOnEmptyCanvas`, `RailFieldMathAndScrub`). Export was held open through a picture being written, not a video.
- `src/editor/compose/tree.js` holds the walk of the tree, checked by `tree.check.mjs`.
- Dragging was looked at in steps (`a-drag.png`), not on a recording: the test browser has no video encoder.
- Found, not in this plan: resizing a group changes its box and not the layers in it.

## W1 — Text can be typed (P1)

### 1.1 — A text can't be opened again on the canvas

- Cause, corrected while building: a press lifted a frame's layer out of its frame at once and drew it anew, so the second click landed on a new element and was no double click. On a small text the selection's handles also cover the letters.
- A double click acts on the selected layer under the pointer, whatever is drawn over it. Enter on a text opens it with its letters selected.
- Escape from an opened text keeps it selected.

**Acceptance:** a double click and Enter each put a caret in a text; typing changes it and arms no tool; a double click on a rectangle opens its points.

### 1.2 — What you type doesn't show until you finish

- Cause: a new text's box stays 8 wide while it is typed in, and takes its size only when the edit ends.

**Acceptance:** typing "World" shows five letters on one line as they are typed, with the box round them.

## W2 — In and out of layers (P3)

### 2.1 — Nothing on the canvas reaches inside a group

- Cause: the canvas's presses and keys look a layer up in the page's top list, and a group's layers are not in it. They can only be picked in Layers.
- Double click goes one level in, Cmd click goes straight to the layer, and inside a group a click picks its neighbours. Enter on a group selects its layers, Shift+Enter selects the group.

**Acceptance:** each of those five does it, two groups deep as well as one.

### 2.2 — Enter and Shift+Enter work on one layer only

- With several layers picked, Enter goes into each and Shift+Enter selects the frames or groups they are in.

**Acceptance:** Enter on a frame and a group selects the layers of both; Shift+Enter from two layers of a frame selects the frame.

### 2.3 — Tab does nothing

- Tab selects the next layer beside the one picked, Shift+Tab the one before, round the ends.

**Acceptance:** three Tabs from the first of three layers come back to it, in a frame and in a group.

### 2.4 — Select all takes everything

- Cause: Cmd+A lists every layer, so a frame and the layers in it are picked at once.
- With a layer picked it selects that layer's siblings; with nothing picked, the page's outer layers. Cmd+Shift+A turns the selection round among them.

**Acceptance:** from a layer in a frame, only that frame's layers are selected; from nothing, no layer inside a frame is.

### 2.5 — Shift click in Layers adds one row

- It selects the whole run of rows between the two, as Cmd click goes on adding one.

**Acceptance:** Shift click three rows down selects all the rows between.

## W3 — A click away closes it (P2)

### 3.1 — The Export window stays open

- It closes on a click away, on the canvas or a rail. A file being written is not cut off: the window stays until it is done.

**Acceptance:** Export closes on a press on the canvas, the left rail and the top bar, and stays open through a video export.

### 3.2 — The colour and style popovers stay open over empty canvas — with KOL, ticket `PopoverClosesOnEmptyCanvas`

- Cause: KOL's popover swallows a press on empty canvas and stays. A press on a layer or a rail closes it already.

**Acceptance:** one press on empty canvas closes the popover, and the selection is kept.

## W4 — Groups keep their place (P1)

### 4.1 — Grouping throws the layers out of their frame

- Cause: the group is added at the end of the page without its layers' frame (`groupLayers`, `src/editor/compose/state.jsx`). It falls back in at the next press.

**Acceptance:** Cmd+G on two layers of a frame leaves the group in that frame, where the upper of the two stood in Layers.

## W5 — Dragging (P1)

### 5.1 — Escape doesn't cancel, Shift doesn't hold a line

- Escape during a drag or a resize puts the layer back, with no undo step. Shift holds a move level or upright.

**Acceptance:** after Escape the layer's numbers are what they were and undo has nothing new; with Shift held, one of x and y does not change.

### 5.2 — Cmd+D after an Option drag doesn't repeat it (mine)

**Acceptance:** Option drag 200 down, then Cmd+D twice, gives copies 200 apart.

## W6 — Fields and names (P1)

### 6.1 — Number fields don't count — with KOL, ticket `RailFieldMathAndScrub`

- `100*2`, `10+5`, `80/2` and `(4+4)*3` in X each leave it as it was. Dragging a field's letter doesn't move its number.

**Acceptance:** the four sums give 200, 15, 40 and 24; dragging the X 40 to the right adds 40.

### 6.2 — Renaming starts from an empty field

- Cause: a layer never named has no name stored, so its field opens empty instead of holding "Rectangle". Cmd+R opens it too.

**Acceptance:** the field opens with the shown name selected, and leaving it unchanged stores nothing.

## W7 — Figma's keys that are free here (mine)

### 7.1 — Keys that do nothing today

| Key | Does |
|---|---|
| Shift+1, Shift+2, Shift+0 | Zoom to fit, to the selection, to 100% |
| Cmd+E | Flatten |
| Cmd+Option+G | Frame the selection |
| Cmd+Shift+E | Export |
| Option+A, D, W, S, H, V | Align left, right, top, bottom, centres |
| Cmd+\ | Hide or show the rails |
| Cmd+/ | Search, beside Cmd+K |

**Acceptance:** each does it once, shows in Shortcuts and in the keys table in the docs, and nothing else in the app had the key.

### 7.2 — Option shows the distance to the layer under the pointer

**Acceptance:** with one layer picked, holding Option over another draws the gap between them in pixels, equal to the difference of their X and Y edges.

## Not taken

- Figma's N (next frame) and K (scale): N clears a colour here, and scaling is a tool of its own.

## Order

1. **What is broken:** 1.1, 1.2, 4.1.
2. **His two:** 2.1, 2.2, 3.1, and the two KOL tickets filed (3.2, 6.1).
3. **The rest of selecting and dragging:** 2.3, 2.4, 2.5, 5.1, 6.2.
4. **Mine:** 5.2, 7.1, 7.2.
