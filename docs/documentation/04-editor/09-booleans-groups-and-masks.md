---
title: Booleans, Groups and Masks
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The four boolean operations, the live boolean layer and flatten, groups and ungroup, masks, and the shape builder, each with its key, its menu row and what it stores.
tags:
  - project/kol-fxr
  - editor/boolean
  - editor/groups
  - editor/masks
aliases:
  - booleans
  - groups
  - masks
  - boolean-ops
related:
  - "[[03-layers|layers]]"
  - "[[05-selection-and-the-layer-menu|selection and the layer menu]]"
  - "[[06-vector-editing|vector editing]]"
  - "[[08-auto-layout|auto layout]]"
sources:
  - src/editor/compose/boolean-ops.js
  - src/editor/compose/masks.js
  - src/editor/compose/state.jsx
  - src/editor/compose/vector/ShapeBuilder.jsx
  - src/editor/ui/MenuBoolean.jsx
  - src/editor/ui/MenuVector.jsx
  - src/editor/shell/properties/Sections.jsx
  - src/editor/shell/layers/LayerMenu.jsx
---

# Booleans, Groups and Masks

Three ways to combine layers, plus one way to cut them apart. A **boolean** merges closed shapes into one outline and stays live. A **group** holds layers that move together. A **mask** clips the layer below it. The **shape builder** turns overlapping shapes into the areas they cut.

## Booleans

Select two or more closed shapes or closed paths and pick an operation. The operands are wrapped in a `bool` layer and stay editable: the result is recomputed whenever a child changes.

| Operation | Result | Menu label |
|---|---|---|
| unite | The union of all | Unite |
| subtract | The bottom shape minus every shape above it | Subtract |
| intersect | Where all overlap | Intersect |
| exclude | Everything that is not an overlap (a ring) | Exclude |

4 operations.

| Where | How |
|---|---|
| Right rail header | Boolean operation (the glyph) applies the current op; its chevron opens the four-row menu |
| Vector menu | The four operations, Release boolean, Edit nodes, Shape parameters, Convert to path, Blend |
| On a selected boolean | The menu rows change the layer's own `op`, the current one checked |

| Rule | Detail |
|---|---|
| Who can join | A closed path of 3 or more nodes; a rect, ellipse, triangle, polygon or star; another boolean with a child. Locked layers are left out of a new boolean but a locked child inside one still counts |
| Order | Operands are the layer z-order, bottom first |
| Where it lands | At the topmost operand's place in the stack, adopting the bottom operand's paint |
| Geometry | Curve-true: real bezier paths, no flattening. A result with a hole (subtract, exclude) holds the largest ring as `nodes` and the rest as `holes`, drawn even-odd |
| An empty result | A disjoint intersect still wraps, boxed to the operands' joint box, so the boolean stays selectable |
| Children | Stored in group-relative coordinates; a boolean's children do not draw alone |

| Verb | Key or row | Does |
|---|---|---|
| Release boolean | Vector menu; right-click | The boolean is replaced in place by its children at their canvas positions, z-order kept, the boolean's turn and flip composed in; the children are selected |
| Flatten | Right-click, Flatten; `Cmd+Shift+O` on a boolean (Convert to path) | Bakes the result to one closed path layer |
| Convert to path | `Cmd+Shift+O` | A shape becomes an editable path: flip and rotation are baked into the nodes; one way, tracked in history |

A boolean can only hold what contributes: reparenting anything else into it is refused, because it would silently vanish from the result.

## Groups

| Verb | Key | Does |
|---|---|---|
| Group | `Cmd+G`; Layer, Group selection; right rail More, Group selection; right-click | Any selection, one layer or a frame alone too. The layers become the children of a `group` layer at the box that holds them all, in coordinates relative to it; the group is selected |
| Ungroup | `Cmd+Shift+G` | A group, or a frame holding layers, is replaced by its children with the group's rotation and flip composed in, so ungrouping changes nothing on screen; the children are selected |
| Move in or out | Drag in Layers | Reparents; coordinates go through the canvas space so nothing moves. Cycles are refused |
| Auto layout on a group | `Shift+A`, the Auto layout section | See [[08-auto-layout\|auto layout]] |

`Cmd+G` and `Cmd+Shift+G` are always the editor's: the browser's Find never opens on them, whatever is selected. A group is a container: its children draw inside it, one step in the Layers list. The group's default name is Layer.

## Masks

A shape, a path or a frame set as a mask clips the layer directly below it in the stack.

| Verb | Where | Does |
|---|---|---|
| Use as mask | Right rail header (the half-filled glyph), right-click, Layer, Use as mask | The selected layer gets `isMask: true`; the layer below it gets `maskedBy` its id |
| Mask layer | Layer menu | The same on a pair or one layer |
| Release mask | The header button when the layer is a mask, right-click, Layer menu | Clears `isMask` and every `maskedBy` that points at it |

| Rule | Detail |
|---|---|
| Who can mask | `canMask`: not locked and with a closed outline (a frame masks with its box) |
| What draws | The mask layer is hidden; each masked layer is given its clip in its own local px (`resolveMasks`) |
| Reach | Top-level layers only; the mask's own rotation and skew are not folded into its outline |
| Both stay layers | An ordinary layer each; release clears the two keys |

## The shape builder

Two or more overlapping shapes selected, `M` (or the vector strip's More, Shape builder): the areas they cut each other into show over the canvas. Drag across areas to merge them, Alt-click one to remove it. The selected layers become plain paths, one per area left, as one undo entry. Details in [[06-vector-editing|vector editing]].

## Build notes

- The operations are `BOOLEAN_OPS` in `src/editor/compose/boolean-ops.js`; the join rule is `isBooleanable`. Geometry runs through paper.js.
- A mask is set with `isMask: true` on the layer, and `maskedBy` its id on the layer below. The mask rule is `canMask`; the clip is `resolveMasks` (in `src/editor/compose/masks.js`).
- A boolean wraps its operands in a `bool` layer; a group is a `group` layer.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/boolean-ops.js` | `BOOLEAN_OPS`, `isBooleanable`, `hasBooleanGeometry`, `booleanCombine`, `computeBoolean`, `computeBooleanCached`, `refitBoolLayer`, `partitionLayers`, `uniteGeos` |
| `src/editor/compose/masks.js` | `canvasOutline`, `canMask`, `resolveMasks` |
| `src/editor/compose/state.jsx` | `booleanGroup`, `flattenSelected`, `releaseBoolean`, `convertShapeToPath`, `groupLayers`, `ungroupLayer`, `reparentLayer` |
| `src/editor/ui/MenuBoolean.jsx`, `MenuVector.jsx` | The boolean menu and the Vector menu rows |
| `src/editor/shell/properties/Sections.jsx` | The header actions (Use as mask, Boolean operation, Edit object) |
| `src/editor/shell/layers/LayerMenu.jsx` | The right-click rows (Group, Flatten, Use as mask, Release mask, Release boolean) |
| `src/editor/compose/vector/ShapeBuilder.jsx` | The shape builder |
