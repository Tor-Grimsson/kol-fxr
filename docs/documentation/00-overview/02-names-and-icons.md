---
title: Names and icons
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-03
description: Each feature's identity on one page, a block per screen of the switcher and per part of the Editor, with its name, icon and address read from the app, its main features, the words used for it and the words not used.
tags:
  - project/kol-fxr
  - domain/architecture
  - editor/screen
aliases:
  - names-and-icons
  - lingo
  - glossary
sources:
  - src/editor/nav/spaces.js
  - src/docs/content.js
  - src/docs/DocsPage.jsx
  - src/docs/names.check.mjs
related:
  - "[[INDEX|overview]]"
  - "[[03-ui-fxr-still-draws|UI fxr still draws]]"
  - "[[../01-frame/01-app-strip-and-addresses|switcher and addresses]]"
---

# Names and icons

One block per screen of the switcher, in the order of the list of screens, then one per part of the Editor. On the docs site the line under each heading (the glyph, the name, the address and the icon's name) is drawn from the app's own list of screens, so it cannot drift from what the app lists; a part of the Editor takes its glyph from the docs' left rail. Each block then says what the feature does, the words used for it, and the words not used.

## Words never used

These hold on every screen, in the app, in code and in these docs.

| Say | Never | Why |
|---|---|---|
| Switcher | app strip, strip | the column at the far left that moves between screens has one name |
| Rail | sheet, shelf, panel, drawer | every edge surface, at the side, at the bottom or nested in another, is a rail |
| Overlay | floating rail, popup panel | the one surface that floats over the screen |
| KOL | `DS` | the design system fxr is built on is named KOL |
| Search modal | palette | the window Cmd+K opens; a palette is colour |
| Preview | demo | the live box that shows a result |
| Enter, exit, expand, collapse | fold, unfold, drill | what a rail and a row do |
| Variant | look, style, mode, kind, preset | the one word for a look of a component |

## Screens

### Home

```feature
/home
```

- Your own files: the ones you made, opened or duplicated, in this browser or on your account.
- Places on the left rail: Recents, the file kinds, Drafts, All folders, Trash and Starred.
- Create makes a new file of any kind; Open file and a Glyphs package folder bring one in.
- The account and Sign in sit at the foot of the rail.

| Word | What it means |
|---|---|
| File | anything you make: a design, a motion, a patch, a document, a type project or a tuned form |
| Place | a row of the left rail that lists files by a rule: Recents, Drafts, Trash |
| Folder | a place of your own; a file sits in one |
| Star | a mark that puts a file or folder under Starred |
| Create | the menu that makes a new file |

Not used: Library for your own files (the Library is the shipped examples).

### Editor

```feature
/editor
```

- The design editor: pages, frames, layers, paints and tools.
- A left rail of Pages and Layers, the canvas, the right rail for the selection, the tool dock.
- Effects, binding, motion, type layers and export are its parts, each a block below.

| Word | What it means |
|---|---|
| Page | a set of frames in a file; a file is pages |
| Frame | a box on the canvas that holds layers and exports as one picture |
| Layer | a shape, path, boolean, text, group or frame |
| Paint | what fills a shape: a colour, a gradient, a picture, a clip, a pattern or a generator |
| Dock | the bar of tools over the canvas |

Not used: File for the screen. A file is what you make in it, and Files is the list of them.

### Media

```feature
/media
```

- The media buckets as a page: pictures and clips, searched and shown as a grid or a list.
- In the Editor a picture or clip is a paint on a rectangle, never a layer of its own.
- The media picker window opens the same buckets from anywhere a picture is asked for.

| Word | What it means |
|---|---|
| Bucket | one of Kolkrabbi's stores of pictures and clips |
| Media | a picture, a clip or the camera |
| Picker | the window that picks a file from the buckets |

Not used: upload (the buckets are read here, never written).

### Library

```feature
/library
```

- The examples the app ships with, on 7 tabs.
- An example is never stored in your files and never syncs.
- Duplicate makes it a file of yours, which Home then lists.

| Word | What it means |
|---|---|
| Example | a file that ships with the app |
| Tab | one kind of example: a row of the Library's tabs |
| Duplicate | makes your own copy of an example |

Not used: template.

### Labs

```feature
/labs
```

- One generator or effect on a stage.
- The left rail picks it, the right rail tunes it.
- Its keys, the transport and Export work as in the Editor.

| Word | What it means |
|---|---|
| Stage | the canvas that shows the one generator or effect |
| Generator | a loop or generate style: a picture made from parameters |
| Effect | a filter over a picture |
| Preset | a named set of values for a generator or effect |

### Morph

```feature
/morph
```

- Builds steps between two or more looks of generators.
- Plays them as one loop, in one of three types: Shape, Blend and Crossfade.
- 21 built runs to start from; a morph is a file.

| Word | What it means |
|---|---|
| Look | one state of a generator, its values |
| Step | a copy of a generator's settings, one look in the morph |
| Run | a built morph to start from, loaded from a category |

### Randomiser

```feature
/randomiser
```

- A short flow that puts a random generator or effect on a stage and rolls it.
- Two cards over the stage pick what to roll, then the roll buttons change it; nothing is saved unless you save.

| Word | What it means |
|---|---|
| Roll | a random pick of values |
| Dice | the control that rolls |
| Card | a step over the stage: Randomiser, then Pick a generator |
| Scope | what one roll button changes |

### Write

```feature
/write
```

- A document editor with two formats: Text, a word processor page, and Code, Markdown and eight programming languages.
- A document is a file, listed on Home under Documents.
- The page is Wrap, One up or Two up, with its paper, ink and margins saved in the document.

| Word | What it means |
|---|---|
| Document | a file of Write |
| Text | the word processor format |
| Code | the source format: Markdown and eight languages |
| Page | how a document is laid out: Wrap, One up, Two up |

### Type

```feature
/type
```

- The type lab: letters built from a centre line and 13 parameters, drawn with a pen or a nib.
- Move weight, width or roundness and every letter changes together.
- Go inside a letter to shape its knots, give a knot its own nib, or freeze it as an outline.
- A project is a file; it can come from a Glyphs font and go back to one.

| Word | What it means |
|---|---|
| Centre line | the path a stroke follows, a few knots long |
| Knot | a point on the centre line |
| Nib | the shape that draws along the centre line |
| Outline | a letter frozen as points to edit |
| Project | a file of Type |

Not used: type layers for this screen (type layers are text in the Editor).

### Deck

```feature
/deck
```

- A deck is a list of slides; a slide is a 1920 by 1080 stage of text, image and rule layers.
- A deck is a file: made with Create, kept in Home's Decks place.

| Word | What it means |
|---|---|
| Deck | a file of slides |
| Slide | one 1920 by 1080 stage in a deck |
| Layer | a text, image or rule on a slide |

### FX

```feature
/fx
```

- A source (a picture, a video, a GIF, a 3D model or a shader) runs through effects live, at 60 frames a second.
- An FX file keeps the source and every setting; the address carries them too, so a copied link opens the same frame.

| Word | What it means |
|---|---|
| Source | what goes through the effects, picked in the left rail |
| Effect | one step of the stack: dither, ASCII, halftone, glitch or art |
| Stack | the effects in the order they run, in the right rail |
| Capture | a still of the frame; Record is the same as a video |

### Morfx

```feature
/morfx
```

- A line of type that melts under a field: a point moves through the frame over one loop. By the point a letter swells, its parts melt together and its holes close; far from it the letter keeps its own form. Weight, width, stretch, slant and pull follow the field along the letter's outline, and a pull below zero pushes the letters off the point, which shears them and gives them tapered ends. Its address is `#/morfx`.
- The field's construction is drawn over the frame, and its percent handles drag the falloff curve's points and the reach. Capture and Record leave it out.
- While a long text plays, its shapes are worked out on a coarser grid to keep the frame rate; paused, captured and recorded they are full.
- Its mark is MFX. A prototype: the settings last for the visit, and there is no Morfx file yet.

| Word | What it means |
|---|---|
| Field | the moving point and the boxes around it, each the frame drawn smaller towards the point |
| Falloff | the curve that turns a letter's nearness into how far it moves |
| Reach | how far from the point a letter still feels the field |
| Swell | how much a letter grows by the point |
| Melt | how readily a letter's parts run together and its holes close |
| Pull | how far the outline goes to the point, or below zero away from it |
| Loop | one pass of the point, the length a Record writes |

## The Editor's parts

### Generative

```feature
generative
```

- A picture made from parameters, with no source image.
- Two makers: loops, functions of time that repeat, and generate styles, still pictures drawn from marks.
- In the Editor a loop is a paint on a shape and a generate style is an effect row.

| Word | What it means |
|---|---|
| Loop | a function of time that repeats |
| Generate style | a still picture drawn from marks: line screen, dot screen, ASCII and more |
| Family | a group of loops that share a registry entry |
| Preset | a named set of values, the last step of method, type, category, preset |

### Effects

```feature
effects
```

- An effect changes how a layer looks without being the layer.
- Three systems on one layer: shader effects in three tiers, Layer Effects and Vector effects.
- They live in the Effects section of the right rail.

| Word | What it means |
|---|---|
| Shader effect | an image filter over the layer's pixels |
| Tier | where a shader effect runs: Canvas-2D, Pixi or the GL engine |
| Chain | the shader effects on a layer, in order |
| Sweep | a moving change across an effect, stacked on it |

### Parameters and binding

```feature
parameters
```

- Every adjustable thing is a parameter: a name, a type, a range and a default, written once as data.
- The right rail draws a control for each.
- A number can be bound: it follows keyframes, a live source or a typed expression.

| Word | What it means |
|---|---|
| Parameter | one adjustable value |
| Schema | the list of parameters for a layer type, a generator or a filter |
| Bind dot | the ring at the end of a slider row; filled is bound |
| Source | what a bound value follows: time, the mouse, a wave, MIDI, a gamepad |
| Expression | a typed formula over loop time |

### Motion

```feature
motion
```

- Everything that moves runs on one clock, the transport.
- A loop is a number from 0 to 1 that wraps; every generator, keyframe track and video reads it.
- The timeline dock shows the clock; the camera moves a loop's view.

| Word | What it means |
|---|---|
| Transport | the clock and its play, pause and length |
| Keyframe | a value set at a time on a track |
| Track | the keyframes of one parameter |
| Camera | the view's spin, zoom and pulse over a loop |

### Type layers

```feature
type-layers
```

- Three kinds of layer set type in the Editor; they share no engine.
- A text layer is a font, kinetic type is animated text on paths, grids and rings, Para Type draws letters from numbers.

| Word | What it means |
|---|---|
| Text layer | a box of text in a font |
| Kinetic type | animated compositions of text |
| Para Type | letters drawn from anatomy numbers |

Not used: Type for these (Type is the type lab screen).

### Export

```feature
export
```

- Writes out a picture, a PDF, a vector file or a video.
- The front door is the Export window, from the Export button at the top of the right rail or the File menu.
- One SVG is built from the file's layers and turned into each format.

| Word | What it means |
|---|---|
| Format | PNG, JPG, SVG, PDF or Video |
| Scale | the size multiplier: 1x, 2x and up |
| Aspect | the frame's proportion |
| Batch | aspects by scales into one zip |
| Record | a live capture of the canvas |

## History

- 2026-12-03: new, plan 88 W4.
