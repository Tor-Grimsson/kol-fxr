---
title: Repo map
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The KOL packages with their pins, the notable dependencies, every folder of src/ counted, what is outside src/, and the Dev pages.
tags:
  - project/kol-fxr
  - domain/architecture
  - editor/screen
aliases:
  - repo-map
  - 01-repo-map
sources:
  - package.json
  - src/App.jsx
  - src/pages/DevPage.jsx
  - src/editor/kolbox.css
  - src/controls.check.mjs
  - scripts/controls.audit.mjs
  - scripts/controls.allow.json
related:
  - "[[INDEX|overview]]"
  - "[[../../operations/05-sources/INDEX|sources]]"
---

# Repo map

This page is for people building fxr, not for people using it. It says what the app is made of: the packages it takes from the Kolkrabbi design system, the other libraries it leans on, how the code is split by screen, and the Dev pages that exist only while building.

fxr is one web page. Each of its 12 screens has its own code, the frame they share has its own, and the library of files has its own. The Dev pages are not part of the app and appear only on a developer's machine.

The lookup tables are under Build notes. Every count in them is from 2026-11-29.

## Build notes

### Folders of `src/`

`src/` holds 16 folders and 7 loose files (`App.jsx`, `core.jsx`, `index.jsx`, `kolbox-pages.js`, `main.jsx` and two stylesheets, `index.lib.css` (the engine's, imported by `core.jsx`) and `kolbox.lib.css` (Tailwind and kolbox's sheet, imported by `main.jsx`), named for the old library build). File counts are all files under each folder, counted on 2026-11-29.

| Folder | Files | What it holds |
|---|---|---|
| `src/editor/` | 360 | The frame, and the screens that have no folder of their own: the Editor, Home, Library, Media, Labs, Morph, Randomiser. The phone kit, the library and its sync, the stylesheets. Broken down below |
| `src/loops/` | 209 | The generators that move: 147 loops in 23 families |
| `src/monitor/` | 115 | Monitor: the rack, its 59 modules, its patch store |
| `src/generate/` | 53 | The nine generate styles and Line Swell |
| `src/typelab/` | 44 | Type: the engine, the canvas, the Proof, the animation as a clip, the files |
| `src/filters/` | 29 | The shader effects: Canvas 2D, Pixi and GL |
| `src/deck/` | 22 | Decks: the slide model (from kol-deck), the screen, Present, export, the starter layouts |
| `src/tune/` | 25 | The Tuner: the screen, the board, the moving form, the engine |
| `src/writer/` | 2 | Write: the Text and Code editors and the library client |
| `src/pages/` | 8 | The Dev pages |
| `src/kinetic/` | 7 | The kinetic type engine and its presets |
| `src/brand/` | 6 | The brand logos |
| `src/packs/` | 4 | The registration of generators, effects and motion into the engine |
| `src/assets/` | 1 | The loader mark, `fxr-mark.svg` |
| `src/components/` | 1 | `styleguide/TypeBlock.jsx` |
| `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` | 1 | The six construction marks, `index.jsx` |
| `src/data/` | 1 | `typography-cuts.js` |

#### Inside `src/editor/`

25 folders and 10 loose files (`KolboxView.jsx`, `EditorProviders.jsx`, `kolbox.css`, `OutputView.jsx` and six more). 360 files in all.

| Folder | Files | What it holds |
|---|---|---|
| `shell/` | 63 | The rails, the menus, the dock, the right rail's sections, the Layers list, the export window and the clip window, the Editor's windows |
| `compose/` | 63 | The document store, the canvas, the layer model, the renderer, paints, stroke, auto layout, booleans, vector editing |
| `mobile/` | 6 | The phone kit and its 10 screen files |
| `params/` | 25 | The clock, bindings, easings, the parameter schemas |
| `ui/` | 19 | Shared pickers and menus, the file card, `HomeRail.jsx` and `LeftRail.jsx` |
| `modes/` | 24 | The palette, pattern and type layers' own code |
| `labs/` | 26 | Labs' parts (the Randomiser tab, the nine at once) and the parameter rows the Editor shares with it |
| `library/` | 16 | The stored library, the sync to the Worker, the shipped files |
| `generate/` | 11 | The Generate and Repeat layers' rows and store |
| `lib/` | 14 | App settings, the clip store, download, the theme helpers |
| `app/` | 11 | The hosts the frame mounts: Settings, Sign in, the phone's bottom bar, the width gate |
| `pages/` | 11 | One file per screen: Editor, Home, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, Deck |
| `files/` | 11 | Autosave, versions, places, the portable file, the account |
| `home/` | 7 | Home's top bar, file rail, example files, covers |
| `color/` | 7 | The palette and the colour picker's parts |
| `morph/` | 7 | The morph build and its steps |
| `nav/` | 7 | The transport bar, the rails' frames, the menu bar, the account menu |
| `layout/` | 4 | The catalog page and grid Home and the Library use |
| `state/` | 4 | The keymap, the active tool, the global shortcuts, workspaces |
| `morphScreen/` | 3 | The Morph screen's stage |
| `randomiser/` | 3 | The Randomiser's rail and screens |
| `components/` | 2 | `Hint.jsx`, `Pane.jsx` |
| `search/` | 2 | Cmd+K |
| `styles/` | 2 | `kol-editor.css`, `kol-labs.css` |
| `windows/` | 0 | An empty folder |

Outside `src/`:

| Path | What it holds |
|---|---|
| `api/` | The Worker, its schema and migrations |
| `docs/` | This vault |
| `public/` | Fonts, icons, the share image, the Tuner's library of 151 marks |
| `scripts/` | `dev.mjs`, `invite.mjs`, `icons.mjs`, `docs.check.mjs`, `controls.audit.mjs` with its allow list, and five generator tools |
| `.kol/` | Agent state: context, plans, the doc framework. Not part of the vault |
| `_local/` | Everything kept out of the repo, gitignored: `retired/` (taken out of the tree, kept), `tmp/` (scratch), `screenshots/` (pictures for him, numbered), `trash/` (filled only on his word) |

Each section's INDEX has its own code map of the folders it covers.

### The KOL packages

Taken from npm as an ordinary consumer, pinned exact, never linked. KOL owns what is drawn and fxr its engines; `src/controls.check.mjs` fails on a control made here. [[../../operations/05-sources/INDEX|Sources]] has the import counts.

| Package | Pinned | What fxr uses it for |
|---|---|---|
| `@kolkrabbi/kol-component` | 0.381.0 | Components: buttons, inputs, menus, cards, tabs |
| `@kolkrabbi/kol-icons` | 0.74.1 | The icon set |
| `@kolkrabbi/kol-hardware` | 0.11.1 | Monitor's module panels and knobs |
| `@kolkrabbi/kol-framework` | 0.74.1 | Theme boot, the loader, the Vite helpers |
| `@kolkrabbi/kol-theme` | 0.227.0 | Colour and type tokens |
| `@kolkrabbi/kol-media-client` | 0.7.0 | The media buckets |
| `@kolkrabbi/kol-brand` | 0.2.0 | Named only in `vite.config.js`'s optimizer exclusions; no import in `src/` |
| `@kolkrabbi/kol-search` | 0.3.0 | The index behind Cmd+K |

### Notable dependencies

| Dependency | What it is for |
|---|---|
| `three` | The GL engines in Labs and the effects |
| `pixi.js`, `pixi-filters` | The GPU filter tier |
| `paper` | Path geometry: Type's union and the Tune feed |
| `opentype.js` | Glyph outlines for the text layer |
| `spiro` | Type's curve through its knots |
| `d3-delaunay`, `d3-force`, `simplex-noise` | Generators in `src/loops/` |
| `colord` | Colour maths for blend |
| `gsap` | The phone's app carousel |
| `mediabunny`, `webm-muxer` | Writing video: export and Monitor's recorder |
| `@codemirror/*`, `react-markdown`, `remark-gfm`, `react-syntax-highlighter` | Write's Code format and its Markdown preview |
| `pdf-lib`, `pptxgenjs` | A deck's PDF and PPTX export |
| `use-context-selector` | Monitor's patch routing |

### The Dev pages

`#/dev` exists only under a dev server (`import.meta.env.DEV` in `src/App.jsx`) and is not part of the app. It stays in the tree on purpose.

| Address | What it shows |
|---|---|
| `#/dev` | Two tabs: Cards, and FX changelog |
| `#/dev/mobile` | The phone's parts at the phone's width |
| `#/dev/splash` | A desktop demo of the phone's landing carousel |
| `#/dev/write-top/b`, `#/dev/write-top/c` | Write's two other tops, drawn as pictures |
| `#/dev/type` | The type lab's engine and canvas, bare |
| `#/dev/construction` | The six construction marks drawing the Atlas lockup's construction |

### Code map

| File | What it holds |
|---|---|
| `package.json` | The pins and the dependencies |
| `src/controls.check.mjs` | Every control is KOL's |
| `src/controls.check.mjs` | Every control is KOL's (plan 90): fails on a hand-made control or a look-changing forced style outside the phone code that `scripts/controls.allow.json` does not allow |
| `scripts/controls.audit.mjs` | The sweep behind it (`pnpm controls`): each hit as swap, gap (its number), allowed or frozen phone code |
| `scripts/controls.allow.json` | The allow list: file, a piece of the tag, the reason, the gap number for those waiting on a KOL ticket |
| `src/App.jsx` | The Dev page mount, `PAGES`, behind `import.meta.env.DEV` |
| `src/pages/DevPage.jsx` | The Dev page and its sub-addresses |
