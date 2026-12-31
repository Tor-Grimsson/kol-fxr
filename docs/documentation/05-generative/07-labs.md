---
title: Labs
type: guide
status: active
updated: 2026-12-31
verified: 2026-11-29
description: The Labs screen at #/labs, one generator or effect on a stage in the Editor's chrome, with the Effects or Generative switch and the frame in the right rail; what is on screen, the keys, what it saves and how a file of it opens.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/screen
aliases:
  - labs
  - labs-screen
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[04-motion-and-look-presets|Motion and look presets]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[09-morph|Morph]]"
  - "[[../01-frame/INDEX|The frame]]"
  - "[[../02-home-and-library/04-library|The Library]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[INDEX|Generative]]"
  - "[[10-interface|Interface]]"
  - "[[11-finish|Finish]]"
sources:
  - src/editor/pages/Labs.jsx
  - src/editor/labs/catalog.js
  - src/editor/labs/useCatalog.js
  - src/editor/labs/Generative.jsx
  - src/editor/labs/Generate.jsx
  - src/editor/labs/Effect.jsx
  - src/editor/labs/Kinetic.jsx
  - src/editor/labs/LineSwellLabs.jsx
  - src/editor/labs/InterfaceLabs.jsx
  - src/editor/labs/BoardOverlay.jsx
  - src/editor/labs/Stage.jsx
  - src/editor/labs/Transport.jsx
  - src/editor/labs/diceSeed.js
  - src/editor/labs/Params.jsx
  - src/editor/labs/Parts.jsx
  - src/editor/params/schema.js
  - src/pages/DevNew.jsx
  - src/editor/labs/LabsWindows.jsx
  - src/editor/labs/useLabsBoot.js
  - src/editor/app/labsAddress.js
  - src/editor/app/LabsStartPicker.jsx
  - src/editor/ui/MenuMain.jsx
  - src/editor/ui/LeftRail.jsx
  - src/editor/ui/layerRows.js
  - src/editor/app/sampleMedia.js
  - src/editor/compose/build.js
  - src/editor/KolboxView.jsx
  - src/editor/library/files.js
  - src/editor/compose/useComposeFile.js
---

# Labs

![[labs-screen-flow-rails-stage.png]]
*Labs on the Flow type, Obstacle flow preset: the picker on the left, the stage, the Generate tab on the right.*

Labs is the generator bench. It shows one generator, effect or kinetic type at a time on a stage, with a left rail to pick it and a right rail to tune it.

| | |
|---|---|
| Route | `#/labs`, opened from the main menu's Screens row (icon globe) or Home's Labs tile. Alt and 4 jumps to it |
| File kind | `labs`: a saved Labs file stores `mode: 'labs'` |
| One layer | the stage holds one layer; a pick swaps it, it never stacks |
| Draft | its own slot, never the Editor's |
| On a phone | opens on a start picker card instead of a rail; see Phone below |

## The screen

Labs wears the Editor's chrome (plan 115 4.1 to 4.3): the same shell, left rail, right-rail top row and dock, with Labs' own body in the right rail.

| Part | What it is |
|---|---|
| Left rail | the file's name and its place, then Pages and Layers; the catalog rows are gone |
| Stage | the output of the one layer, with its on-canvas editors |
| Right rail | the Editor's top row, then the Effects or Generative switch and the page's settings |
| Dock | kol-shell's Transport alone: play and pause, rewind, stop, time, loop |
| Toolbar | the dice, a split button that rolls |
| Windows | Output, File, Shortcuts, Settings, Media, the bake, Files, Color Modes |

### Left rail

The Editor's (`ui/LeftRail.jsx`, the Layers rows from `ui/layerRows.js`): the file's name, its place (a saved file's folder, a link to `#/home?place=<folder id>`), Pages, Layers. "From a picture" and Color are not rows any more. The switcher's Picture button above Settings asks for the picture again (below). With an empty stage and no `?preset=` in the address, a desktop Labs opens on Flow; a phone does not.

On a phone the catalog still builds the start picker's rows, and Morph has its own screen ([[09-morph|Morph]]); the Morph row opens `#/morph`.

### Right rail

The top row is `RightRailTop` with zoom and play, the Editor's seven parts (Account, Present, Play options, Export, Design, Prototype, Zoom). Under it a two-chip switch, Effects or Generative: a page is one or the other, never both.

| Choice | What it does |
|---|---|
| Effects | makes an empty picture, so the source card asks where it comes from; an effect picker under the switch lists the effect kinds, each a submenu of its effects |
| Generative | opens Flow, one generative layer (a loop, Generate, Para Type or kinetic type) |

The head reads Effects or Generative with the kind. The source card has From the app (the app's own pictures, `APP_PICTURES` in `app/sampleMedia.js`), From library (the media bucket), Upload, and Camera. The switcher's Picture button above Settings (`LABS_FOOT` in `KolboxView.jsx`) opens the same card again.

The **Frame** section sits in the rail under the choice:

| Control | On | Does |
|---|---|---|
| Ratio | every page | the page's aspect |
| Fill | a picture | Fit, Fill or Stretch |
| Focus | a picture | KOL's `OriginPicker`; stored as `layer.focus`, read in `compose/build.js` (`mediaBox`, `focusOf`), so the stage, the effect chain and the SVG export follow it |

Theme, Invert, Palette, Rolls, the roll buttons and the Roll tab are no longer on the desk (the phone is unchanged). The next roll's seed is not in the rail either: it stands beside the dice (below). Color Modes opens from Tools in the menu, as in the Editor.

What the rail holds depends on the layer:

| Layer | On a desk | On a phone |
|---|---|---|
| a loop or Para Type | one list of sections, no tabs (below) | Generate, Style, Animation |
| Generate | Generate, Animation | the same |
| a Line Swell loop | Generate (its board's own panel), Animation | the same |
| an Interface board | Generate, Style, Animation; the picked slot at the top of Generate ([[10-interface\|Interface]]) | the same |
| an effect on a photo | Effect, Motion | the same |
| a kinetic type | its own composer | the same |

### The one list

On a desk a loop's settings are one list of collapsible sections (plan 120 2.1), in this order. The order is `RAIL_SECTIONS` in `src/editor/params/schema.js`; `railSection` there says where a setting lands.

| Section | Holds | Starts |
|---|---|---|
| Preset | Type, Category and Preset, each a stepper with the previous and next arrows (Preset with the info button), Look where there is one, Background. A preset whose loop is 3D carries the 3D mark after its name, in the stepper and in its menu (below) | open |
| Shape | the settings that put a shape under the piece: a setting whose `section` is Shape, or that declares `rail: 'Shape'` (a Penrose piece's Shape, Glyph, SVG code, Font and Weight) | open |
| the piece's own | every other setting of the Generate and Style tabs, under the section names the piece gives them; a run with no name is titled Settings. Soft Forms' forms, the oscilloscope's Fit and Reset and Para Type's Explore pad and Flatten sit here | open, but a section the schema marks `collapsed` |
| Motion | Frame and Form, a setting whose `section` is Motion, and the rest of the Animation tab under its own section names; then Inputs, Modulation and Modulate (closed) | open |
| Interaction | Drag (C) or Orbit (C) with the 3D zoom, the camera hint, the Mouse switch and every setting whose key starts with `interact`, wherever the piece declared them; then the camera's settings and pose slots | open |
| Color | the colours, one row each, drawn with the Editor's paint row (below): solid or a gradient, whose handles stand on the piece while its picker is open. Then the section's other settings | closed |
| Finish | a setting whose `section` is Finish, or that declares `rail: 'Finish'`: a simulation's Smoothing, Glow, Gradient, Grain and Steps where it draws them, then its Resolution and Downsample ([[11-finish\|Finish]]) | open |
| Effects | the canvas effects stacked on the frame, Add FX up to 8 (the phone's Post-Processing) | open |

A setting added through the schema with `section: 'Motion'`, `'Interaction'` or `'Finish'` lands in that section with no other change. `src/editor/params/railSections.check.mjs` holds the order, that every setting a loop shows is in exactly one section, the same count the three tabs held, and that no pointer setting is outside Interaction.

### The tabs

On a phone, and for the layers that keep them, Generate holds Type, Category and Preset, each a stepper with the previous and next arrows, round the ends, labels beside (Preset with the info button; Kinetic's picker the same, plan 79 3.3), Look where there is one, Background and the Generate-tab params. Style holds the Style-tab params and Post-Processing (the canvas effects stacked on the frame, Add FX up to 8). Animation holds Modulation, Motion Frame and Form, Interaction (Drag, key C) or 3D (Orbit, key C and 3D zoom), the Animation params, camera params and pose slots. Details: [[02-engines-and-schema|Engines and schema]], [[03-scoped-randomise|Scoped randomise]], [[04-motion-and-look-presets|Motion and look presets]].

### The dice

The foot of the toolbar holds `LabsDice` (`labs/Transport.jsx`), a KOL `ToolSplit`. A press rolls the settings; the arrow lists Roll settings, Preset, Category, Type, each scope and Reset. Each row rolls its part, as described in [[03-scoped-randomise|Scoped randomise]]. On an Interface board a press is Shuffle.

The Seed field beside it is the next roll's seed (plan 120 2.3), on a piece with five settings or more to roll. A typed number is spent on the next press; after a roll the field shows the seed that roll used, so a roll is replayed by typing its seed back. The piece's body holds the number and hands it up through `labs/diceSeed.js`. A piece's own Seed setting is another thing and stays in the rail. A phone, the Editor and Morph have no dice, and keep the field at the foot of Generate.

### The Randomiser tab

On the phone only; the desk rolls from the dice above. Its rolls stand in the rail, so nothing covers the picture being rolled. `#/randomiser` opens Labs on this tab.

| Button | Does |
|---|---|
| Randomize all, and the gear beside it | Rolls everything that is switched on; the gear picks what that is |
| Nine at once | The grid below; pressed again, Back to one |
| Preset, Category, Type, Settings | As on the Generate tab |
| One per group of settings, then the effects' | Rolls that group only |
| Reset to defaults | Back to the preset |

### Nine at once

The piece stands in the middle of a grid with eight variations round it. Play moves all nine.

| You do | You get |
|---|---|
| Press a variation | It becomes the piece, with exactly the settings it shows, and eight new ones are rolled round it |
| Press the middle one, Escape or Back to one | The one piece again |
| Undo | The piece before the pick |

A variation is what the Settings roll gives: every setting moved a little (a Generate style is rolled within its look). The nine take turns within a time budget, so a heavy piece (reaction diffusion, the growing line, dense scanlines) moves its tiles slower and the screen stays quick.

### Still pieces

A preset that does not change over its loop says "still" in the "i" beside Preset. `src/loops/moves.check.mjs` draws the presets it can and fails on one that stands still with no mark.

## Keys

Space plays and pauses. In Labs only:

| Key | Does |
|---|---|
| R | reset to the preset |
| Shift R | Randomize all with the effect chain |
| H or Left, L or Right | previous, next preset |
| K or Up, J or Down | previous, next category |
| C | flips Settings, Grab (the Orbit tool); under it a drag turns the camera and a pinch zooms it, a plain scroll does not (plan 120 2.6) |
| Z | flips Zoom lock |
| M | Motion on or off, on a Penrose simulation: its own run, with the pointer still acting (see [[04-motion-and-look-presets\|Motion and Speed]]); on any other piece, nothing |
| Shift M | shows or hides the modulation dots |
| Shift and \ | hides or shows both rails |
| 0 to 4 on the stage | 0 fits, 1 to 4 zoom to 50, 100, 150 and 200 percent; plus and minus step by 1.25; a pinch zooms and a plain scroll does not; the zoom is a transform on the picture's box, whose layout size never changes, so the picture is never drawn off its frame (plan 120 5.1); F shows the fps readout |
| Command Z, Shift Command Z | undo, redo |
| S | Shortcuts |
| Command S | Save: opens the Files window on its name field |

## What it saves

Labs has its own draft slot. A file saved from Labs is written to the file library as a Labs file; the Randomiser writes the same kind. The Library lists a Labs tab: 752 files, one per loop preset (662) and per kinetic preset (90). A file opened from there carries `?preset=<id>&cat=<group>`, which Labs reads once on arrival and writes back on every pick in the address without adding a history step, so Back leaves Labs instead of walking presets.

New Labs on Home makes an empty Labs file and opens `#/labs`. Randomiser and Morph files are Labs files and open here too.

## Phone

On mobile Labs opens on its catalog in the rail, under the title Labs (it adds Morph). A desktop never shows the picker. The Randomiser is a tab of the rail here too. When the bottom bar shows is in [[../17-phone/02-the-rest-of-the-app-on-a-phone|The rest of the app on mobile]].

## The parts Labs draws

Labs' rail parts (`labs/Params.jsx`, `labs/Parts.jsx`) read against the Editor's properties (`src/editor/shell/properties/`), part by part (plan 120 2.7). The Editor's own Parameters, Effects and Pattern sections draw a loop, an effect and a pattern with these same files, so most parts have no second version to swap for.

| Part | Draws | Against the Editor |
|---|---|---|
| a collapsed section (`ParamList`, `ParamSections`) | KOL's `LabeledControlSection` with `collapsible` | the Editor has it: replaced; Labs' own chevron section is gone |
| the Modulation card's Range fields | the Editor's `Field` (`properties/parts.jsx`), which scrubs | the Editor has it: replaced |
| the dice's Seed | the Editor's `Field` | the Editor has it: used |
| the expression plot (`ExprPlot`) | KOL's `FunctionPlot` | no twin in the Editor; Labs' own drawing replaced by KOL's part |
| the info card (`AboutButton`) | KOL's `usePopover` and `PopoverPanel` | no twin in the Editor; the browser's own popover replaced by KOL's |
| Penrose's Layers (`PenroseLayers`) | KOL's `StepList` with a slider under each row | the Editor has it (`PaintSlotRow`): replaced by `RailColors` (plan 120 2.2), the old code in `_local/retired/197-penrose-layers/` |
| a colour of the Color section (`RailColors` in `Parts.jsx`) | the Editor's `PaintSlotRow` | the Editor has it: used |
| a colour row in any other section, an effect or a window (`ParamRow`) | KOL's `ColorInputRow` with the Editor's `PopoverSolid` under a name | shared: the Editor's Parameters draws this row |
| a shader's colour with an opacity and its ramp (`ParamRow`) | KOL's `RailTweaks` through `ui/shaderRows.js`, the rows the Fill picker's Shader draws | shared with the Editor's Fill picker |
| a slider row (`RangeRow`), `BindDot` | KOL's `ControlGroup`, `ControlSlider`, `ParamBindDot` | shared |
| `ParamSelect` | the rail's `RailDropdown`, or KOL's `MenuDropdown` for a pick that adds | shared |
| `OffOn` | KOL's `TabsRow` track; a `Switch` on a phone | shared: the Editor's Effects draws it |
| `CommitInput` | KOL's `Input`, for text the Editor's `Field` cannot hold (an expression) | shared: Effects and Pattern draw it |
| `ParamList`, `ParamRows`, `ParamSections` | the rows of a schema, in sections | shared: the Editor's Parameters, Pattern and Layer effects draw it |
| `InputList`, `ModulateList`, `ModulationList`, `ModulationEditor`, the response curve, the picture pick | KOL's `FieldPair`, `MenuDropdown`, `Bezier`, `Button` | no twin: the Editor has no modulation card of its own |
| `RollScopes` | KOL's `ButtonGroup` | no twin: the Editor's rolls are this part |
| Soft Forms' forms (`SoftformsLayers`) | KOL's `RailForms` | no twin |
| the camera poses (`CameraPoseSlots`) | KOL's `RailCameraPoses` | no twin |
| Para Type's Flatten and Explore | KOL's `Button`, `FieldPair`, `XYPad` | no twin |
| the sweeps (`SweepStack`) | KOL's sections, `Switch`, `XYPad` | shared: the Editor's Properties draws it |

### Switches

Every switch fxr places on a desk is KOL's `xs` (plan 120 2.4); a phone keeps KOL's own size. `src/editor/labs/switchSize.check.mjs` holds it. In kol-theme 0.316.1 every size but `touch` draws the same 28 by 16 track, so the smaller switch waits on KOL.

### Button variants

A placed button takes KOL's default, with no `variant` (plan 120 2.8). These keep one, each with its reason beside it in the code; `src/editor/labs/buttonVariants.check.mjs` fails on a variant under `src/editor/labs`, `src/pages` or the Labs screen that is not in this table.

| File | Button | Variant | Why |
|---|---|---|---|
| `Rolls.jsx` | Randomize all (the phone's Randomiser tab; on a desk `accent`) | `accent` | the one action of the rolls, over a grid of quieter ones |
| `Generate.jsx` | Randomize | `accent` | the row's main action, beside Reset |
| `Labs.jsx` | Para Type's glyph chips | `secondary`, `ghost` | one of a row is picked: it takes the stronger fill and the rest none |
| `DevConstruction.jsx` | the zoom chips | `secondary`, `ghost` | one of a row is picked: it takes the stronger fill and the rest none |

The same check holds the sizes: no control there passes a `size` the Editor does not pass for the same control. Three have no twin to copy from: the switch (`xs`, above), the response curve's `Bezier` and the Effects or Generative chips at the rail's head.

## Colour rows

The Color section of a loop's rail is one list of colours, each the Editor's paint row (`PaintSlotRow` with `solid`, from `shell/properties/Sections.jsx`), drawn by `RailColors` in `labs/Parts.jsx` (plan 120 2.2). On the desk's list it is every loop's Color section; in the Style tab that a phone, the Editor and Morph keep it is a simulation's, where its Layers list stood.

| | |
|---|---|
| A row | swatch, hex, and for a colour with an opacity the percent and the eye. No name column, as a Fill row has none: the colour's name is the swatch's tip |
| The pick | a press picks the row, one at a time with the Editor's Fill, Stroke and Export rows (`rowPick.js`), id `<layer id>:role:<key>` |
| Opacity | a colour `<key>` has one when the schema holds a range `<key>Opacity` (a simulation's Foreground, Accent, Dim and Warm). Background has none |
| The percent | the stored number over the top of that range: 0 to 100 for a stored 0 to 5. The stored number keeps its units, so a saved file draws as it did (`labs/colorRows.js`) |
| The eye | stores 0, which the host draws as the background, and keeps the old number in `_layerPrev`; the row goes on showing that percent. A typed 0 hides the same way |
| Which rows | every colour of the section; of a simulation's four roles only the ones the running piece has drawn |
| No drag, no minus | the piece fixes how many colours it has and what is drawn on top |

`src/editor/labs/colorRows.check.mjs` holds that `PenroseLayers` is out of `Parts.jsx`, that every number the old slider could store comes back from its percent, and that the eye gives the old number back.

## The 3D mark

A preset whose loop is 3D (`is3D`, set in `src/loops/registry.js` from the 3D engines and from `cameraKeys` with a yaw and a pitch) carries KOL's `Badge`, size `xs`, reading 3D, after its name (plan 120 4.1): in the Preset stepper and its menu, at the top of the rail, and in the dev space's list. `Badge3D`, `presetIs3D`, `layerIs3D` and `labelWith3D` are in `labs/Parts.jsx`. Where the name and the mark do not fit, the name is cut. `src/editor/labs/mark3d.check.mjs` holds that every preset of a 3D loop is marked and no other.

## The dev space

`#/dev/new` is the review bench for new pieces, on the dev server only (`src/pages/DevNew.jsx`). It draws this screen itself, whole (`LabsScreen` from `pages/Labs.jsx`), with one more rail at the left: the list of pieces, a KOL `Switch` by each name (plan 120 7.1). So a setting, a section or a ground colour seen there is Labs'.

| | |
|---|---|
| The list | `SECTIONS` in `DevNew.jsx`: sections of preset ids, of any loop; a new entry is its preset's id. After the pieces under review: 3D scene (`scene-rope`, `scene-link`, `scene-dehn`), Earlier 3D (Aizawa, Thomas, Hopf and Clifford, which are in the two earlier batches the list does not read) and Shapes, which is the ids in `SHAPE_IDS`. An empty section is not drawn; a preset marked `retired` and an id the registry does not know are left out |
| The 3D mark | after the name of a preset whose loop is 3D |
| A press | plays the piece; its id goes in the address (`#/dev/new/<id>`), so a reload keeps it |
| Up, Down | step through the list (in Labs they step a category); the other keys are Labs' |
| Enter, or the switch | turns the piece off or on; the ones that are off are written through `/__marks` to `_local/tmp/194-crisp-sims/marks.json` |
| A preset picked in Labs' own rail | the list follows, when the piece is in it |
| Draft | its own, never Labs' (`persistDraft` off) |

`LabsScreen` takes `before` (the extra rail) and `address: false`, which stops Labs reading the pick from the address and seeding Flow on an empty stage.

## History

- 2026-11-29: new. Labs had no doc; its parts were described under the retired Parameters panel.
- 2026-12-31: plan 120. A loop's desk rail is one list of sections in place of three tabs; the next roll's seed moved to the dice; the camera tool zooms by pinch; desk switches are `xs`; a placed button takes KOL's default; the dev space draws this screen. A loop's colours are the Editor's paint rows and Penrose's Layers list is gone; a 3D preset carries a mark; the dev space lists the 3D scene shapes, four earlier 3D pieces and Shapes.

## Build notes

Screen file `src/editor/pages/Labs.jsx`, parts in `src/editor/labs/`. Draft key `kol.editor.labs-draft` (`LABS_DRAFT_KEY`, in `useLabsBoot.js`). Saved file kind `mode: 'labs'`, written by `buildSpec` in `src/editor/compose/useComposeFile.js`. The 752-file pool is built in `src/editor/library/files.js`. The deep link is written with `replaceState` in `src/editor/app/labsAddress.js`. Keys are wired in `useLabsKeys.js` and `Labs.jsx`.

### Screen parts

| Part | File |
|---|---|
| Left rail | `ui/LeftRail.jsx`, `ui/layerRows.js`; the phone picker `labs/catalog.js`, `labs/useCatalog.js` |
| Stage | `labs/Stage.jsx` |
| Right rail, Frame | `pages/Labs.jsx` |
| Dock and dice | `labs/Transport.jsx` (`LabsDice`) |
| Preview, Export, Windows | `labs/LabsWindows.jsx` |

### Code map

| File | Holds |
|---|---|
| `src/editor/pages/Labs.jsx` | the screen (`LabsScreen`): shell, rails, keys, start picker |
| `src/pages/DevNew.jsx` | the dev space: the list of pieces as one more rail on `LabsScreen` |
| `src/editor/labs/engine.js` | the re-exports the Labs screens read |
| `src/editor/labs/catalog.js` | `buildLabsCatalog`, `GROUP_ICONS` |
| `src/editor/labs/useCatalog.js` | folds the catalog into the rail's rows |
| `src/editor/labs/Generative.jsx` | the loop rail: Picker, `GenerativeBody`, the desk's one list (`tab="list"`) and the three tabs |
| `src/editor/labs/Generate.jsx` | the generate style rail |
| `src/editor/labs/LineSwellLabs.jsx` | a Line Swell board's page |
| `src/editor/labs/InterfaceLabs.jsx`, `BoardOverlay.jsx`, `boardEdit.js` | the Interface board: its slot's rows, the press and drag on the stage, its rolls |
| `src/editor/labs/Effect.jsx` | the effect rail and source card (with From the app): KOL's `EffectBody` and `EffectSourceCard` on fxr's engine; `effectTitle` |
| `src/editor/labs/Kinetic.jsx` | the kinetic type rail |
| `src/editor/labs/Params.jsx`, `Parts.jsx` | `ParamList`, `ParamSections`, bind dot, modulation list, roll scopes, camera poses, Penrose and Soft forms parts |
| `src/editor/params/schema.js` | `RAIL_SECTIONS`, `railSection`, `railGroups`: the one list's order and where a setting lands |
| `src/editor/labs/diceSeed.js` | the next roll's seed, handed from the piece's body to the dice |
| `src/editor/labs/Stage.jsx` | the stage view and on-canvas editors |
| `src/editor/labs/Transport.jsx` | the clock hook, the transport bar and `LabsDice` with its Seed field |
| `src/editor/labs/LabsWindows.jsx` | the editor windows Labs mounts |
| `src/editor/labs/useLabsBoot.js` | default aspect and loop length once; `LABS_DRAFT_KEY` |
| `src/editor/labs/useLabsKeys.js` | R and Shift R |
| `src/editor/labs/presetStep.js` | step and random levels |
| `src/editor/app/labsAddress.js` | the `?preset=` deep link |
| `src/editor/app/LabsStartPicker.jsx` | the phone's start picker |
