---
title: Switcher and addresses
type: reference
status: active
updated: 2026-12-29
verified: 2026-12-03
description: The switcher, the narrow column at the left of every screen but Home, with its wave mark, File, Home and Settings, how the other screens open, and the hash addresses the app answers to, with their sub-addresses and the old paths that redirect.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - switcher
  - addresses
  - routes
sources:
  - src/main.jsx
  - src/App.jsx
  - src/landing/boot.js
  - src/landing/Landing.jsx
  - src/editor/KolboxView.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/RailSwitcher.jsx
  - src/editor/nav/spaces.js
  - src/editor/files/kindIcon.js
  - src/editor/app/chrome.js
  - src/editor/app/PhoneNav.jsx
  - src/editor/app/GateNarrow.jsx
covers:
  - the switcher
  - hash addresses
  - redirects
related:
  - "[[INDEX|frame]]"
  - "[[02-rails|rails]]"
  - "[[04-wave-mark-menus|the wave mark's menus]]"
  - "[[../02-home-and-library/01-home|Home]]"
  - "[[../02-home-and-library/04-library|the Library]]"
  - "[[../04-editor/INDEX|Editor]]"
  - "[[../05-generative/INDEX|Generative]]"
  - "[[../11-media/INDEX|Media]]"
  - "[[../12-patches/01-patches|patches]]"
  - "[[../13-write/INDEX|Write]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../15-tuner/INDEX|Generate and Tune]]"
  - "[[08-tabs|tabs]]"
---

# Switcher and addresses

![[frame-editor-strip-rails-dock.png]]
*The Editor on `#/editor`: the switcher at the far left (49 wide), the left rail, the canvas with the tool dock at its foot, the right rail.*

The switcher is the 49 wide column at the far left of every screen on a desk but Home (plan 88: Home is the file system, and its rail's title is the menu, see [[../02-home-and-library/01-home|Home]]). It holds the wave mark, a rule, the Editor and Home tiles, and a Settings tile at the foot (plan 90 3.10; the Editor above Home since plan 91 8.1). The address of the screen shown is the hash after `#`; the switcher's lit tile follows it. The other ten screens have no tile: they open from the main menu under the wave mark (its Screens row), and from Home, where a file opens in the screen that made it.

## What the switcher draws

Measured at 1440. A tile is 48 by 40 with a 32 square hover tile in it; the glyph is 18. The lit tile is filled in the selected colour pair (see [[07-themes-and-roles|themes and roles]]) and carries `aria-current="page"`.

| Part | Where | What it does |
|---|---|---|
| Wave mark (`aria-label` "Main menu") | 32 square at 8, 8 | opens the screen's main menu, see [[04-wave-mark-menus\|the wave mark's menus]]; lit while its menu is open |
| Rule | under the mark | a 16 by 1 line |
| Editor | 48 by 40 at y 56 | the open file, in the Editor (`#/editor`), [[../04-editor/INDEX\|Editor]] |
| Home | 48 by 40 at y 96 | goes to the plain address, [[../02-home-and-library/01-home\|Home]]; from a screen that holds a file, two presses (below) |
| The screen's own tools | 48 by 40 each, under Home | the open screen's buttons (below); `aria-pressed` while its panel shows |
| Settings | 48 by 40 at the foot | opens the Settings window, it is not an address; never lit |

The Editor tile is the open editor whatever kind of file is in it. It is lit on every screen that holds a file: Editor, Labs, Morph, Randomiser, Write, Type and Deck. On Library and Media no tile is lit. Pressing the lit Editor tile leaves the route and sends the window event `fxr:switcher-file`, which a screen hears to put its own rail back; from Library or Media it opens the Editor. Home draws no switcher.

From a screen that holds a file (Editor is lit), one press on Home does not leave: it opens a small menu beside the button with one row, Home, and a press on that row goes to Home (plan 91 8.3). Escape, a press away or a second press on the button closes it and nothing moves. On Library and Media, Home is one press.

Under Editor and Home the switcher draws the open screen's own tools, as Figma gives each file kind its own (plan 91 8.2, in place of plan 90's three tiles only). A screen draws them by rendering `SwitcherTools` (`node_modules/@kolkrabbi/kol-component/src/organisms/RailSwitcher.jsx`) anywhere in its tree; the rows land in the switcher's `[data-switcher-tools]` slot. Each tool's tooltip opens to the right of its button, as every switcher tooltip does. A press on a tool swaps the left rail's body, below its head, for the tool's panel; a press on it again, or on Editor, brings the rail's own sections back. A screen with no tools shows Editor, Home and Settings only.

| Screen | Tool | Icon | Key | Its panel |
|---|---|---|---|---|
| Editor (`#/editor`) | Inserts | `plus-square` | Shift+I | the dock's placing tools in the dock's groups, then Insert image (`src/editor/ui/RailInserts.jsx`) |

`src/editor/nav/spaces.js` is the one list of screens, read by the switcher, Cmd+K's Pages and the main menu's Screens row; the switcher draws Editor and Home from it, in that order (`SWITCHER` in `src/editor/KolboxView.jsx`). The screen is the Editor everywhere. The list of your files is Files: on mobile, where the Editor only shows a file, the bar, the Screens menu and Cmd+K list Files (`#/home/designs`) in its place (`screensNow`).

## The 12 screens

| # | Label | Address | Opens | On the switcher | Section |
|---|---|---|---|---|---|
| 1 | Home | the plain address | the places, folders and recent files | tile | [[../02-home-and-library/INDEX\|Home and Library]], [[../02-home-and-library/01-home\|Home]] |
| 2 | Editor | `#/editor` | the Editor, the file you are designing | tile | [[../04-editor/INDEX\|Editor]] |
| 3 | Media | `#/media` | the media library as a page (a Library page on its own address) | main menu | [[../11-media/INDEX\|Media]] |
| 4 | Library | `#/library` | every saved file, on tabs by kind | main menu | [[../02-home-and-library/INDEX\|Home and Library]], [[../02-home-and-library/04-library\|the Library]] |
| 5 | Labs | `#/labs` | the generative lab | main menu | [[../05-generative/INDEX\|Generative]], [[../05-generative/07-labs\|Labs]] |
| 6 | Morph | `#/morph` | morphing between two looks | main menu | [[../05-generative/INDEX\|Generative]], [[../05-generative/09-morph\|Morph]] |
| 7 | Randomiser | `#/randomiser` | the randomiser | main menu | [[../05-generative/INDEX\|Generative]], [[../05-generative/08-randomiser\|The Randomiser]] |
| 8 | Write | `#/write` | the writer | main menu | [[../13-write/INDEX\|Write]] |
| 9 | Type | `#/type` | the type lab | main menu | [[../14-type/INDEX\|Type]], [[../14-type/01-the-screen\|the Type screen]] |
| 10 | Deck | `#/deck` | slides | main menu | [[../19-decks/INDEX\|Decks]] |

A screen's icon, on the switcher and in the main menu, comes from `spaces.js` (Editor `file`, Labs `globe`, Write `file-pen`). A file's icon is its kind's and comes from `src/editor/files/kindIcon.js`, see [[../02-home-and-library/01-home|Home]].

## Keys that move you

| Key | Does | Where |
|---|---|---|
| Option + 1 | Home | every screen, not while typing |
| Option + 2 | Library | |
| Option + 3 | Editor | |
| Option + 4 | Labs | |
| Option + 5 | Randomiser | |
| Option + 6 | Morph | |
| Option + 7 | Settings window | |
| `\` | hide or show the switcher | every screen, not while typing |
| § | Show or hide the whole UI | the Editor only |
| Shift + Cmd + § | Dock or undock: the pill and the floating right rail | the Editor only |

Media, Write and Type have no Option key. Option + digit is matched on the key's place (`e.code`) because Option rewrites `e.key` on a Mac. The switcher's hidden state, and the Editor's docked, undocked and hidden states, are remembered in the browser.

## When the switcher is not there

| Case | What happens |
|---|---|
| Mobile, a window under 768 wide or a tablet held upright | the switcher is not drawn; the bottom bar takes over (Home, Files, Chrome, More; see [[../17-phone/01-screens-and-tabs#The bottom bar\|the bottom bar]]) |
| Hidden with `\` | the switcher is gone on every screen; on the Editor the wave mark moves into the left rail's header |
| Editor undocked or UI hidden | the switcher is gone; the pill carries the wave mark, see [[02-rails\|rails]] |
| Editor under 1024 wide | a card says "Needs a window at least 1024 wide" with Labs, Randomiser and "Open the editor anyway"; on mobile, an upright tablet too, a design opens in the file view |

## What a load of the plain address opens

| Who | Desk | Phone |
|---|---|---|
| Signed out, on the website | the landing page, one screen with nothing to scroll: the fxr mark alone and Sign in on top, the words with Try the demo, a piece from Labs the full width, a footer; no app | the same, stacked |
| On the dev server | the app, signed in or not; the landing page stands at `/home` | the same |
| Signed in | Home on Recents | Home, the first visit too |
| In the Mac app, or a build with no account server | Home on Recents, as signed in | the same |

Try the demo opens the whole app on a throwaway library with the 14 examples, under a bar that says it is the demo and offers Sign in. The landing's words are `src/landing/words.js`. Nothing made in the demo is kept: a reload goes back to the landing, and the browser's own library is not touched. Sign in from the bar goes back to the landing with the Sign in window open, so you start on your account's own library.

## Addresses

The app is one page. The app splits three routes: `/output` (the output window, a second tab used as a recording surface), `/docs` (these docs, read on the site) and everything else, which is the frame. The frame reads the hash itself.

| Address | Shows | Notes |
|---|---|---|
| the plain address | Home, signed in; the landing page, signed out | no `#`: a move to `#/home`, or a link to it, leaves the plain address |
| `#/home` | Home | becomes the plain address |
| `/home` | the landing page | signed in too; the menus' Landing goes here. `?piece=<id>` opens a given piece, see [[../02-home-and-library/01-home#The piece\|the piece]] |
| `#/home/search`, `#/home/activity`, `#/home/mirror` | the phone's Home tabs | phone width only |
| `#/library` | the Library on the tab last seen | |
| `#/library/<tab>` | the Library on that tab | a tab press writes it, replacing, so Back does not walk tabs |
| `#/library/<tab>/<id>` | one file's own page | |
| `#/media` | Media | an old `#/library/media` lands here |
| `#/editor` | the Editor | `?open=<id>` opens a saved file, `?new=1` a fresh frame |
| `#/labs` | Labs | `?preset=<id>&cat=<group>` seeds and records the pick, written with `replaceState` |
| `#/morph` | Morph | |
| `#/randomiser` | the Randomiser | |
| `#/monitor`, `#/monitor/<id>` | Home's Recents, Monitor's files only, `#/home?place=patches` | Monitor is an app of its own ([[../12-patches/01-patches\|patches]]); no patch is touched |
| `#/write`, `#/write/<id>` | Write, or a document file | |
| `#/type`, `#/type/<id>` | Type, or a project file | |
| `#/tune`, `#/tune/<id>` | a tune file (the Library's examples), converted to an LYR file and opened in the Editor; `#/tune` redirects to Home's Recents, LYR files only | |
| `#/deck`, `#/deck/<id>` | Decks, or a deck file | |
| `#/settings` | the Settings window over the screen beneath it | closing puts that screen's address back; with nothing beneath it, Home |
| `#/dev/construction` | the proof page for [[../16-construction/INDEX\|the construction marks]] | dev server only; no menu and no search lists it |
| `#/dev/new`, `#/dev/new/<id>` | the pieces under review in one list, with the 3D scene shapes, four earlier 3D pieces and the Shapes group after them, on the Labs screen itself with the list as one more rail at its left ([[../05-generative/07-labs\|Labs]], The dev space) | dev server only; a pick writes its id with `replaceState`; the pieces switched off are saved to `_local/tmp/194-crisp-sims/marks.json` |
| `#/dev/swaps` | eleven parts drawn twice, fxr's now beside KOL's part, for a ruling by number ([[../00-overview/03-ui-fxr-still-draws\|UI fxr still draws]]). Dev server only |
| `/output` | the output window | a path, not a hash; `?view=output` redirects to it |
| `/docs`, `/docs/<section>`, `/docs/<section>/<doc>` | the docs, each down to its Build notes heading | a path, not a hash; `/docs` opens the front page, a card per section. `/docs/monitor` and every page under it land on `/docs/patches` |

Rules the frame applies on every change:

| Rule | Detail |
|---|---|
| Unknown first load | a bare address or one nothing answers opens Home and leaves the address plain |
| Home | `#/home` is written as the plain address, so Back and Forward move between Home and the screen before it |
| Unknown later | an address typed after load is left as typed and the Editor is shown |
| `?view=<screen>` | an old query: opens that screen when the hash is empty, then the query loses `view` |
| `?preset` and `?cat` | kept only on `#/labs`, `#/settings` and `#/randomiser`; any other screen drops them |
| A sub-address | `#/library/x` is answered by the page registered at `/library`: a host page answers its own path and everything under it |

## Old paths that redirect

Before the app or the landing starts, it rewrites an old path to its hash address (the query kept). Signed out, the landing then opens the Sign in window for `?signin` and `?invite=`.

| Old path | Becomes |
|---|---|
| `/editor`, `/labs`, `/morph`, `/randomiser`, `/settings`, `/dev`, `/library`, `/media`, `/monitor` (exact, no hash) | `/<query>#/<path>`; `/monitor` then goes on to Home's Recents, Monitor's files only |
| `/signin` | `/?signin=#/home`, which opens the Sign in window |
| `/join?invite=...` | `/?invite=...&signin=#/home`, which opens the Sign in window on the invite |
| `/join` with no invite | `/?signin=join#/home`, which opens Request an invite |
| `/account` | `/#/home` |

A path that is not in the first row (for example `/library/media`) is not rewritten: the page loads at that path and the hash alone picks the screen.

## Build notes

The switcher and the hash both live in `src/editor/KolboxView.jsx`; the switcher itself is `node_modules/@kolkrabbi/kol-component/src/organisms/RailSwitcher.jsx`. The selected tile uses `--kol-ui-selected` and `--kol-ui-selected-ink`. The Settings tile calls `openSettings()`. The switcher's hidden state and the Editor's docked, undocked and hidden states are one `localStorage` key, `kolbox.chrome` (`src/editor/app/chrome.js`). The phone's bottom bar is `src/editor/app/PhoneNav.jsx`; the Editor's width gate is `src/editor/app/GateNarrow.jsx`. The router is in `src/App.jsx`; `/docs` is read by `src/docs/DocsPage.jsx`, which draws kol-shell's `DocsSite` outside the Chassis: a top bar over the full width (the mark, the sections, the search field, Open fxr), the page tree in a left rail with a filter at its head, On this page at the right, and a front page of cards. Cmd+K and `/` go to the filter. Under 1024 the rail opens from the top bar's Menu button. Signed in or out it is the same. fxr keeps the docs and their routes in `src/docs/content.js`. The frame's rules are applied by `tidy()` in `src/editor/KolboxView.jsx`; old paths are rewritten by `tidyOldAddress()` in `src/landing/boot.js` with `history.replaceState`, called from `src/main.jsx` before the landing or the app loads.

### The landing and the demo (plan 86)

`src/main.jsx` asks `opensOnLanding()` (`src/landing/boot.js`): true at `/home`, and when `VITE_FXR_API` is set, `window.__TAURI_INTERNALS__` is not, the path is not `/docs` or `/output`, and no stored session (`kol.fxr.library-session`, read by `libraryApi.js`'s own rule) is valid. Then it loads `src/landing/Landing.jsx` alone; otherwise `src/App.jsx`. Both are dynamic imports, so the landing carries no editor code.

Try the demo calls `startDemo()` before it imports `App.jsx`: `window.localStorage` and `window.sessionStorage` become in-memory stores (seeded with `kol-theme`, `kolbox.phone.got-it`; `kol:output-snapshot` passes through to the real store for the Output window), and `indexedDB.open` opens `fxr-demo.<name>` copies, emptied each time the demo starts. With no session in memory nothing syncs. A capture listener on `kolbox:sign-in` stops the app's own Sign in and goes to `/?signin`, as the demo bar does. The bar is `DemoBar` in `Landing.jsx`: in flow above the app on a desk (32 high), fixed in the phone's top 47 under 768.

The document tab bar is drawn only when `window.__TAURI_INTERNALS__` exists (plan 86 2.1); on the website the tabs store still follows the address, unseen.

### Code map

| File | What it holds |
|---|---|
| `src/main.jsx` | the door: the landing or the app |
| `src/landing/boot.js` | `opensOnLanding()`, `signedIn()`, the old-path redirects, the demo's sandbox |
| `src/landing/Landing.jsx` | the landing page, its Sign in window, the demo and its bar |
| `src/App.jsx` | the router split (`/output`, `/docs` or the frame), the host's pages (`/home`, `/library`, `/media`, `/write`, `/type`, `/tune`, `/dev`) |
| `src/editor/KolboxView.jsx` | the hash reader, `tidy()`, the `SPACES` list of screens, the Option + digit keys, the Cmd+K key for the Editor, Labs and Morph |
| `node_modules/@kolkrabbi/kol-component/src/organisms/RailSwitcher.jsx` | the switcher: mark, rule, the `switcher` rows, foot |
| `src/editor/nav/spaces.js` | the one list of screens (`SPACES`; the switcher's two are listed in `KolboxView.jsx`), the phone's places |
| `src/editor/files/kindIcon.js` | the one list of file kind icons |
| `src/editor/app/chrome.js` | switcher and Editor chrome state, `\` and § keys, the screen's published main menu |
| `src/editor/app/PhoneNav.jsx` | the phone's bottom bar |
| `src/editor/app/GateNarrow.jsx` | the Editor's 1024 gate; its card is `CardGate.jsx` |
| `src/editor/app/SettingsHost.jsx` | the `#/settings` address and the sign-in link handling |
