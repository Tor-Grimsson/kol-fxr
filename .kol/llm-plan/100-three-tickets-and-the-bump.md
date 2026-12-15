# Plan — The three tickets and the bump

**Raised:** 2026-12-15, the user: *"ignore figma and /p to adress everything else"*. The work is fxr's lobby queue (`lobby/inbox/OldNamesIconMenuRow.md`, `OneSearch.md`, `TgRotMono-fxr.md`) and the ten stale `@kolkrabbi/*` packages found at boot.
**Status:** built 2026-12-15; the three tickets are closed on both sides. Since: the search page's bar reads Search results with no place lit, and a place pressed leaves the search; `pnpm docs:check` passes (the moved files' references repointed to KOL, the check reads KOL's sources for storage keys).
**Shape:** W › phase › list.
**Laws carried:** The DS owns every part fxr draws; fxr owns engines and wiring (ARCHITECTURE §2). KOL pins stay exact. Nothing is deleted: what leaves goes to `_local/retired/NNN-<what>/`. A doc is corrected in the same change as the code it describes (`pnpm docs:check`). After a bump, read the dep from disk and load the app in a browser; a green build is not verification. No middot. Figma is out of scope.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks.

## The cause

All three tickets ride on KOL versions fxr does not have yet: TgRotMono needs kol-theme 0.285.0 and kol-shell 0.166.0, OneSearch needs kol-theme 0.288.0, kol-search 0.5.0, kol-component 0.450.0 and kol-shell 0.168.0. One bump to latest serves all three, so it goes first.

## W1 — fxr takes the current KOL packages

### 1.1 — Bump every `@kolkrabbi/*` to latest — ✅ built 2026-12-15
- kol-component 0.450.0, kol-shell 0.168.0, kol-theme 0.288.0, kol-folio 0.12.0, kol-search 0.5.0, kol-markdown 0.2.2, kol-hardware 0.13.4, kol-framework 0.85.1, kol-icons 0.82.1, kol-media-client 0.7.1, pinned exact.
- Read each package's CHANGELOG for breaking entries between the old and new version, and fix what they name in `src/` in the same phase.
- **Acceptance:** `pnpm outdated --config.minimum-release-age=0 "@kolkrabbi/*"` lists nothing; the dev server starts and Home, Editor, Write and Monitor load with 0 console errors.

## W2 — Old names leave (OldNamesIconMenuRow)

### 2.1 — Imports move to the current names — ✅ built 2026-12-15
- `Icon` → `IconLoader` (4 files), `MenuDropdownItem` → `MenuRow`, `MenuDropdownDivider` → `MenuDivider` and `MenuDropdownNest` → `MenuFlyout` (1 file, the same ledger), `ControlSection` → `LabeledControlSection` (24 files). Import and uses only, nothing else in the file.
- **Acceptance:** `grep -rnE "\b(Icon|MenuDropdownItem|ControlSection)\b" src` finds no import of the old names (`LabeledControlSection` and `IconLoader` excepted).

### 2.2 — The ticket closes — ✅ built 2026-12-15
- Ledger row 🟢, entry to `done/`, KOL's receipt updated.
- **Acceptance:** the ledger row reads 🟢.

## W3 — TG Rot and TG Rot Mono (TgRotMono-fxr)

### 3.1 — The new font files are served — ✅ built 2026-12-15
- Old `TGRotVF.woff2` and `TGRotItalicVF.woff2` to `_local/retired/124-tg-rot-2026-11-12/`; the four files from `kol-foundry/tg-typefaces/typefaces-exports/web/` into `public/fonts/tg-typefaces/`.
- **Acceptance:** the served files' sha256 begin `c074e3b22c00`, `f0bc211176e9`, `bda905155fd0`, `fcbcf8627581`; mono text computes TG Rot Mono (kol-theme 0.287.0 made it the mono and dropped the `data-mono` switch) and the network list loads `TGRotMonoVF.woff2`.

### 3.2 — TG Rot Mono in the text layer's family picker — ✅ built 2026-12-15
- Add it beside JetBrains Mono in `src/editor/modes/type/families.js` (and `fontLoader.js` if it needs the file), loaded from the same woff2; update `docs/documentation/09-type-layers/01-text-layer.md`.
- **Acceptance:** the picker lists TG Rot Mono; a text layer set to it computes `font-family` TG Rot Mono; `pnpm docs:check` passes.

### 3.3 — The ticket closes — ✅ built 2026-12-15
- **Acceptance:** the ledger row reads 🟢.

## W4 — One search (OneSearch)

### 4.1 — Home's search runs on `useSearch` — ✅ built 2026-12-15
- Describe Home's model once with `createSearch` (types files and folders; filters by, folder, date; the orders), spread `s.field` on `HomeRail`, draw kol-shell's `<CatalogSearch {...s.results}>` while `s.open`, give `CommandOverlay` `s.top(words)` and `s.allRow(words)`. Read KOL's `30-search-system.md` and the folio and chess examples first.
- **Acceptance:** typing on Home lists matches; Enter opens the results and the address holds the search; Back returns to Home; ⌘K lists the same matches for the same words.

### 4.2 — fxr's own panel filters and kept searches retire — ✅ built 2026-12-15
- Once `useSearch` holds them, fxr's own filter and kept-search code goes to `_local/retired/125-home-own-search/`; the Home docs in `docs/documentation/02-home-and-library/` follow.
- **Acceptance:** no file under `src/` defines Home's own filter or kept-search state; `pnpm docs:check` passes.

### 4.3 — The ticket closes — ✅ built 2026-12-15
- **Acceptance:** the ledger row reads 🟢.

## Close

- One browser look in light and dark at Home (search field 32 high, the results view), the writer's menus, the right rail and a text layer in TG Rot Mono; then `vite preview` of the built bundle, since this is a dependency change.
