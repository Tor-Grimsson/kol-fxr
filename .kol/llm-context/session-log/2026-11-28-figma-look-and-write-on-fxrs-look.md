# Session: fxr on Figma's measured look, and Write on fxr's look

**Date:** 2026-11-28
**Agent:** Claude (Grim), Fable 5.2, with two build agents
**Summary:** After plan 64: the landing, the accents and the small parts were pulled onto Figma's measured values; search went onto the DS's engine; plan 65 put Write (the writer) into the Editor's frame and is closed.

## Changes Made

### Files Modified
- `src/editor/kolbox.css` — primary accent is Figma's blue, the yellow is a secondary accent, Figma's selected tile and its glyph (`--fxr-accent-selected`, `--fxr-accent-on-selected`); a part of the screen that names its own theme re-reads the colour roles and accents
- `src/editor/ui/SplitButton.jsx`, `TileButton.jsx`, `Tip.jsx` (new) — fxr's split button, 32 tile and tooltip (1 s delay, 24 high), measured off Figma's own page
- `src/editor/mobile/screens/ScreenLanding.jsx`, `AppCarousel.jsx` — the landing on desktop and phone at `#/home/start`: overlapping cards, the wave mark's main menu, arrows, a split button that picks apps or a Library list, a mono breadcrumb, Escape goes back
- `src/editor/ui/NavRow.jsx`, `nav/RailSwitcher.jsx`, `nav/AccountMenu.jsx`, `ui/HomeRail.jsx`, `ui/RightRail.jsx` — nav rows have one state (hover); the strip's current app on Figma's selected tile; the account chip redrawn; Preview is the split button
- `src/editor/nav/LabeledControlSection.jsx` (new, 28 files switched to it); `pages/Labs.jsx`, `pages/Morph.jsx` — rails resize like the Editor's
- `src/editor/search/rows.js`, `shell/windows/WindowShortcuts.jsx`, `package.json` — `@kolkrabbi/kol-search` 0.3.0 behind Cmd+K; the shortcuts sheet has a search field; the search windows are the DS's again
- `src/writer/` (plan 65) — `Writer.jsx` (was `FolioWrite.jsx`), `Rich.jsx`, `EditorChrome.jsx`, `Media.jsx`, `CodeEditor.jsx`, `writer.css`, `settings.js`; `src/editor/pages/Write.jsx`; `src/editor/shell/CanvasView.jsx` (`CanvasRuler` takes `axes`); `src/pages/DevWriteTop.jsx` (new)
- `src/editor/library/FilesDialog.jsx`, `src/ownership.check.mjs` — the files window's body is the DS's `MediaLibrary` again; the half-moved copy is in `_tmp/2026-11-28-plan64/retired/library/`
- `lobby/` — three tickets filed to kol-ds-ui: `KolboxAccentBlueAndSecondary`, `KolboxTooltipDelayAndSize`, `KolboxInputPlainTextField`
- Plan `65-write-on-fxrs-look.md` (CLOSED, results at its foot)

### Features Added/Removed
- Added in Write: Text is the default format; the Editor's frame (library left rail with the file name, Document right rail, the seven menus under the wave mark, one tool row with a More tools overflow); the Editor's ruler with dragging margin markers; three surface levels; a style picker (Body, Heading 1 to 4) on one styleset shared with Markdown's preview; shortcuts as a sheet on S and Alt+S; View's Light and Dark canvas; images in Text (picker, five placements with wrap, width field and drag handle)
- Removed in Write: the New document window, the document tab strip, the menu bar and header rows, the shortcut list in the rail, Save to Media and Save to Private (they only downloaded the file), every old-look class and colour utility, every hand-made control

## Current State

### Working
- `pnpm build` green; 28 of 28 `*.check.mjs` green (the ownership check included); console clean on `#/write` in Text, Markdown and Code and on `#/editor`
- Plan 65's acceptance lines measured on screen; pictures `_screenshots/68` to `76`

### Known Issues
- Plan 64 is still unverified screen by screen (his: "another bug hunt"); its phases are not marked built
- Nothing mounts `FilesDialogHost`, so the files window is on no screen
- Two tooltips in the app until the DS ticket returns: fxr's `Tip` on its own parts, the DS's instant one elsewhere
- Write: an image's placement or width is not on the undo list; an image put in at the very start of a paragraph stands before it
- Phone and older pictures in `_screenshots/` predate the blue accent

## Next Steps
1. The bug hunt over plan 64's screens, when he calls it
2. When the three DS tickets return: bump, drop the accent block, `Tip.jsx` and the input workarounds
