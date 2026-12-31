# KolNames1231-fxr: four KOL parts and three icons have new names, 19 files here use an old one

**staged:** 2026-12-31, from a kol-ds-ui session
**Release:** kol-component 0.477.0, kol-shell 0.193.0, kol-icons 0.89.0, kol-framework 0.99.0 (all on npm)
**Change:** a rename in the files below, nothing else

## What changed in KOL
- `CatalogHome` is `ChassisHome` (kol-shell). `EditorShell` is `ChassisEditor`, `CollectionTable` is `CmsCollection`, `FileTable` is `FilesList` (kol-component). Same props, same look.
- The icons `home-nav`, `file-nav` and `folder-nav` are `home`, `file` and `folder` (kol-icons): one icon of each.
- The old names still resolve for this one release. They leave with the next one.
- Gone with no new name: `ProsePreview` and `SectionCardItem` (kol-component), `WebsiteFooter` (kol-framework). No file here was found using them; say so in the close if one does.

Some hits in this repo may be its own names and not KOL's (a local `EditorShell` file, a comment). Leave those; this is for what is imported from `@kolkrabbi/*`.

## The files here, counted 2026-12-31

| File | Old name and new |
|---|---|
| `src/core.jsx` | `EditorShell` is `ChassisEditor` |
| `src/deck/DeckScreen.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/OutputView.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/compose/CanvasArea.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/layout/Table.jsx` | `FileTable` is `FilesList` |
| `src/editor/modes/pattern/state.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/modes/type/state.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/nav/spaces.js` | `file-nav` is `file`, `home-nav` is `home` |
| `src/editor/pages/Editor.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/pages/Home.jsx` | `CatalogHome` is `ChassisHome` |
| `src/editor/pages/Labs.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/pages/Morph.jsx` | `EditorShell` is `ChassisEditor` |
| `src/editor/params/controlSize.js` | `EditorShell` is `ChassisEditor` |
| `src/editor/state/keymap.js` | `EditorShell` is `ChassisEditor` |
| `src/editor/state/useGlobalShortcuts.js` | `EditorShell` is `ChassisEditor` |
| `src/editor/variant.js` | `EditorShell` is `ChassisEditor` |
| `src/fx/FxScreen.jsx` | `EditorShell` is `ChassisEditor` |
| `src/morfx/MorfxScreen.jsx` | `EditorShell` is `ChassisEditor` |
| `src/typelab/TypeScreen.jsx` | `EditorShell` is `ChassisEditor` |

## Done when
- [x] The packages are on the versions above or later.
- [x] No file in this repo imports an old name from `@kolkrabbi/*`.

## ✅ RESOLUTION: 2026-12-31

Every old name in `src/`, the docs and `scripts/figma/` is the new one, the Tailwind sources in `src/editor/kolbox.css` included. kol-component 0.479.0, kol-shell 0.193.0, kol-icons 0.89.0, kol-framework 0.99.0, kol-theme 0.317.0. `ProsePreview`, `SectionCardItem` and `WebsiteFooter` were not used here. Verified: Home, Labs, Morph, the Editor, FX, Morfx, Type and Deck open with no error.
