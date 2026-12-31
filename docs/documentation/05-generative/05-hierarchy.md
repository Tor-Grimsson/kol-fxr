---
title: The content hierarchy
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: The four levels (method, type, category, preset) that every generative family sits in, the 13 Generative types with their categories and preset counts, and where each level is drawn in the app.
tags:
  - project/kol-fxr
  - domain/generative
  - domain/architecture
  - editor/loops
aliases:
  - hierarchy
  - 01-hierarchy
  - 05-hierarchy
  - documentation/01-hierarchy/INDEX
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[07-labs|Labs]]"
  - "[[09-morph|Morph]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[INDEX|Generative]]"
  - "[[10-interface|Interface]]"
sources:
  - src/loops/taxonomy.js
  - src/loops/registry.js
  - src/editor/labs/catalog.js
  - src/editor/labs/Generative.jsx
  - src/editor/morph/presets.js
  - src/editor/shell/MenuBar.jsx
covers:
  - the four levels
  - the 13 Generative types, their families, categories and preset counts
  - the other sections of the Labs rail
---

# The content hierarchy

Every preset sits four steps deep: a method, a type of that method, a category of that type, then the preset. Each step is a short list, so several hundred presets never show as one list.

```
METHOD  >  TYPE  >  CATEGORY  >  PRESET
```

The data is the generative tree (types, as registry family ids), the registry's `presetsInGroup` and each preset's `sub` field (categories), and the presets themselves. The registry stayed a flat list of families; the taxonomy puts the types back over it.

## The four levels

| Level | What it is | Where it comes from | Where it is drawn |
|---|---|---|---|
| Method | A way of working: Effects, Generative, Morph, Vector, Composition | the sections of Labs' left rail (`buildLabsCatalog`) | the section headers of the Labs rail |
| Type | A row of the method | `GENERATIVE_TREE` for Generative; `MORPH_TYPES` for Morph | a Labs rail row; the Type dropdown; the Tools, Generative submenu |
| Category | A short list under a type | the `sub` of its presets | the Category dropdown; second level of the submenu |
| Preset | One loop with its params set | `PRESETS` | the Preset stepper (H and L step it) |

A method is never a picker: it is implied by what you are doing. Effects are in [[../06-effects/INDEX|Effects]], and Composition (kinetic type, Para-type) in [[../09-type-layers/INDEX|Type layers]].

## The 14 Generative types

Counted from the registry on 2026-11-29, counted again on 2026-12-30 and on 2026-12-31. A type with several families gets a second Type dropdown (its families); `labels` in the tree renames a family inside a type.

| Type | Families (registry ids) | Categories | Presets |
|---|---|---|---|
| Scanline | `scanline` | 6: Spaced, Glyph, Lattice, Vortex, Rings, Spiral | 30 |
| Pattern | `pattern` (shown as Rules), `patternloop`, `field` | 18 in all: Rules 6 (Stripes, Tartan, Blocks, Organic, Interlace, Weave), Pattern Loops 6 (Grids, Tessellations, Abstract, Flow, Stripes, Noise), Field 6 (Bands, Plasma, Rings, Swirl, Moire, Contour) | 113 |
| Shader | `shader` | 8, one a piece: Fractal noise, Moire, Clouds, Water caustic, Concentric patterns, Moving gradient, Nebula, Glowing wave | 13 |
| Loops | `shape` (Simple) | 7: Discs, Curves, Rings, Grids, Lines, Particles, Sliced | 60 |
| Math | `math` | 9: Expression, Waveforms, Parametric, Surfaces, Fields, Sync, Attractors, Geometry, Topology | 81 |
| Penrose | `penrose` | 8: Packing, Growth, Fields, Layered, Reaction and Life, Flow and Dynamics, Pattern and Signal, Form and Geometry | 98 |
| Flow | `flow` | 4: Streamlines, Glyphs, Cells, Growth | 15 |
| Letter Gap | `lettergap` | 1 | 3 |
| Line Swell | `lineswell` | 6: Presets, Master, Line Effects, References, Motion, Wave shapes | 57 |
| Interface | `interface` | none | 8 |
| Drift | `drift` | 3: Air, Water, Cloth | 13 |
| Gradients | `gradients` | 4: Tunnel, Field, Pole, Volume | 22 |
| Soft Forms | `softforms` | 3: Stack, Solo, Cluster | 12 |
| 3D Scene | `scene` (Primitive), `ribbon`, `forms`, `environment`, `abstract`, `softforms3d` (Soft forms) | 4 in all: Abstract 2 (Reaction, Turing), Soft forms 3D 2 (Forms, Metaballs); the other four families have none | 69 |

The 14 types hold 594 of the 645 presets. The other 51 are in families that are not Generative types: Optic 28, Para-type 9, Modulator 6, Distressor 8. Presets that left the pickers are not counted; see [[01-loops-and-families|Loops and families]].

Two types span several families. Pattern holds the field loops and the pattern loops beside the rule-driven patterns, and 3D Scene holds Soft forms 3D as its Soft forms family. When a type has no categories under a family, the Category dropdown is not drawn and the Preset stepper lists the whole family.

## Families outside the Generative tree

| Family | Where it is offered | Note |
|---|---|---|
| Optic (`optic`) | Labs, Effects, Optic; the last type in the Type list of a layer or a fill (`PICKER_TREE`) | the four pages Halftone, Moire, Reaction, Mesh Gradient |
| Para-type (`paratype`) | the `misc` layer (`MISC_TREE`); Labs, Composition | one row, Para Type |
| Distressor (`distress`) and Modulator (`modulator`) | Labs, Vector | two rows; not in the picker tree |

## The other Generative rows of Labs

| Row | What it holds |
|---|---|
| Generate | the generate styles (10 entries of `STYLES`), each a page; see [[06-generate-styles|Generate styles and Line Swell]] |
| Color | opens Color Modes; not a section |

Morph has the same ladder but its own screen. Its types are the three modes Shape, Blend and Crossfade, its categories the generators a run starts from, its presets the 21 runs; see [[09-morph|Morph]]. The Labs catalog builds a Morph section too, but `useCatalog` leaves it out of Labs' rail because Morph has its own screen.

## History

- 2026-12-31: each shader is a category. Clouds has five presets and Water caustic two; Drift's five of the same names left the pickers.
- 2026-12-31: Shader is the fourteenth type, the eight shaders of the user's pictures. Optic joins the Type list, so a fill can hold one.
- 2026-12-31: counted again after 21 presets that were a letter, a shape or a seed of another left the pickers (plan 120 1.4).
- 2026-12-29: Interface is the thirteenth type.
- 2026-11-29: rewritten. The doc counted 11 types and omitted Line Swell; the code has 12. It named an effects menu and a loop picker that no longer mount.

## Build notes

The tree is `GENERATIVE_TREE` in `src/loops/taxonomy.js`. `useCatalog` is `src/editor/labs/useCatalog.js`.

### Code map

| File | Holds |
|---|---|
| `src/loops/taxonomy.js` | `GENERATIVE_TREE` (14), `MISC_TREE` (1), `PICKER_TREE`, `LEGACY_GROUP_LABELS` |
| `src/loops/registry.js` | `GROUPS`, `presetsInGroup`, `presetsInSub`, `groupOfPreset`, `firstPresetPatch` |
| `src/editor/labs/catalog.js` | the rail's sections, rows and icons (`buildLabsCatalog`, `GROUP_ICONS`) |
| `src/editor/labs/useCatalog.js` | folds the catalog into the two-level rail |
| `src/editor/labs/Generative.jsx` | the Type, Category and Preset controls (`Picker`) |
| `src/editor/shell/MenuBar.jsx` | the Tools, Generative submenu in the Editor |
| `src/editor/morph/presets.js` | `MORPH_TYPES` and the 21 runs |
