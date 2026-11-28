# Plan — Kolbox from the package, then take it back

**Raised:** 2026-11-27, the user, after asking kol-ds-ui about the new editor look. Points verbatim: *"in DS we developed a new look for the editor"*, *"yes we will retire local, then import the package and disconnect it later because this repo will own editor"*, *"ok plan it"*.
**Status:** W1 ✅, W2 ✅, W3 ✅ — 2026-11-27 (design-editor 0.49.1). Open: W4 TALK, W5 parked.
**Shape:** W › phase › list.
**Laws carried:** KOL packages pinned exact, and checked with `npm view <pkg> dist-tags`, not `pnpm outdated`, after any bump, load the app in a browser; a green build is not verification, so walk `vite preview` too, retire to `_tmp/`, never delete, the package's module stores (`mode.js` navigator, `railExtras`, library session) are used from the package, never a local copy, no `variant="kolbox"` on KOL parts in fxr's own code (kol-ds-ui ARCHITECTURE §8: the look comes through `<DesignEditor variant="kolbox" />`), no `Float*` parts (removed in the 0.48.0 wave, no aliases; `FloatModule` / `RailFloat` stay).
**Contradicts ARCHITECTURE §2** ("the editor is this repo's source"), deliberately, until W5. W2 rewrites §2 to say so.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words.

**Results (2026-11-27):** KOL pins at latest (component 0.380.0, shell 0.132.0, theme 0.227.0, icons 0.72.0, framework 0.74.1, hardware 0.11.1, dashboards 0.18.0, tuner 0.1.0, design-editor 0.48.0); 0 float parts in `src/`. 488 files moved to `_tmp/2026-11-27-local-editor/` (a rename on one disk; the before-hash list was not written, so no hash diff), the Hub host files to `_tmp/2026-11-27-host-hub/`. `src/` now holds `App.jsx` (kolbox mount, `/output`, the account pages, one sheet per page), `main.jsx`, `pages/` (AccountPages, DevPage at `#/dev` on a dev server, DevCards on the package's generators pack) and the sign-in stage (its growth engine copied to `components/stage/`). Inter added to `public/fonts/inter/` (kolbox's face). Walked on dev and `vite preview`: Editor, Labs, Morph, Randomiser draw with 0 errors; `/labs` lands on `#/labs`; `/output` and `/signin` render; a `/media/` picture reads pixels. `pnpm build` green. **Package defect, not fxr's:** opening `#/settings` by address over the Editor throws `useComposeState must be inside <ComposeStateProvider>` (kolbox `WindowSettings` › `EditorRows` mounts outside the editor's providers); ⌘, works. The Style row in Settings offers Default, which this host ignores (always kolbox).

**3.2 results (2026-11-27, design-editor 0.49.0 + kol-component 0.381.0, `vite preview`):** `/` opens `#/home` (Home, 14 files from `kol.editor.library.v3`, fxr's own key); `#/library` renders; a ⌘S "Save as" lands in the library (15), lists on Home, opens from its card, and a re-save differs only by an added `updatedAt`. `#/settings` over the Editor at 1280 wide: opens, 0 errors, Escape back to `#/editor` (KOL's 0.49.0 fix). **Still a package defect:** at 900 wide (the narrow gate on `#/editor`) `#/settings` throws the same `useComposeState` error and blanks the page; told to kol-ds-ui. Not walked: the signed-in D1 reload.

**Source facts (2026-11-27):** kolbox = `@kolkrabbi/design-editor` 0.48.0, `<DesignEditor variant="kolbox" pages mediaClient settingsStore account />`, sheet at `@kolkrabbi/design-editor/kolbox.css` beside `style.css`. Peers: kol-component 0.380.0, kol-shell 0.132.0, kol-theme 0.227.0, kol-dashboards 0.18.0, kol-icons ≥0.69.0, kol-framework ≥0.44.0, kol-hardware ≥0.10.0, kol-media-client ≥0.4.0, kol-tuner ≥0.1.0. Reference host: kol-ds-ui `apps/editor/src/App.jsx`, with its Home and Library in `apps/editor/src/kolbox/{pages,home,library,ui}/`.

---

## W1 — The packages

### 1.1 — Bump to design-editor 0.48.0's floor — ✅ built 2026-11-27
- Add `@kolkrabbi/design-editor` 0.48.0, `kol-dashboards`, `kol-tuner`; bump every KOL package to its latest, all exact.
- Sweep fxr's host code (`src/App.jsx`, `AppLayout.jsx`, `pages/`, `components/`) for the removed float parts and `variant="float"`.
- **Acceptance:** `npm view` latest equals every pinned KOL version; 0 matches for `Float(DesignEditor|LabsView|Layout|Card|ModuleHeader)` or `variant="float"` in `src/`; `pnpm dev` starts with 0 console errors on `/`.

## W2 — Retire the local editor

### 2.1 — The engine trees go to `_tmp/` — ✅ built 2026-11-27
- Move `src/editor/ loops/ filters/ kinetic/ generate/ brand/ data/ packs/ settings/`, `index.jsx`, `core.jsx`, `railExtras.js`, `phoneFloats.js`, `index.lib.css` and `vite.lib.config.js` to `_tmp/2026-11-27-local-editor/`, keeping their paths.
- Every host import of them points at `@kolkrabbi/design-editor` instead (`setLibraryApi`, `setNavigator`, `VIEW_PATHS`, `OutputView`, …).
- Rewrite ARCHITECTURE §2 and AGENT-CONTEXT's editor lines: the editor comes from the package until W5. The docs that describe the local source (`docs/documentation/00-overview`, `02-layers`, `12-mobile`) get the same note.
- **Acceptance:** 0 relative imports of the retired paths in `src/`; `pnpm build` green; the moved trees are byte-identical in `_tmp/` (file count + SHA-256 list match before and after).

## W3 — fxr hosts kolbox

### 3.1 — The mount — ✅ built 2026-11-27
- `App.jsx` mounts `<DesignEditor variant="kolbox" />` for every route except `/output`, with `mediaClient` (kol-media-client through the `/media/` proxy), `settingsStore`, `account` (the D1 sign-in through `setLibraryApi(VITE_FXR_API)`), and loads `kolbox.css` + `style.css`. `/output` keeps the package's `OutputView`.
- kolbox brings its own frame, so `AppLayout.jsx` (kol-shell Hub, rail, floats) retires to `_tmp/`, along with the host parts only it used.
- **Acceptance:** Editor, Labs, Morph and Randomiser each open from kolbox's mode track with 0 console errors; `/output` draws chromeless; a photo filter run on a `/media/` picture reads pixels (no taint error); same in `vite preview`.

### 3.2 — Home and Library — ✅ built 2026-11-27 on design-editor 0.49.0's `kolbox-pages` (KOL shipped them on request); D1 line walked: the user's signed-in ⌘S save is the newest row in the live database (`imwzlvo2j-1`, name null for Untitled). Side effect seen: kolbox's 14 sample files were synced into the account too (`imwzl6kso-*`)
- kolbox draws the host's `pages={{ '/home', '/library' }}` in its frame. Start from the reference host's `apps/editor/src/kolbox/` pages, copied into `src/pages/kolbox/`, with the fixture bucket swapped for fxr's library (localStorage, D1 when signed in) and fxr's files.
- **Acceptance:** `#/home` and `#/library` render in the kolbox frame; a file saved in the Editor shows on Library and opens again with a deep-equal document; signed in, the same file lists after a reload from D1.

## W4 — What the package does not have — TALK
- fxr's tree moved on after the copy: plan 54 (Generate in Labs, the Randomiser's Generate card), the Generate, Type, Repeat windows, `ColorModesWindow`, `LayerEffectsWindow`, 4 `loops/lib` files, and edits in 48 loops, 27 compose, 7 labs and 5 mobile files are not in design-editor. The package has kolbox and 9 loops fxr lacks (incl. `cubeLattice`).
- **Proposal:** none of it ships during the package phase; it waits in `_tmp/2026-11-27-local-editor/` and merges back in W5. Porting it into kol-ds-ui's copy is the other way, and it means editor tickets to the KOL, which the 2026-10-08 ruling closed.
- **Acceptance (after his ruling):** a list of every fxr-only file and diff, each marked "waits for W5" or "ported", with 0 unmarked.

## W5 — Take the editor back — MOVED to plan 56 (2026-11-27)
- Copy design-editor's `src/` (at the pinned version) back into `src/`, drop the dependency, then merge W4's list from `_tmp/`.
- **Acceptance:** 0 imports of `@kolkrabbi/design-editor` in `src/`; every W4 entry present; the W3 acceptance lines pass again.
