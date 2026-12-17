---
_template:
  version: 1
  path: .kol/llm-context/ARCHITECTURE.md
  sync: skip
---

# kol-fxr — Architecture

Load-bearing decisions and constraints. Anything in this document is "we chose this deliberately and it has downstream consequences." Do not revisit without explicit reason. For decision history (alternatives considered, rejections, and evolution), see `./history.md`.

---

## §1 — This directory is the single consolidation target for the scattered editors

There are ~5 half-finished editor prototypes under `kol-apparat/kol-editors/` (`kol-cl-edr`, `kol-draw-3d`, `kol-editor`, `kol-radar`) plus this one. **`kol-fxr` is the one canonical editor they all converge into.** The others become sources to harvest for parts, then retire — not things to keep maintaining in parallel.

**Consequence:** new editor work lands **here**. Don't spin up another editor repo; that is the sprawl we are collapsing. Other prototypes are references, not live codebases.

**Do not revisit** unless the consolidation strategy itself is abandoned.

---

## §2 — The editor is this repo's source, consuming the published DS

The DOM/SVG compositor — canvas + frames, layers, generators, effects, the three chromes — is source in `src/` (`src/index.jsx` and below). It lived in kol-ds-ui as `@kolkrabbi/design-editor` from 2026-09-03 to 2026-10-08 and **came back by user ruling** (plan 06): editor work happens here. The DS tier (`@kolkrabbi/kol-*`) is still consumed as a **normal external npm consumer** — no workspace linking, no symlinks, exact pins.

**Consequence:** stack is **React 19 + Vite + Tailwind 4 + pnpm**. DS updates arrive via npm version bumps; editor changes are commits here. kol-ds-ui's `packages/design-editor` still exists and publishes for its own apps — the two trees diverge from the first edit, and its fate is an open ruling.

**Do not revisit** unless the editor is moved out again by ruling.

**Suspended and restored 2026-11-27 (plans 55 and 56).** For a few hours the editor ran from the published `@kolkrabbi/design-editor` under its kolbox style; plan 56 copied that source (0.49.1) back into `src/` and dropped the package, so §2 holds again. The pre-kolbox editor waits in `_local/retired/061-local-editor/` for plan 56 W3.

**The DS owns the UI; fxr owns the editor's engines (2026-12-08, kol-ds-ui ARCHITECTURE §10, ticket DsOwnsTheUi).** His words: "I thought DS owned the chrome fxr ownedd the engine?", then "that is fucked up, yes it needs to be documented!". Every part fxr draws (a window, rail, menu, control, its frame) is the DS's; fxr owns the editor's engines (state, stores, render loops, its data) and the wiring that hands them to DS parts. A part fxr needs and the DS lacks is a ticket to kol-ds-ui, built there, then consumed; fxr's own copy of a DS part, or its own window built from DS atoms, is a defect. This supersedes plan 06's "no round-trip tickets" and the 2026-10-08 "no DS tickets for editor work"; the text before it is in `_local/retired/094-architecture-before-ds-owns-the-ui/`.

---

## §3 — A neutral editor; the colours are the user's own

The editor is a **neutral, general-purpose** tool and ships **no brand colours**. It reads no colour from CSS: palettes, the pattern's swatches and the palette generator work from the hex the user sets, and a new file starts neutral (an ink and a ground). A file saved with the retired brand colour names opens in their hex (`src/editor/color/legacyColors.js`, old files' data, never offered as swatches). The theme's own role colours (accents, the starred yellow once StarredColourRole lands) are KOL's.

**Why:** his ruling 2026-12-16 (ticket ColourOwnSwatches-fxr): *"fxr shouldnt even have anything saved I just realised, I should save my own, as a user."* and *"palette generator should not pick from saved css files. it should just work with hex, user sets it, not css in the background"*. It replaced "brand as a layer; the brand color layer stays" (2026-11-27), and the brand colours now live in kol-branding.

**Do not revisit** by shipping swatches or reading colour tokens back into the generator.

---

## §4 — Importing kol-editor's functionality means re-skinning its engine — never swapping this UI out

`kol-editor` is the most mature prototype and the **only one with a canvas engine** (Konva + Pixi, real boolean geometry via `polygon-clipping`, a node-edit scaffold, a documented extension API). But on a canvas engine, **functionality and chrome are the same layer** — you cannot lift the Konva capability out from under its own toolbar / inspector / canvas. A wholesale swap (attempted 2026-07-01) replaced this directory's UI and was **reverted**.

**Consequence:** any functional import from `kol-editor` is an **engine-level port + re-skin** (keep the engine, restyle its chrome to this look), not a copy-paste, and never a UI bulldoze. The "look" is CSS + a few chrome components sitting over the engine — that is the portable part.

**Do not revisit** the *re-skin-not-swap* method. **Still open:** *whether* to adopt the Konva engine at all vs. growing shape-editing on the current base — see `./plan.md`.

---

## §5 — Shape-editor parity first; effects and image-fill are later, additive phases

Build a solid vector **shape editor** (canvas/frames, layer reorder, node/bezier editing, canvas background, export settings, boolean, flatten) **before** wiring in effects or richer image-as-fill. Effects come from a **separate effects repo** and register through an extension seam — additive, never baked into core.

**Consequence:** the near-term roadmap is shape-editing. Effects, deeper DS integration, and npm publishing are deferred phases, in that rough order.

**Do not revisit** unless the user reprioritizes.

---

## §N — Non-goals (do not reopen without explicit ask)

- **Forking into parallel editor repos** — the exact sprawl §1 collapses.
- **Shipping brand swatches** or reading colour from CSS in the palette generator (§3).
- **Destructive wholesale codebase/UI swaps** when only functionality was wanted (§4) — the 2026-07-01 lesson.
- **npm publishing** — the editor published as `@kolkrabbi/design-editor` from 2026-07-03, then from kol-ds-ui after 2026-09-03. Since 2026-10-08 nothing is published from this repo; it is an app.
- **Effects / image-fill before shape-editor parity** (§5).
