# Plan — Deck on the Editor's document

**Raised:** 2026-12-21, his message with picture 78 (a new deck: one black slide, Template style, Background, Selection colours, the dock): "can we improve Deck? presentation slides? it could be better and it should be cross functional, like fxr file should be able to open in both apps? And just make better".
**Status:** DRAFT, 2.3 decided 2026-12-21. Groundwork only: `src/deck/deckDoc.js` (old slides to frames, slide facts keyed by frame id) and the Editor carrying `deck` through load and save (compose/state.jsx, useComposeFile.js), unused until W2. Stopped before W1 went live: opening a deck in the Editor drops Deck's notes, sections, templates and New slide, so W1 and W2 land together. A first try of the route is in `_local/retired/189-plan112-groundwork/`. New decks start on Cover now (2.3).
**Shape:** W › phase › list.
**Laws carried:** one model per thing (a slide is not a second kind of layer); KOL owns drawn parts, fxr owns the document and the renderer; no border without his approval; never touch his labels without his word; old files open and keep their versions.
**How a phase closes:** on its measurable acceptance line. One look in light and dark when the plan closes; Present and transitions on a recording.

The cause, read 2026-12-21: Deck runs its own slide model, copied from kol-deck (`src/deck/slideDoc.js`: text, image and rule layers on a 1920 by 1080 stage), beside the Editor's frames and layers. That is why a deck can't open in the Editor, a design can't be presented, and the dock has four tools where the Editor has all of them. Plan 89 built the screen on that model; 4.1 (starter layouts) is still waiting on his word.

## W1 — One document

### 1.1 — A slide is a frame
- A deck is an Editor file: each slide is a frame, and the deck's own facts (order, notes, sections, transitions) sit beside the frames, keyed by frame id.
- Deck and the Editor read and write the same file; the slide model and its renderer retire to `_local/retired/`.
- Acceptance: a deck saved in Deck opens in the Editor with 1 frame per slide and every layer; an Editor file with 3 frames opens in Deck as 3 slides; a round trip through both leaves the file deep equal.

### 1.2 — Old decks come across
- A deck in the old form turns into frames when it opens: text to text, image to photo, rule to rectangle, the ground to the frame's fill; its versions stay as they were.
- Acceptance: every deck in the library and the 8 starter layouts convert; each slide's PNG before and after differs by at most 1% of pixels (fonts aside); 0 errors.

### 1.3 — Open in either
- Home shows one file with both ways in; the Editor's file menu has Present and Open as deck, Deck's has Open in the Editor, and each keeps the frame you were on.
- Acceptance: each of the 3 commands lands on the same frame id it left; Home's list holds the file once.

## W2 — The Deck screen gets the Editor's tools

### 2.1 — The stage and the dock
- The stage is the Editor's canvas showing one frame at a time; the dock carries the Editor's tools (pen, shapes, text, image, the FX layer) and the right rail the Editor's properties (fills, effects, Type), so anything the Editor makes can go on a slide.
- Acceptance: every Editor tool draws on a slide (a script uses each, 0 errors); a slide's layer and the same layer in the Editor draw the same pixels (diff 0).

### 2.2 — The slides rail
- Thumbnails are the frames drawn small; drag to reorder, sections fold, the slide menu as today.
- Acceptance: a drag from 1 to 3 gives the order 2, 3, 1 in the file; a section folds its slides out of the list and back; thumbnails redraw within 500ms of an edit.

### 2.3 — A new deck is not a black box — decided 2026-12-21
- A new deck opens on a cover from the starter set (plan 89 4.1, `_local/tmp/045-working-pictures/074-plan89-starter-layouts.png`), in the deck's fonts and colours, with New slide listing the set.
- Decided 2026-12-21 (his word: "just whatever, its not a blocker and not a question for me"): the set is plan 89's eight starter layouts in `src/deck/layouts.js` (Cover, Section, Text and the rest) plus Blank; a new deck opens on Cover.
- Acceptance: a new deck has 1 cover slide with text on it and New slide lists exactly the eight and Blank.

### 2.4 — The rails as KOL draws them
- The New slide button and the Background tabs lose their borders (text tabs or a Dropdown, as KOL's rule says); Template style's row no longer cuts its second line.
- Acceptance: 0 borders in the Deck's rails (a script reads computed border widths); Template style's text fits its row (scroll width at most the client width).

## W3 — Present

### 3.1 — Presenter view
- Present opens the deck full screen; a second window shows the notes, the next slide and a timer, and both follow the same arrows.
- Acceptance: the arrow in either window moves both within 1 frame; the timer counts from the first slide; Escape leaves both.

### 3.2 — Transitions and builds, from the Editor's motion
- The Animate tab comes alive: a slide's transition (cut, fade, push, dissolve) and a layer's build use the Editor's keyframes, so a moving FX or loop layer plays on the slide.
- Acceptance: each transition plays its set length (within 1 frame on a 60fps recording); a build shows its layer on the press it names; a looping layer keeps 60fps in Present.

## W4 — Out

### 4.1 — Export from the frames
- PNG, PDF and PPTX draw from the Editor's renderer, one page per slide; the notes go into the PDF's notes pages and the PPTX's notes.
- Acceptance: each slide's PNG equals the Editor's frame export (diff 0); a 5 slide deck gives a 5 page PDF and a 5 slide PPTX with its notes.

## W5 — Docs
- `docs/documentation/19-decks/` rewritten for the one document, and the Editor's frame docs link it.
- Acceptance: `pnpm docs:check` ok; every command named in 1.3 and 3.1 is in the docs.

## W6 — Look once, the plan closes
- Light and dark: a deck in Deck, the same file in the Editor, Present with the presenter view (a recording), a transition (a recording).
