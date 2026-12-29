---
title: Construction
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The construction style, six SVG marks drawn from the Atlas lockup sheet: what each mark is, its numbers and colour roles in Light and Dark, how a screen draws a construction, and who does.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/typography
aliases:
  - construction
  - construction-marks
  - atlas-marks
sources:
  - node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx
  - src/editor/kolbox.css
  - src/pages/DevConstruction.jsx
  - src/tune/Board.jsx
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/views/Editor.jsx
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
covers:
  - the six marks
  - the construction roles
  - ConstructionScale
related:
  - "[[../01-frame/07-themes-and-roles|themes and roles]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../15-tuner/INDEX|Generate and Tune]]"
  - "[[../15-tuner/04-the-board|the board]]"
  - "[[../14-type/01-the-screen|The Type screen]]"
---

# Construction

![[construction-atlas-lockup-dev-light.png]]
*The Atlas lockup's own construction, drawn by the six marks on `#/dev/construction`, Light.*

Construction is the picture of how a form is built: its box, its guides, the joints, the measures. fxr draws it in one style, six marks. The board of Generate and Tune and the Type lab's canvas draw every construction line with these marks and nothing else.

| | |
|---|---|
| Proof page | `#/dev/construction` (dev server only): the Atlas lockup's construction at 50, 100 and 200 percent |
| Drawn by | Generate and Tune ([[../15-tuner/INDEX\|Generate and Tune]], its [[../15-tuner/04-the-board\|board]]), the Type lab ([[../14-type/INDEX\|Type]]) |
| Marks | `Form`, `FrameLine`, `Guide`, `Anchor`, `Dimension`, `UnitBlock` |

## Where it came from

The style is the "Lockup structure" sheet of the Atlas library in Figma (file `❖ library--atlas`, node 1182:45214). The sheet draws a lockup with six kinds of thing; fxr's marks are those six, with the sheet's own numbers, read off the sheet's nodes. Light is the sheet exactly. Dark is fxr's: the stage and its ink, the line at the ruler label's 32 percent, the rust lifted to read on a dark ground. One difference is named: the sheet sets its numbers in DM Mono and fxr has none, so the marks use fxr's mono (JetBrains Mono, regular, 14).

## The six marks

![[tuner-board-construction-at-40-percent.png]]
*The board in System, with Construction at 40 percent: frame lines, dashed guides, anchors, the rust dimensions and unit blocks, the form in ink. The blue dots are controls, not marks.*

| Mark | Component | `data-mark` | What it is | Stroke | Dash | Size | Colour role | Props |
|---|---|---|---|---|---|---|---|---|
| Form | `Form` | `form` | the shape itself: solid ink, no outline | none | none | the drawing's own | `--color-construction-form` | `d`, `fillRule`, any SVG attribute |
| Frame line | `FrameLine` | `frame` | a thin solid grey line that runs past the form to the drawing's edge: the box, the type lines | 1 | solid | none | `--color-construction-line` | `x1 y1 x2 y2`, or a path `d` |
| Guide | `Guide` | `guide` | the same weight, dashed, stopping at the frame: what the form is built on inside its box | 1 | 3 on, 4 off | none | `--color-construction-guide` | `x1 y1 x2 y2`, or a path `d` |
| Anchor | `Anchor` | `anchor` | a hollow circle where a guide or a frame line meets another; `corner` draws a square of the same size (Type's corner knots) | 1, inside the edge | none | 7 across | line `--color-construction-guide`, fill `--color-construction-ground` | `x`, `y`, `corner` |
| Dimension | `Dimension` | `dimension` | a span with a tick square to it at each end and its number beside it; also an arc given as a path with a number, and a number alone | 1.5 | solid | tick 10 long, number 14 | `--color-construction-accent` | `x1 y1 x2 y2` or `d`, `at`, `anchor`, `n`, `side` |
| Unit block | `UnitBlock` | `unit` | a tinted block of the accent with its number: a clear space (filled and lined, 14 percent) or, with `gap`, a gap (6 percent, no line) | 1 (clear space), none (gap) | none | the block's | `--color-construction-accent` | `x y w h`, `n`, `gap`, `nAt`, `nAnchor` |

The numbers, one by one. Every number is in screen pixels, whatever the zoom.

| Mark | Property | Value |
|---|---|---|
| Form | fill | `--color-construction-form` |
| Form | stroke | none |
| Frame line | stroke width | 1 |
| Frame line | colour | `--color-construction-line` |
| Guide | stroke width | 1 |
| Guide | dash | 3 4 |
| Guide | colour | `--color-construction-guide` |
| Anchor | radius to the line's middle | 3 |
| Anchor | across, with the line | 7 |
| Anchor | corner square side to the line's middle | 6 |
| Anchor | stroke width | 1 |
| Anchor | fill | `--color-construction-ground` |
| Anchor | stroke | `--color-construction-guide` |
| Dimension | stroke width | 1.5 |
| Dimension | tick length | 10 |
| Dimension | number size | 14 |
| Dimension | number weight | 400 |
| Dimension | number distance beyond the line | 6 |
| Dimension | colour | `--color-construction-accent` |
| Unit block | clear space opacity | 0.14 |
| Unit block | clear space stroke width | 1 |
| Unit block | gap fill opacity | 0.06 |
| Unit block | number size | 14 |
| Unit block | gap number distance under the block | 27 |
| Unit block | colour | `--color-construction-accent` |

How the marks hold their numbers:

| Rule | What the code does |
|---|---|
| Units | each mark is SVG in the drawing's own units, but its stroke width, dash, anchor, tick and number are screen pixels: lines use `vector-effect: non-scaling-stroke`, and sizes are written `n / k` where `k` is the scale |
| A line's side | a line's stroke lies on its left as it runs (y down), as the sheet's export draws it, so a line on a whole unit is one crisp pixel; `onLeft` offsets the line by half its width |
| A number | the number is set in `--font-mono` at weight 400; a span's number sits 6 beyond the line, its middle on the span's middle (`side` 1 right of or below the span, -1 left of or above it) |
| Pass through | any other prop lands on the mark's root, so `style`, `data-*` and `transform` work |

## The roles

The five roles are the only colours the marks read. Light is the Atlas sheet exactly. Values are the computed ones on `<html>`, a value written `#rrggbb at N%` is that colour at N percent over what is under it.

| Role | Dark | Light | Dark is defined as |
|---|---|---|---|
| `--color-construction-ground` | `#393939` | `#eeede8` | `var(--kol-kolbox-canvas)` |
| `--color-construction-form` | `#ffffff` | `#0b0d11` | `var(--kol-surface-on-primary)` |
| `--color-construction-line` | `#ffffff at 32%` | `#bdbcb5` | `color-mix(in srgb, var(--kol-surface-on-primary) var(--kol-kolbox-ruler-ink, 32%), transparent)` |
| `--color-construction-accent` | `#d98a5f` | `#a9532e` | `#d98a5f` |
| `--color-construction-guide` | `#ffffff at 64%` | `#0b0d11 at 64%` | `color-mix(in srgb, var(--color-construction-form) 64%, transparent)` |

In Light every role is a literal from the sheet except the guide, which is the form's ink at 64 percent in both themes. The same table and the other roles are in [[../01-frame/07-themes-and-roles|themes and roles]]. System follows the OS as it does for every role.

## Who uses it

| Screen | Marks | How |
|---|---|---|
| Generate and Tune, the board | all six | Form is the form (a line at Show's "outline only"); FrameLine the form's box and the grid and comb; Guide the circles, arcs, arms, keylines and the traced original; Anchor the joints and box corners; Dimension the measures; UnitBlock System's steps and the keylines' clear space. The board is always the style's Light roles. Show (five steps) keeps a subset of the marks and Construction (0 to 100 percent) is their opacity; both belong to [[../15-tuner/INDEX\|Generate and Tune]] |
| Type lab, the canvas | five (no UnitBlock) | Form the glyphs; FrameLine the letter's box and the metric lines (the grid is two patterned rectangles carrying `data-mark="frame"`); Guide the skeleton, the cross-sections and the nib's ellipse and axes; Anchor the knots (a square for a corner knot); Dimension the advance and the side bearings |
| Type lab, the Editor view | three | FrameLine for the metric lines and bearings, Dimension for the advance and the left side bearing, Form for the outline |
| The proof page | all six | the Atlas lockup: 55 marks, counted from its drawing |

The Type lab's Construction setting (the "Construction" row in its right rail, 0 to 100, kept with the canvas's layers) is the opacity of every mark that is not a `form`; Space held hides them all but the letters.

What the proof page draws: 5 unit blocks (4 clear spaces and 1 gap), 13 frame lines (4 box sides, 5 rows, 4 columns), 7 guides (6 horizontal, 1 vertical), 2 forms (the mark and the wordmark, traced from the sheet's picture, so they show the lockup and are not measured), 24 anchors and 4 dimensions. The zoom buttons read 50%, 100% and 200%, and the sheet is 1280 by 467 units.

## Build notes

### Detail moved from the text

- Lives in `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` (the marks) and `src/editor/kolbox.css` (the five colour roles); the roles are declared there.
- The board of Generate and Tune is `src/tune/Board.jsx`; the Type canvas `src/typelab/canvas/Canvas.jsx`; the Type Editor view `src/typelab/views/Editor.jsx`. The Construction opacity is kept in `localStorage` key `kol-typelab-layers`.
- The proof page is `src/pages/DevConstruction.jsx`; its counts are taken from that source.

### How a screen draws a construction

A screen draws the marks inside one `<svg>` and tells them its scale with `ConstructionScale`:

```jsx
import { Anchor, ConstructionScale, Dimension, Form, FrameLine, Guide } from '../construction/index.jsx'

<svg viewBox="0 0 1200 800" style={{ backgroundColor: 'var(--color-construction-ground)' }}>
  <ConstructionScale value={k}>   {/* screen pixels per drawing unit */}
    <FrameLine x1={0} y1={74} x2={1200} y2={74} />
    <Guide x1={62} y1={104} x2={382} y2={104} />
    <Form d={path} />
    <Anchor x={62} y={74} />
    <Dimension x1={1241} y1={74} x2={1241} y2={134} n={24} />
  </ConstructionScale>
</svg>
```

| Part | What it does |
|---|---|
| `ConstructionScale` | a context holding `k`, screen pixels per drawing unit; 1 when the drawing is shown at its own size. The board of Generate and Tune passes `Math.min(box.w / 1200, box.h / 800)`; the proof page passes its zoom |
| The ground | the svg's background is `--color-construction-ground`; the Anchor fills with the same role so it reads hollow |
| `data-mark` | every element carries its kind (`form`, `frame`, `guide`, `anchor`, `dimension`, `unit`), so a screen can count what it draws or restyle by kind |
| What a screen adds | controls (the board's handles are `data-mark="handle"`, filled in the app's accent, and a reference picture is `data-mark="reference"`) and its own labels; they are not marks of the style |

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` | the six marks, `ConstructionScale`, `onLeft` |
| `src/editor/kolbox.css` | the five `--color-construction-*` roles, Dark and Light |
| `src/pages/DevConstruction.jsx` | the proof page, `#/dev/construction` |
| `src/App.jsx` | opens it at `#/dev/construction` |
| `src/tune/Board.jsx` | the board of Generate and Tune, all six marks |
| `src/typelab/canvas/Canvas.jsx` | the Type canvas, five marks |
| `src/typelab/views/Editor.jsx` | the Type lab's Editor view |
| `src/typelab/TypeScreen.jsx`, `src/typelab/RailSections.jsx` | the Construction opacity |
