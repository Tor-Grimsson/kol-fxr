# Plan — fxr's docs on Atlas's reader

**Raised:** 2026-12-03, the user, on the live `fxr.kolkrabbi.io/docs-documentation-INDEX` next to `atlas.kolkrabbi.io/website/site/docs` and `ui.kolkrabbi.io/library`. Points verbatim: *"? this is the docs?"*, *"just relative to [Atlas] and [KOL's library] you think this is nice?"*, *"I'd rather go for atlas then workshop, since workshop is tailored to the showcase while atlas is brand new and nice?"*, *"why? why does it need to goy through kol-ds?"*, *"atlas is client work, so it wouldnt from there anyway, we can make fxr the prototype, take atlas but use our font and system?"*, *"stop trying to take action premature"*, *"wrap to plna"*.
**Status:** built 2026-12-03 on his "go on plan". Open: his word on 1.2 (sections, icons) and 2.1 (front page words), built as proposals.
**Shape:** W › phase › list.
**Laws carried:** his ruling 2026-12-03: Atlas is client work, so its reader is taken into fxr and fxr owns it, the prototype; no kol-ds-ui ticket for it. Drawn in fxr's own type and colours (KOL's fonts, `src/editor/kolbox.css` roles), never Atlas's brand (its wordmark, words, colours, fonts). One source: the reader reads `docs/documentation/` as it stands (plan 84). `pnpm docs:check` holds. User-facing text he has written is copied verbatim. Nothing deleted: kol-workshop's page retires to `_local/retired/`. Nothing built before he says go.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 and 390 by 844, beside Atlas's docs at the same sizes, saved to `_local/screenshots/`.

## What there is, read 2026-12-03

| | |
|---|---|
| fxr's `/docs` now | `src/docs/DocsPage.jsx` (plan 84): kol-workshop 0.48.0's `DocumentationReader` in a page I laid out by hand. A flat left list of all 119 docs, no top bar, no search, no front page (it opens on the vault's INDEX table, written for building fxr), and workshop's showcase right rail (View components, Copy path, Graph view, tags) |
| Atlas's reader | `kol-atlas/apps/website/src/site/docs/`, about 840 lines: `shell/` (TopRail, LeftRail, RightRail, DocsFooter), `blocks/` (Blocks, Code, Figure), `parse.js` over `@kolkrabbi/kol-markdown`, `docs.css`. Top rail with a Docs tag, sections and search; left rail with a filter (`/`), groups with an icon, a count and a chevron, folded but for the open page's, the open page lit with an accent bar; right rail "On this page" with the heading in view lit, folding into a bar under 1280; a front page with a title, a lede, search and a card per path; a one-row footer. Uses only kol-icons and kol-markdown from KOL |

## W1 — Atlas's reader in fxr

### 1.1 — The reader taken across and made fxr's — ✅ built 2026-12-03
- Atlas's shell, blocks and parser come into `src/docs/` as fxr's own files, each saying where it came from. Atlas's type, colour and word files are replaced by fxr's: KOL's fonts and kolbox's roles, fxr's words. kol-workshop's page and its two packages retire.
- **Acceptance:** at 1440, `/docs` has a top rail, a left rail with a working filter and folding groups with counts, the doc, and an outline whose lit heading follows the scroll; 0 Atlas brand words, colours or fonts in `src/docs/`; all 119 docs reachable, 0 broken links between them, 0 console errors; at 390, 0 px past the edge, the left rail behind a Menu button.

### 1.2 — The sections as Atlas's groups — TALK, built as a proposal 2026-12-03
- Atlas groups its pages under section labels (Guides, API, SDKs, Changelog), each group with an icon. fxr has 19 folders. Which labels fxr's top rail and left rail carry, which folders sit under each, and each group's icon are his.
- **Acceptance:** his word on the labels and the icons.

## W2 — A front page

### 2.1 — `/docs` opens on fxr, not on the vault's index — TALK, built as a proposal 2026-12-03
- In Atlas's shape: a title, one line on what fxr is, search, then a card per path, each with a line on what you do there. The words are his to set or approve; the vault's INDEX stays a doc in the rail.
- **Acceptance:** his word on the words; then at 1440 the front page draws them, every card lands on its doc.

## W3 — The docs read as use

### 3.1 — The other 18 sections use first (plan 84 4.1, carried) — ✅ built 2026-12-03
- Type's 10 docs are done; each other section's docs open with what the feature does and how to use it, build notes at the foot under `## Build notes`, which the site does not show.
- **Acceptance:** per section, 0 file paths above `## Build notes`; `docs:check` green.

## Order
1.2 and 2.1 (his) → 1.1 → 2.1 built → 3.1, a section at a time.

## Results — 2026-12-03

- **1.1:** `src/docs/` is fxr's reader: `content.js` (docs, routes, parser), `Blocks.jsx`, `Rails.jsx` (top, left, right rails), `DocsPage.jsx`, `docs.css` (Right Grotesk Compact titles, Inter text, JetBrains Mono code, kolbox colours). kol-workshop and kol-shell removed from package.json, `@kolkrabbi/kol-markdown` 0.2.0 pinned; the workshop page is in `_local/retired/001-docs-on-workshop/`. Routes: `/docs/<section>/<doc>`, a folder's INDEX at `/docs/<section>`, the vault INDEX at `/docs/index`.
- **Measured at 1440:** 119 docs reachable, 509 links between them, 0 broken, 0 console errors; top rail 72, left rail 264 with filter (`/`, ⌘K) and 19 folding groups with counts; outline lit heading follows the scroll. At 390: 0 px past the edge, the rail behind Menu, Escape closes it. Pictures `_local/tmp/045-working-pictures/025` to `029`.
- **1.2, regrouped by feature on his word (2026-12-03, *"not by feature? editor, writer, typelab, labs, randomiser, morph etc?"*, then *"yes and 'home' or whatever we call the file system"*):** Screens (Home with Files and accounts, Media, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner), File (Editor, Generative, Effects, Parameters and binding, Motion, Type layers, Export: 47 docs, too many for one fold, so a section of its own), Shared (Overview, Frame, Construction, Phone, Research). The doc files stay in their folders; `SECTIONS` in `src/docs/content.js` groups them. 119 docs, each in one group, 509 links, 0 broken, 0 errors; `_local/tmp/045-working-pictures/030`, `031`.
- **2.1 proposal:** title "fxr", one line, search, a card per group under each section, each card's line its INDEX description.
- **3.1:** 107 docs in 17 sections rewritten use first by seven docs agents; `node _local/tmp/005-check-paths.mjs` reports 0 file paths above Build notes in all of them. 18-research's three records keep their paths: they are kept exactly as written.
- Gates: build, checks, docs:check (131) green.
