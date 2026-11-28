# Session: Kolbox — through the package, then the editor owned again (plans 55, 56)

**Date:** 2026-11-27
**Agent:** Claude (Grim), Opus 5.5
**Summary:** fxr took kol-ds-ui's new kolbox editor look, first as the published package (plan 55), then as its own source with the package dropped (plan 56), and built the fixes and features on top.

## Changes Made

### Files Modified
- `src/` — kol-ds-ui design-editor 0.49.1 source copied in (engine + `editor/kolbox/`); fxr's pre-kolbox editor in `_tmp/2026-11-27-local-editor/`
- `src/App.jsx`, `src/main.jsx` — kolbox mount, one sheet (`kolbox.lib.css`), `data-theme-variant` stamped at boot, old paths land on hash addresses, `/signin` `/join` `/account` open the sign-in window
- `src/editor/kolbox/app/WindowSignIn.jsx`, `SettingsHost.jsx` — sign-in window in the kolbox look (sign in, create from invite, request invite)
- `src/editor/library/{LibraryProvider.jsx,mergeRemote.js,mergeRemote.check.mjs}`, `kolbox/home/samples.js` — examples carry `sample` and never sync
- `src/editor/library/filesDialogStore.js`, kolbox Labs/Morph/Randomiser/Editor — old Files window retired; Files…/⌘O → Home, Save as → kolbox window
- `src/editor/kolbox/files/{Autosave.jsx,versions.js}`, `editor/MenuBar.jsx`, `pages/Editor.jsx` — autosave + Version history
- `src/editor/kolbox/ui/FileCard.jsx`, `pages/{Home,Library}.jsx` — fxr's own card, cover fills
- `src/editor/labs/catalog.js`, `kolbox/labs/Generate.jsx`, `pages/Labs.jsx`, `kolbox/randomiser/*`, `pages/Randomiser.jsx`, `editor/generate/labsGenerate.js` — Generate in Labs and the Randomiser back (plan 54)
- `public/fonts/TG/` (was lower-case `tg`, plus two italics), `public/fonts/inter/`
- `package.json` — KOL bumps (component 0.381.0, shell 0.132.0, theme 0.227.0, icons 0.72.0, framework 0.74.1, hardware 0.11.1, dashboards 0.18.0, tuner 0.1.0); design-editor added then removed
- `.kol/llm-context/ARCHITECTURE.md` §2 note; plans 55, 56, `56-w3-parked-work-list.md`; docs 00/01/02/12 INDEX warnings

### Features Added/Removed
- Added: kolbox editor (Home, Library, Editor, Labs, Morph, Randomiser), sign-in window, autosave, version history, filling cards, Generate in Labs/Randomiser
- Removed (to `_tmp/`): Hub layout, old account pages + HomeStage, old Files window on kolbox, index.css
- Live account: the 14 example copies soft-deleted (`imwzl6kso-*`, deleted = 1)

## Current State

### Working
- All screens 0 errors on dev and `vite preview`; `pnpm build` green; mergeRemote and letter checks pass; signed-in save reaches the live account (verified in D1)

### Known Issues
- Versions are browser-local (IndexedDB), not on the account
- Autosave covers the Editor screen only, and only files already saved once
- Settings › Style row offers Default, which fxr ignores (always kolbox)

## Next Steps
1. Versions on the account (a `document_versions` table behind the Worker) when history must follow across machines

## Amended — 2026-11-28

- Covers: a save stores `coverSvg` (vector, ≤64 KB) beside the thumb; the raster is 720 when no vector is kept; Home draws older non-frame files live (`kolbox/home/liveCovers.js`)
- Account: session picture reads `avatar`; Settings › Profile (picture upload and remove, name, email) in `kolbox/editor/windows/Profile.jsx`
- Look: About tab and text fields in sans (kolbox's sm Input is the mono number field), sign-in fields md + 8 px sides, error and dim on kolbox roles, every focus ring muted grey (one rule at the end of `kolbox/kolbox.css`)
- Home: Designs and Motion places, list view by default, counter removed
- Media is its own page (`#/media`, rail entry) with the bucket's folders, breadcrumb, search across the bucket and grid or list; Library keeps Editor, Labs, Randomiser, Morph
- Invites back under Profile in Settings (new link, open requests); a bare `/join` opens Request an invite; Library and Media search 24 px sans
