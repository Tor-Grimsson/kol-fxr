# Session: Type edits a letter in its word, and fxr's docs site

**Date:** 2026-12-03
**Agent:** Claude (Opus 5.5)
**Summary:** Plans 83 and 84 built in code on his word, no Figma step; plans 81 (phone frames) and 82 (fxr--kol cleanup) wait on him and on kol-ds-ui.

## Changes Made

### Files Modified
- `src/typelab/glyph.js` — open paths (`open` on the first node), `openD`, `scaleNodes`, `curveSegment`, `makeFirst`, `openAt`, `closePath`; self-check extended
- `src/typelab/canvas/Cards.jsx` (new) — letter, selection and point cards
- `src/typelab/canvas/Canvas.jsx` — click picks a letter in the word, its card, open paths drawn, several knots take one dragged nib, `onPick`/`onView`
- `src/typelab/views/Editor.jsx` — opens in the word's place with the other letters drawn, selection box with 8 scale handles, cards, KOL `Menu` on right-click of a node, Alt-click curve, pen ends open on Escape/Enter/tool change
- `src/typelab/TypeScreen.jsx` — letter depth is always the points canvas, in place; glyph tiles; outline-freeze confirm on the first point edit; Escape order; GlyphWorld off the screen (files kept)
- `src/docs/DocsPage.jsx`, `src/docs/docs.css` (new), `src/App.jsx` — `/docs` through `@kolkrabbi/kol-workshop` 0.48.0 (+ `kol-shell` 0.137.0, pinned); build notes cut from the site
- `src/editor/kolbox.css` — workshop @source lines; `src/ownership.check.mjs` — kol-workshop a base package
- `docs/documentation/14-type/*` — use first, `## Build notes` at the foot; the nib doc answers his four questions
- `docs/documentation/01-frame/01-app-strip-and-addresses.md` — `/docs` route; three table wikilinks escaped in 03, 15, 17

## Current State

### Working
- Type: pick, edit in place, V selection, node menu, Alt-click, open paths, multi-knot nib; 0 console errors at 1440
- `/docs`: 119 docs, 503 links, 0 broken, pictures drawn; 390 folds behind Contents
- build, checks, docs:check green

### Known Issues
- Metric line names left of a picked letter can fall on the neighbour's ink
- Exports write open paths as closed
- Only Type's docs are split use-first; 18 sections still show build detail on the site

## Next Steps
1. His look at Type and `/docs` after the push; his yes or no on hiding build notes
2. Plan 84 4.1 for the other 18 sections
3. Plan 81 W2 (his edits of the phone frames), plan 82's audit calls, kol-ds-ui `LibraryKolboxBehindCode`
