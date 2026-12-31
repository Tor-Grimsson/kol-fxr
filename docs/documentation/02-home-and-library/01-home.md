---
title: Home
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-03
description: "Home, the screen of your own files: its places and the rule of each, the controls, the card and where its cover comes from, the landing page and its pieces."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - home
related:
  - "[[INDEX|Home and Library]]"
  - "[[02-folders-trash-and-search|folders, Trash and search]]"
  - "[[03-create-and-open-file|Create and Open file]]"
  - "[[04-library|the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../17-phone/INDEX|phone]]"
sources:
  - src/editor/pages/Home.jsx
  - src/editor/files/kindIcon.js
  - src/editor/files/openFile.js
  - src/editor/files/places.js
  - node_modules/@kolkrabbi/kol-component/src/organisms/HomeRail.jsx
  - node_modules/@kolkrabbi/kol-component/src/molecules/ContentCard.jsx
  - src/editor/home/liveCovers.js
  - src/editor/home/docCover.js
  - src/editor/home/samples.js
  - src/editor/home/RailFile.jsx
  - src/editor/layout/Table.jsx
  - src/landing/Landing.jsx
---

# Home

Home is the screen of your own files, and what fxr opens on when you are signed in: at the plain address `fxr.kolkrabbi.io`, with no `#`, first tile of the switcher. Signed out, the plain address is the landing page instead, see [[#The landing page|below]]. A rail on the left holds the places; the browser to its right lists the files of the place on screen, as a list or a grid. Home is a file system, as Figma's home is: on a desk it has no switcher, and the rail starts at the window's left edge.

## The Home menu

The rail's title, Home, is a menu: a 32 button with fxr's mark in a ringed 24 circle, the name in the file title's type (13, weight 550) and a chevron (KOL's `MenuTrigger` with an `Avatar`). At rest it has no fill; on hover and while its menu is open it takes one rounded fill. The button fills the row: 8 from the rail's edge to 8 before the theme button, 184 wide in the 240 rail, the mark, the name and the chevron at its left; a long name is cut inside it (plan 93 1.1). An icon button sits at the row's right end, 8 from the rail's edge: the light and dark toggle (kol-shell's `useThemeAction`), the same theme the Settings window's Mode row and a reload read. Figma's bell is gone: fxr has no notifications. The menu is 224 wide, 4 under the button, radius 13, headed by the mark at 40 in its ring with the name under it (KOL's `Menu` with `MenuHead`); rows 24, the label 44 from the menu's edge, the lines across its whole width with 7 above and below, as Figma's menu measures (plan 91 2.2 to 2.5). The row under the pointer is lit in a quiet fill (the text at 5 percent) in the row's own ink, not the accent; the lines are the text at 12 percent; the circle's ring lies inside its 40 (plan 93 1.2). It holds what is not a file:

| Group | Rows |
|---|---|
| Screens | Media, Library, Labs, Morph, Randomiser: the screens with no file kind of their own, read from the one list of screens |
| Elsewhere | Docs (`/docs`), Landing (the landing page, `/home`) |
| Settings | Settings…, `⌘,` |

A file is made with Create; Recents lists every kind, and its Type filter picks one. The account and Sign in stay at the rail's foot: one button, KOL's `AccountMenu` with the account's name beside the circle, opening the account menu above it. On mobile Home is a screen of its own, see [[../17-phone/INDEX|mobile]].

![[home-recents-grid.png]]
*Home, Recents, grid view, on a fresh browser. The rail lists the places and the Starred group; the account chip is at its foot.*

## The places

The rail's 6 rows, top to bottom. The first three and Trash are views over your files; the folders you make are listed under All folders. Docs and Settings open something else and are never the place on screen. The nine kind rows are gone: the kinds are a filter now.

| Place | Lists | The rule |
|---|---|---|
| Recents | 14 on a fresh browser | Every file not in Trash, in any folder. The Type filter picks a kind. The name does not limit it to recent ones: order is the sort control's (default Last modified) |
| Drafts | 14 | Files whose folder is Drafts: a file with no folder of its own, or whose folder was deleted |
| All folders | 0 | Your folders at the top level, as cards of three covers in grid view, 4 a row at 1680 wide. A folder inside another is listed on that folder's page. Last modified of a folder is its newest file's. Its row's icon is the four squares (`board`); its head draws a filled folder and Home |
| Docs | | Opens fxr's docs, `/docs/` |
| Trash | 0 | Files and folders you deleted (tabs Files and Folders), until you restore or delete them for good; files over 30 days in it are deleted when Home opens |
| Settings | | Opens the Settings window |

A kind has an address: `#/home?place=<kind>` (for example `#/home?place=lyr`) opens Recents with its Type filter set to that kind, and `#/home?place=<folder id>` opens that folder. The addresses of the old Filetypes and User rows open Recents.

The counts are what a fresh browser shows (read from the running app on 2026-11-29): the first visit seeds 14 example files, 8 designs and 6 motion. They are real files, stored like any other and marked as samples so they never sync. They are seeded once: a flag in the browser is set the moment the seed runs, or when your library already holds a file, so an emptied library is not seeded again.

Below the rows, the **Starred** group (a fold-out) lists what you starred, in the order you starred it. A file in it opens; a folder in it is gone to. See [[02-folders-trash-and-search|folders, Trash and search]].

A folder you made is a place too (the title shows its name) and lists the folders inside it first, then the files that live in it. Every folder is drawn filled, in the ink when it has no colour. Make, rename, move and delete are in [[02-folders-trash-and-search|folders, Trash and search]].

## The kinds a file can be

A file's kind is the screen that made it. The card's mark and the Type filter use these labels. A kind's icon comes from one list, `src/editor/files/kindIcon.js`, read by Home's rows, cards, rail places, Create menus and search rows, by a document tab and by the Library's marks. A screen's own icon on the switcher and in the main menu is a different thing and comes from `src/editor/nav/spaces.js` (Editor `file`, Labs `globe`, Write `file-pen`). A design file draws a pen nib, never a monitor.

A file draws its kind as a colour tile: KOL's `IconFrame` at 16 by 16, radius 2, a 12 glyph, in list rows, grid cards, the Create menu and the search rows (the Library's rows and cards too). The fill is the kind's: a key of KOL's palette: design `blue` (kolbox's is Figma's blue, `#0c8ce9`, since kol-theme 0.252.0), Labs, Randomiser and Morph files purple (one kind, Labs, plan 115 2.3), patch green, document neutral, type project yellow (plan 95 3.1: `blue` was kolbox's grey green until that bump made it the design file's blue), LYR orange, deck red (plan 91 3.1). A folder keeps its own glyph and colour.

| Kind label | Icon | Place | Opens in |
|---|---|---|---|
| Editor | `pen-nib` | Recents | the Editor, `#/editor` |
| Labs | `keyframe` | Recents | Labs, `#/labs` |
| Morph | `keyframe` | Recents | Labs, `#/labs` (the morph loads there) |
| Randomiser | `keyframe` | Recents | Labs, `#/labs` |
| Monitor | `rack-h` | Recents, and `#/home?place=patches` | A window: it opens in Monitor ([[../12-patches/01-patches\|patches]]) |
| Write | `file-text` | Recents | Write, `#/write/<id>` |
| Type | `type` | Recents | the type lab, `#/type/<id>` |
| LYR | `layers` | Recents | the Editor, locked on its frame ([[../04-editor/10-lyr-files\|LYR files]]) |
| Deck | `presentation` | Recents | Decks, `#/deck/<id>` |

Note: Randomiser and Morph files are Labs files: they open in Labs and carry the Labs tile (`src/editor/files/openFile.js`; the morph loads in any chrome). Everything but a patch, Write, Type and Deck opens with `?open=<id>` in the address, which the screen reads once when it opens.

## The top bar and the title row

Three tops (plan 93 2.2, 2.4 and 2.5, as Figma's). A list over the files (Recents, Drafts and Trash) has the bar naming the place with the create buttons at its right, and one 24 row 20 under it holding the filters and the view buttons at the right: no folder glyph, no large title, no Share, no View options, no star. Trash has no create buttons. A folder you made has the bar naming Home with Create, Share, View options and the star, then the title row with the folder's glyph and its name large. All folders has no path in its bar, a Folder button (makes a folder) and Share, then the title row with fxr's mark in a 40 square, Home large and, signed in, the account's plan in a tag.

The create buttons are five 32 pills, 8 apart, each with its kind's tile: Design, Labs, Document, Deck, Type; a press makes that kind's file (Labs replaces Motion). More, the sixth, opens the rest of Create's rows: New FX, New LYR, New folder, Open file, From a Glyphs package folder. There is one LYR row: New LYR asks for a size and makes an LYR file, and Generate and Tune are reached inside LYR ([[../15-tuner/01-the-screen|Generate and Tune]]). The Drafts row in the rail carries a New file button at its right end, shown while Drafts is on screen or under the pointer; it makes a design.

| Control | What it does |
|---|---|
| Back and Forward (the two arrows before the breadcrumb) | Walk the places you have been to in this visit, on every place. Each is dimmed when there is nowhere to go |
| Breadcrumb | The place on screen; in a folder, Home and then each folder on the way to it (a press goes there), with the folder's name large under it |
| Create (a folder's top) | Menu of 8 rows, see [[03-create-and-open-file\|Create and Open file]] |
| Download for Monitor (on Recents with Type on Monitor, `#/home?place=patches`) | Writes every patch listed with its versions as one file for Monitor. A patch's own menu has the same row, for the patches selected |
| Share | Copies the page's address to the clipboard. Not on a list's top |
| View options (the sliders icon) | Menu: Grid view, List view, then the three sorts. Not on a list's top |
| Star | Stars the folder on screen: a boxed star, the outline, or yellow and solid while starred. Disabled when the place is not a folder. Not on a list's top |
| Tags | Filled Dropdown, shown only when a file has a tag. Filters by tag |
| Type | Filled Dropdown: All types and each kind present in your files; in a folder you made, Folder too, which lists its folders alone. Not shown in All folders |
| Sort | Filled Dropdown, its menu under Sort by: Last modified, Created, Name (Trash adds Date trashed). Default Last modified |
| Grid and list switch | The view, on its track. Default list |

Tags, Type, Sort and the switch are kol-shell's `BrowseControls`: Home hands `ChassisHome` its `controls` as data (`filters`, `sort`, `onView`) and KOL draws them, as in Folio.
| Folder menu (a chevron beside the title) | Rename and Delete, for a folder you made |
| Folder glyph (left of the title) | In the rail icons' ink. On a folder you made it is drawn in the folder's colour and opens the colour picker (see [[02-folders-trash-and-search\|folders, Trash and search]]) |

Shift + backslash hides and shows the rail, never while typing. Cmd or Ctrl + K opens the search window (frame, see [[../01-frame/INDEX|frame]]).

Tags and notes are held for the session only: the stored file has no field for them, so a reload clears them.

## A file in the list

The list's columns: Star, Name, Last modified, Created, Size; on a touch screen also the Settings and Delete buttons (with a mouse or trackpad they are in the right-click menu, as in Figma). Under 768 px Created gives way.

**The star.** A starred file shows a solid star in the row's left column, in the theme's starred colour (`--kol-status-starred`: yellow in dark, amber in light). An unstarred file shows none; hovering the row (or focusing it) shows the outline star there, and pressing it stars the file. Pressing a solid star unstars it.

**Hover.** The row's hover fill has rounded corners and sits inside the list, 8 px in from its left edge and 32 px from its right.

**Selecting.** A press selects one file. Shift + press selects a range from the last pressed. Cmd or Ctrl + press adds or takes one away. A drag over empty ground draws a band that selects what it crosses. A press on the ground clears. Delete or Backspace moves the selection to Trash.

## The card

A card is a 16:9 cover over a foot (grid view). Home and the Library use the same card.

| Part | Where | What it is |
|---|---|---|
| Kind mark | top left of the cover | The kind's icon; its tooltip is the kind label |
| Download | top right | Saves the file as one portable file named after it, with its media inside it as data. Open file reads it back |
| Star | top right | Solid on a starred file. An unstarred file shows none; hovering the card shows the outline star, and pressing it stars the file |
| Name | foot | The file's name, "Untitled" when empty |
| Date and size | foot | Last modified as `YYYY-MM-DD`, and the stored file's size |
| Settings (cog) | foot, right, touch screens only | Opens the file rail |
| Delete (trash) | foot, right, touch screens only | Moves the file to Trash, no confirm |

A double click or Enter opens the file. A right click opens the file menu: Rename, Settings, Duplicate, Move to, Star or Unstar, Delete (Rename and Settings for one file only). With a mouse or trackpad the menu is where Settings and Delete are; the Delete key works too.

The **file rail** is the edge surface Settings (the menu row or the cog) opens, at the right. Read mode shows Name, Tags and Note when set, then Details: Date, Size, Chrome (the kind label), Layers, Aspect, Location (the folder). Its foot has Edit (Done editing), Download, Duplicate and Delete. Edit mode makes Name, Tags, Note and Cover (Upload image) editable. Escape closes it.

### Where a cover comes from

The cover is first found, in this order, and the card draws the first that exists.

| Order | Source | When |
|---|---|---|
| 1 | The stored vector cover | A file saved by a screen that stores one: the Editor, the type lab, a form layer, the 14 example files |
| 2 | A cover drawn on the spot | A file with no stored vector cover and with layers (none of them a frame), or a document: Home draws its layers as an SVG, text as outlines, and writes nothing back |
| 3 | The stored raster | Older files, files built of frames, files with an uploaded cover (Upload image in the file rail) |
| 4 | Nothing | The cover stays empty (a new empty patch, a Modify form read from a file, until their first save) |

By kind:

| Kind | Cover |
|---|---|
| Editor, Labs, Morph, Randomiser | The file's layers drawn as SVG. A file built of frames keeps its raster, because the drawn path does not choose a frame |
| Write | Drawn on the spot, never stored: the document's first 4 non-empty lines, 110 characters at most, set on a white 16:9 page in dark ink. Markdown loses its `---` frontmatter block, HTML its tags |
| Type | The project drawn in its own letters, stored with the file |
| The Library's Generate examples | The form's mark on its board |
| Deck | Slide 1 as SVG, stored with the file |

A drawn cover over 64,000 characters is dropped, and the file shows its raster.

## The landing page

Signed out, the plain address shows a page about fxr instead of the app: what it is, Sign in, Try the demo and a moving piece from Labs. It is one screen, with nothing to scroll (KOL's `AppLanding`, `variant="stage"`). It also stands at `/home`, where the menus' Landing opens it; there, signed in, Sign in goes back into the app. Sign in opens the Sign in window; signed in, the page loads again on Home.

Try the demo opens the whole app on a throwaway library that starts with the 14 examples. A bar along the top says it is the demo and has Sign in. What you make in the demo is not kept: a reload goes back to the landing page, nothing is written to this browser's own library and nothing syncs. Sign in from the bar goes back to the landing page with the Sign in window open, and you start on your account's own files.

### The piece

Each load of the page opens another of the six, never the same twice in a row. Nothing on the page changes it.

| Piece | Address | In Labs | The mouse or a finger |
|---|---|---|---|
| Flow | `?piece=flow` | Obstacle flow | is a fourth circle: the lines bend round it, the others make room |
| Flock | `?piece=flock` | Boids / flocking | leads the flock; a press scatters it |
| Packing | `?piece=packing` | Packing + Lloyd | pushes the bursts aside; a press picks one up, letting go throws it |
| Layered | `?piece=layered` | Layered (pack × flow) | parts the streams; a press bursts them |
| Smoke | `?piece=smoke` | Stam stable fluids | leaves smoke behind it; a press puffs |
| Spiral | `?piece=spiral` | Thomas cyclic | turns it; a press knocks it loose |

With reduced motion a piece stands still; in Flow the circle still follows the pointer. The colours are the page's, in light and dark. Only the piece that is shown is loaded.

## Build notes

The landing page is `src/landing/Landing.jsx` and the door before it `src/landing/boot.js`, loaded by `src/main.jsx`; see [[../01-frame/01-app-strip-and-addresses|switcher and addresses]] for the rule and the demo's sandbox. Home at the plain address: `KolboxView.jsx` routes an empty hash to `/home` and `tidy()` writes `#/home` back as the plain address.

The stored kind of each file is `editor`, `labs`, `morph`, `randomiser`, `monitor`, `write`, `type` and `tune`. The stored vector cover is `coverSvg`, captured for the Editor by `src/editor/compose/useComposeFile.js`; the stored raster is `thumb`. The card is `node_modules/@kolkrabbi/kol-component/src/molecules/ContentCard.jsx`. The download is `<name>.kol.json`. `?open=<id>` is read once on mount. The screen is `src/editor/pages/Home.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Home.jsx` | The screen: places, filters, verbs, selection, Create |
| `src/editor/files/openFile.js` | Where each kind opens (Randomiser and Morph in Labs) |
| `src/editor/files/kindIcon.js` | The one list of file kind icons (`KIND_ICON`, `kindIcon(type)`) and colours (`KIND_COLOR`, `kindTile(type)`); a type with no entry draws as a design |
| `node_modules/@kolkrabbi/kol-component/src/organisms/HomeRail.jsx` | The rail: the Home menu, search field and panel, the place rows, Starred, the account chip |
| `node_modules/@kolkrabbi/kol-component/src/molecules/ContentCard.jsx` | The card |
| `src/editor/layout/Table.jsx` | The list view: KOL's `FilesList`, a file's kind drawn as its colour tile |
| `src/editor/home/RailFile.jsx` | The file rail Settings opens |
| `node_modules/@kolkrabbi/kol-shell/src/BrowserTopBar.jsx` | The top bar with the breadcrumb and its actions (KOL's since kol-shell 0.170.0) |
| `src/editor/home/samples.js` | The 14 example files seeded once |
| `src/editor/home/liveCovers.js` | Covers drawn on the spot |
| `src/editor/home/docCover.js` | A document's cover text |
| `src/landing/Landing.jsx` | The landing page, signed out, and the demo's bar |
| `src/landing/Piece.jsx` | The six pieces: which one opens, and its canvas |
| `src/landing/pieces/` | A file per piece, over `sim.js` (runs a Penrose loop) and `ink.js` (the page's colours, the pointer) |
