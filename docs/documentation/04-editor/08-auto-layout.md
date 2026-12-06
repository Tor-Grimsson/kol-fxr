---
title: Auto Layout
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: A frame or a group that lays its members out as a stack: direction, gap, padding, alignment, sizing, wrap, how it reflows after every write, and Shift+A.
tags:
  - project/kol-fxr
  - editor/auto-layout
aliases:
  - auto-layout
  - autolayout
related:
  - "[[02-pages-and-frames|pages and frames]]"
  - "[[03-layers|layers]]"
  - "[[09-booleans-groups-and-masks|booleans, groups and masks]]"
sources:
  - src/editor/compose/autoLayout.js
  - src/editor/compose/autoLayout.check.mjs
  - src/editor/shell/properties/AutoLayout.jsx
  - src/editor/compose/state.jsx
---

# Auto Layout

Auto layout makes a **frame** or a **group** lay its members out as a stack, the way Figma's does. The members are the layers carrying a frame's `frameId`, or a group's `children`, in list order (bottom first). Add, remove, resize, reorder or drag a member and the stack reflows; no one calls it by hand.

## Turn it on

| Where | What happens |
|---|---|
| `Shift+A` on a frame | Auto layout on, its stack read off where its layers sit |
| `Shift+A` on layers | They are wrapped in a new white frame that hugs them; direction, order and gap are read off how they lie |
| `Shift+A` on a group among several layers | The group is wrapped as one layer |
| `Shift+A` on a group alone | The group takes auto layout itself |
| The Auto layout section's head button, unlit | The same as `Shift+A` |
| The head button, lit, or the Free form flow | Auto layout off |

Frames do not nest, so a frame in a selection of several layers is left out of the wrap. One write, one undo step; the frame is selected.

## The Auto layout section

It shows in the right rail for a frame and for a group.

| Control | Sets (`autoLayout.`) | Values |
|---|---|---|
| Flow, four buttons in one strip | `direction` | Free form (turns auto layout off), Vertical layout, Horizontal layout, Grid layout |
| Wrap, at the flow row's right | `direction` | A toggle between `horizontal` and `wrap`; dimmed on the vertical flow |
| Alignment, the nine-point box | `alignX`, `alignY` | 0, 0.5, 1 each (left or top first). Two field rows tall; the picked point draws the flow's three bars |
| W and H, a frame's, under the flows | the frame's size, `sizeW`, `sizeH` | The Layout section's fields, here while auto layout is on (a frame has no Layout section then) |
| Resize to fit, at the W and H row's right | `sizeW`, `sizeH` | Both to hug |
| Gap | `gap`, `gapMode` | 0 or more. Its menu holds the number and Auto: Auto spreads the members over a fixed size, first and last at the padding; a typed number turns it back |
| Auto layout settings, at the gap's right | `stacking` | First on top (the list's top member is laid first) or Last on top |
| Columns (grid only) | `cols` | 1 or more, 2 unset. Members fill row by row; a column is as wide as its widest member and a row as tall as its tallest, or the room shared evenly on a fixed axis |
| Line gap (wrap and grid) | `lineGap` | the gap between lines or rows; unset reads as Gap |
| Horizontal padding | `padding.left` and `padding.right` | Reads Mixed when they differ |
| Vertical padding | `padding.top` and `padding.bottom` | Reads Mixed when they differ |
| Individual padding, at the padding row's right | each of `padding`'s four sides | Opens one field a side (left, top, right, bottom); a second press folds them back |
| Clip content, a frame's, at the section's end | `clip` | In the Layout section while auto layout is off |

W and H carry their sizing in the field when it applies: a chevron at the field's end opens the modes while the size is fixed, and a mode that is not fixed stands there as its tag (Hug, Fill) with the number quiet.

| On | Options | Written to |
|---|---|---|
| A container's W and H | Fixed, Hug | `autoLayout.sizeW`, `sizeH` |
| A member's W and H | Fixed, Hug (a text and a group only), Fill | `layoutW`, `layoutH`; a text writes `resizing` as well |

Hug is offered where it means something: a container's own size, a text (its auto width and height) and a group. A plain shape's size is its own, so it has Fixed and Fill.

## What the reflow does

The stack is laid out again after every layer write, the one place every write passes. The maths takes a container box and its members in, and gives the members' boxes and the container's size out.

| Case | Result |
|---|---|
| Three 100 wide members, gap 10, padding 20, hugging | x at 20, 130, 240; the frame hugs to 360 wide |
| A Fill member in a fixed 500 frame | Takes the leftover: 500 minus 40 padding minus 200 minus 20 gap is 240 |
| Wrap in a fixed 260 frame | Two per line; the second line goes below, spaced by Line gap |
| Drag one member | It takes the place in the order its centre reaches; while the drag is live it follows the pointer and the others make room, and none for it once its centre is outside the container |
| Drop a layer into the stack | It joins at the place its centre is over; from outside the box (a drop from the Layers list) it keeps its place in the order |
| Resize a hugging container by hand | It turns Fixed on that axis |
| Resize a Fill member by hand | It turns Fixed |
| Set a member to Fill on an axis its container hugs | The container turns Fixed there |
| A turned container | Lays members out in its own turned box and grows from its own top left corner |
| A member turned against its container | Takes its turned footprint in the stack and keeps its own size |
| A path member | Its nodes follow its new size, as a resize scales them |
| A group inside an auto layout group | Laid out first; the outer one hugs it |

A container's flip is not read: a flipped auto layout frame lays out as if unflipped.

## What the check holds

A check asserts every row of the table above (the stacks, fill, wrap and line gap, vertical centring, the nine-dot grid, live drags, hand resizes, groups and nested groups, a frame turned 30 degrees, a member turned 90, Shift+A reading direction and mean gap, and the sizing options giving a rectangle Fixed and Fill, a text Fixed, Hug and Fill, a container Fixed and Hug).

## Build notes

- The reflow is `reflowAutoLayout(prev, next, { live })` in `src/editor/compose/autoLayout.js`, run from `setLayersTracked` in `state.jsx`. `layoutStack` is the maths. Shift+A reads the stack with `inferStack`; the sizing options are `sizingOptions`.
- Run the check with `node src/editor/compose/autoLayout.check.mjs`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/autoLayout.js` | `AUTO_LAYOUT`, `autoLayoutOf`, `layoutStack`, `reflowAutoLayout`, `inferStack` |
| `src/editor/compose/autoLayout.check.mjs` | The maths and the reflow as assertions |
| `src/editor/shell/properties/AutoLayout.jsx` | The section, `sizingOf`, `sizingOptions` |
| `src/editor/compose/state.jsx` | `addAutoLayout` (Shift+A), the reflow call in `setLayersTracked` |
