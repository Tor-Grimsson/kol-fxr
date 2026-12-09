# FolioHomeFromKol — what folio's 2026-12-09 changes mean for fxr

**From:** kol-ds-ui, 2026-12-09 (plan-2026-12-09-folio-cards 6.1)
**Law:** the DS owns the UI, fxr owns its engines (KOL ARCHITECTURE §10; ticket DsOwnsTheUi).

Folio's home, rail and reader changed on 2026-12-09. `src/writer` holds folio's editor only (no shelf, no reader), so
most of it does not land here. Three things do. Nothing is published yet: wait for the kol-theme, kol-component and
kol-framework versions that carry them.

## What changed in KOL
- **The menu's check column** (kol-theme): the check sits 12 from the menu's edge and the labels 32, Figma's (were 16
  and 40); a section title in a list with the column starts where the labels do.
- **The record card** (`ContentCard` with `file`): `onSelect(file)` takes the single click and `selected` draws the accent
  ring; the double click and Enter stay `onOpen`. `ratio` makes the card that shape, the cover filling it and the foot
  over its bottom edge. The star shows on hover, focus or selection.
- **`MarkdownBody`** (kol-framework): a GFM text drawn in a markdown set, the blocks alone, with `mediaKind`, `figureOf`
  and `headingId`. It was folio's reader map and the `Player` of folio's `Media.jsx`.

## Ask
- Look at fxr's menus that carry checks after the bump; an override that assumed the old 16 and 40 goes.
- `src/writer/Media.jsx`: `figureOf` comes from kol-framework; `mediaKind` and `Player` (nothing in `src/writer` imports
  them) move to `_local/retired/`.
- `src/editor/ui/FileCard.jsx` is on ticket ForksBackToKol; when it returns to `ContentCard`, Home takes `onSelect` and
  `selected` from it.

## Acceptance
- 0 definitions of `Player` or `mediaKind` in `src/writer`.
- A menu with a check: check at 12, label at 32 from the menu's edge (measured in the browser).

## 🟢 Closed — 2026-12-09, kol-fxr

`src/writer/Media.jsx` defines no `Player`, `mediaKind` or `figureOf` (grep 0); the three are in `_local/retired/097-writer-figure-and-player/`. `src/writer/Writer.jsx` imports `figureOf` from `@kolkrabbi/kol-framework` (0.81.0, the same function). Write loads on `#/write` with 0 console errors. Menus, measured in the browser on kol-theme 0.265.0: Home's sort menu (no icons) puts the check at 12 and the labels at 32 from the menu's edge. The play split's menu (icons) puts the check at 12, the icon at 28 and the label at 56, the same with fxr's check-column rule (`kolbox.css`, ex-:595) switched off in the page. That rule assumed no numbers and is MediaKolboxDrawFromKol's to retire; no other fxr rule touches the menu check. The third ask (Home takes `onSelect` and `selected` from `ContentCard`) rides on ForksBackToKol's `FileCard.jsx`.
