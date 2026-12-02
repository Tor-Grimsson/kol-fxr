# Plan — the phone is Labs and the Randomiser

**Raised:** 2026-12-02, the user, after plan 79. Points verbatim: *"but dont we hide alot? mobile should only show labs and randomiser?"*, then *"yeah mobile should show file f..e from editor, but not editor functions, . then it should shw labs andrandomiser right?"*, agreed the same day: *"wrap to plan"*.
**Status:** BUILT — 2026-12-02. Open: none.
**Shape:** W › phase › list.
**Laws carried:** a phone is under 768 (`(max-width: 767px)`), the line plans 63 and 79 use; the desk is untouched; plan 79's phone layout holds (Recents first, the touch size, one card at a time); the Editor's view-only file is the phone's file (plan 63, `ScreenFile.jsx`), no editing tools added to it; replaces plan 63 8.1's carousel of every app, on his word 2026-12-02; user-facing text copied verbatim where it exists; nothing deleted, retired to `_local/retired/`.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 390 by 844 (touch, dark) and 1440 by 900 against the acceptance line and his words.

## What there is, read 2026-12-02

| | |
|---|---|
| The carousel | `APPS` in `src/editor/mobile/screens/AppCarousel.jsx`: Home, File, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, on the phone and the desk alike |
| A file on a phone | `openFile` (`src/editor/files/openFile.js`): Labs, Randomiser, Morph files to their screens; design files to `#/editor`, which under 768 is the view-only file (`GateNarrow.jsx`); monitor, write, type and tune files to their own screens, drawn as the desk folded |
| The other screens | Monitor, Write, Type, Tuner, Library and Media all draw their desk layout under 768 (`docs/documentation/17-phone/02-the-rest-of-the-app-on-a-phone.md`) |
| Ways in | the carousel, the main menu under the wave mark, Recents and Search (every kind of file), an address typed or shared |

## W1 — A phone reaches screens it cannot use

### 1.1 — The carousel holds what a phone does — ✅ built 2026-12-02
- On a phone the carousel is Home, File, Labs and Randomiser, in that order; Morph is reached from Labs' picker, as now. The desk keeps all nine.
- **Acceptance:** at 390 the landing has 4 cards labelled Home, File, Labs, Randomiser; at 1440, 9 cards as before.

### 1.2 — A desk-only screen is a card, not a folded desk — ✅ built 2026-12-02
- On a phone, Monitor, Write, Type, Tuner, Library and Media draw one card in the place of the screen: the screen's name, that it needs a wider window, and two ways on, Labs and Randomiser, with Home; as the Editor's narrow card (`GateNarrow.jsx`) does at 768 to 1023, on the phone's sizes.
- Decided while planning, for his veto: Library and Media are in the list, since Home's Recents and Search are the phone's file lists and Labs picks media through its own window.
- **Acceptance:** at 390, each of `#/monitor`, `#/write`, `#/type`, `#/tune`, `#/library`, `#/media` draws the card (0 rack, page, letter, board or grid elements), its three buttons ≥ 44 high, each opening its screen; at 1440 each draws its screen as before; 0 console errors.

### 1.3 — The ways in agree — ✅ built 2026-12-02
- On a phone the main menu lists only the phone's places; Recents and Search keep every file, and a file of a desk-only kind opens to the card of 1.2 with its name on it.
- **Acceptance:** at 390 the main menu's place rows are a subset of Home, Labs, Randomiser (0 of Monitor, Write, Type, Tuner, Library, Media); tapping a Write file in Recents draws the card with the file's name; a design file opens the view-only file with 0 editing tools (no tool dock, no layers rail).

### 1.4 — The landing's stills follow — ✅ built 2026-12-02
- The phone stills for the removed cards stay on disk; `pnpm stills` shoots the phone set for the four cards only.
- **Acceptance:** `pnpm stills` at 390 writes 4 phone stills, each 390 by 844, and leaves the desk set at 9.

## Order
1.1 → 1.2 → 1.3 → 1.4.

## Results — 2026-12-02

Gates: `pnpm build`, `pnpm checks` (all green, `spaces.check.mjs` now asserts the phone's places), `pnpm docs:check` (131 docs). Playwright on `vite preview`, 390 by 844 touch dark and 1440 by 900; 0 console errors.

- **1.1:** 390 landing has 4 cards, Home, File, Labs, Randomiser (`PHONE_APPS`, `AppCarousel.jsx`); 1440 has 9.
- **1.2:** `src/editor/app/GatePhone.jsx`, mounted round `Page` in `KolboxView.jsx`; the phone's places are `PHONE_SPACES` in `src/editor/nav/spaces.js` (Home, File, Labs, Morph, Randomiser, plus Settings and Dev). All six of `#/monitor`, `#/write`, `#/type`, `#/tune`, `#/library`, `#/media` draw the card with Labs, Randomiser, Home at 44 high; Randomiser lands on `#/randomiser`. At 1440 all six draw their screens, no card.
- **1.3:** the phone's Chromes lists Home, File, Labs, Morph, Randomiser (Morph kept: a phone place, reached from Labs); Media row dropped on a phone. A new Write file opened from Recents draws the card titled "Untitled", as its Recents row. A design file opens the view-only file, 0 editor rails. Added: the phone's Create menu keeps New motion, New folder…, Open file… only, so a phone makes nothing it would land on the card with.
- **1.4:** `pnpm stills` wrote 4 phone stills, each 390 by 844; desk set at 9; the 5 other phone stills stay on disk.
- Docs: `17-phone/01-screens-and-tabs.md`, `17-phone/02-the-rest-of-the-app-on-a-phone.md`, `01-frame/04-wave-mark-menus.md`.
