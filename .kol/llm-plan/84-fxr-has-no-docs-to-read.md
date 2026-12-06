# Plan — fxr has no docs to read

**Raised:** 2026-12-02, the user, after asking how LTTR/INK's variable width works and finding fxr's own nib undocumented for him. Points verbatim: *"so this is the problem, we have no documentation on the features. we need documentations? can we make fxr.kolkrabbi.io/docs for a simple markdown reader like workshop or similar, actually atlast.kolkrabbi.io/website/site/docs I think solved this exact problem ? where we are describe features?"*, then *"wrap to /p"*.
**Status:** 3.1 built, 4.1 built for Type — 2026-12-02, in code by his word (*"get it done entire thing in code not figma, GO"*): W1 frames and W2 skipped. Open: 4.1 for the other 18 sections; whether build notes stay off the site (built hidden, as proposed).
**Shape:** W › phase › list.
**Laws carried:** one source: the reader reads `docs/documentation/` as it stands, never a copy; the docs framework holds (`docs/_framework/`, `pnpm docs:check`). KOL first: a reader the design system ships is used, a gap in it is a lobby ticket to kol-ds-ui, never a local shim; Atlas's reader is the reference for the look, not code to copy across repos. The look is drawn in `fxr--kol` first and he edits it; his edited frame is the spec (plans 81, 83). User-facing text he has written is copied verbatim. Nothing deleted, retired to `_local/retired/`.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 and 390 by 844 against the approved frames, saved to `_local/screenshots/`.

## What there is, read 2026-12-02

| | |
|---|---|
| fxr's docs | 131 docs in `docs/documentation/00-overview` to `18-research` (plan 74), Type among them (`14-type/01` to `09`, the nib in `04-the-nib.md`). Read only in the repo; written for building fxr (file paths, plan numbers), not for someone using it |
| Atlas's reader | `kol-atlas/apps/website/src/site/docs/`: its own parser over `@kolkrabbi/kol-markdown` (`parse.js`, it adds `:::` fences, nested lists and multi-line quotes), a shell of three rails (left nav, top, right on this page), Figure and Code blocks, `content/<lang>/<group>/<nn>-<slug>.md` routed at `/docs/<group>/<slug>`, a `_nav.json` per language |
| KOL's reader | `@kolkrabbi/kol-workshop` 0.48.0 (kol-ds-ui `packages/workshop`): `DocumentationReader`, `ShellLayout`, `ShellRail`, `buildInventory` over a raw-markdown module map, the tag system; the docs framework's own reader. Not installed in fxr |

## W1 — The reader, drawn first

### 1.1 — fxr's docs page as frames
- In `fxr--kol`, a new section with frames: `/docs` home, a doc page (left nav by section, the article, on this page), and the same at 390 by 844. Drawn from `kol-workshop`'s parts as the library has them, with Atlas's reader as the reference for the look.
- **Acceptance:** 3 frames (1440 by 900 home and doc, 390 by 844 doc) in their own section; the audit 0 errors on it; PNGs in `_local/screenshots/`.

### 1.2 — What kol-workshop lacks, ticketed
- Atlas's reader does what `kol-workshop` does not (the `:::` fences, nested lists, multi-line quotes, its Figure block, if fxr's docs use them): each gap is read against fxr's 131 docs and the ones fxr needs go to kol-ds-ui as one ticket.
- **Acceptance:** a list of every markdown form in `docs/documentation/` that `kol-workshop` 0.48.0 does not draw, each either ticketed or shown unused.

## W2 — His ruling — TALK

### 2.1 — He edits the frames
- What he leaves is the spec, the look and what the nav lists included.
- **Acceptance:** his word on each frame.

## W3 — fxr.kolkrabbi.io/docs

### 3.1 — The reader on the real docs — ✅ built 2026-12-02
- `/docs` routes to `kol-workshop`'s reader over `docs/documentation/` (one `import.meta.glob`, no copy), built as the approved frames draw it; `/docs/<section>/<doc>` is a doc, its links between docs working.
- **Acceptance:** at 1440 by 900, all 131 docs reachable from the nav, each draws with 0 console errors; every wikilink between docs lands on its doc; within ±4 px of the frames; at 390 by 844 the doc frame's layout; `docs:check` still green.

## W4 — The docs say what a feature does

### 4.1 — Use first, build notes after
- Each doc opens with what the feature does and how to use it, in the docs register (`/tone-of-voice`); the build notes (file paths, plan numbers) move to the doc's foot under their own heading, kept. One section at a time, Type first, his nib question as its first test: `14-type/04-the-nib.md` answers how width, height and angle are set, per letter and per knot, and how they blend between knots.
- **Acceptance:** per section, every doc's first screen is use, not code; 0 file paths above the build-notes heading; the nib doc answers the four questions his LTTR/INK question asked (how width is set, per side or not, the angle, how it blends along the line).

## Order
1.1 and 1.2 → 2.1 (his) → 3.1 → 4.1, Type first.

## Results — 2026-12-02

- **1.2:** no gap ticket. `docs/documentation/` uses no `:::` fences; its pictures (`![[file|caption]]`) are drawn by a renderer fxr hands the reader (`blocks.media`, KOL's `DocFigure`), which is how kol-workshop is meant to be fed. Three wikilinks in tables had an unescaped `|` and split their cells; fixed in the docs (`03-files-and-accounts/06-storage-map.md`, `15-tuner/09-the-engine.md`, `17-phone/01-screens-and-tabs.md`).
- **3.1:** `/docs` is `src/docs/DocsPage.jsx`: `@kolkrabbi/kol-workshop` 0.48.0 and its peer `@kolkrabbi/kol-shell` 0.137.0, pinned; one `import.meta.glob` over `docs/documentation/`; a left rail by section (each led by its INDEX), the reader, the reader's own right rail as the page's outline. At 1440 by 900 all 119 docs reachable from the nav, each draws with 0 console errors; 503 links between docs, 0 broken. At 390 by 844 the sections fold behind Contents, the outline is not drawn, 0 px past the edge. `_local/tmp/045-working-pictures/018`, `023`, `024`. `src/ownership.check.mjs` counts kol-workshop as a base package.
- **4.1, Type:** the site shows each doc above its `## Build notes` heading. All 10 Type docs open with use, 0 file paths above their build notes; `04-the-nib.md` opens with "Four questions, answered" (how width is set, per side or not, the angle, how it blends: linearly between knots, the angle the short way round) and "Using it". `01` and `02` describe plan 83's screen. The engine doc is a use paragraph, the rest build notes. Other sections: not yet split, so their whole text shows.
