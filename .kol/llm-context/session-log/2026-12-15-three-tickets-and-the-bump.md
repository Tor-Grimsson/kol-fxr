# Session: The three tickets and the bump (plan 100)

**Date:** 2026-12-15
**Agent:** Claude (Grim)
**Summary:** fxr takes the latest KOL packages and closes OldNamesIconMenuRow, TgRotMono-fxr and OneSearch; Home's search is KOL's one search; `pnpm docs:check` passes again.

## Changes Made

### Files Modified
- `package.json`, `pnpm-lock.yaml` — kol-component 0.450.0, kol-shell 0.168.0, kol-theme 0.288.0, kol-folio 0.12.0, kol-search 0.5.0, kol-markdown 0.2.2, kol-hardware 0.13.4, kol-framework 0.85.1, kol-icons 0.82.1, kol-media-client 0.7.1, exact.
- `src/monitor/modules/{math/kit.js,parametric/*}` — `Icon` → `IconLoader`; `src/editor/shell/LiveFilterRows.jsx` — `MenuRow`, `MenuDivider`, `MenuFlyout`; 24 files `ControlSection` → `LabeledControlSection`.
- `public/fonts/tg-typefaces/` — new TG Rot, TG Rot Italic, TG Rot Mono and its italic; old TG Rot in `_local/retired/124-tg-rot-2026-11-12/`.
- `src/editor/modes/type/families.js` — TG Rot Mono as a render family in the text layer's picker.
- `src/editor/pages/Home.jsx` — `createSearch` model (Files, Folders; By, In, Kind, Date; Created, Name), `useSearch` on HomeRail, `CatalogSearch` while a search is open, address in `/?q=…`, bar reads Search results, a rail press leaves the search. Old copy in `_local/retired/125-home-own-search/`.
- `src/editor/search/ModalSearchHost.jsx` — ⌘K's Files rows from Home's `s.top` and `s.allRow`.
- `scripts/docs.check.mjs` — storage-map coverage also reads `node_modules/@kolkrabbi/*/src`.
- `docs/` — 26 docs repointed from moved files to their KOL or fxr homes; text-layer doc names TG Rot Mono; storage map drops `kol-fxr:dock-h`, counts 34.
- `lobby/` — the three tickets 🟢 in `done/`; kol-ds-ui's three receipts and ledger rows written by hand (their `-fxr` names defeat `lobby-close`).

## Current State

### Working
- `vite preview`: nine screens, 0 console errors; search lists matches, Enter opens results at `/?q=`, Back returns, ⌘K lists the same; mono computes TG Rot Mono; `pnpm docs:check` ok.

### Known Issues
- None found.

## Next Steps
1. The Figma remainder (FigmaLibraryAfterFinalPass, TreeRow lead in `kolbox.css:553`), on his word.
