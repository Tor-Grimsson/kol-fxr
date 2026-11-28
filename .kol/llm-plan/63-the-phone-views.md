# Plan — The phone views

**Raised:** 2026-11-28, the user. Points verbatim: *"this is my home view in mobile?"* (on `_screenshots/23-phone-home.png`), *"are we following this at all?"* (the two frames below), *"editor doesnt work in mobile, its too detailed, but we might want to browse artboards without controls. THAT IS WHAT THOSE screens show."*, *"I just dont understand why youd only do 7 if all of them are designed"*, *"even if it doesnt work or wont be used, at least you will have made the code files right?"*.
**Status:** BUILT — 2026-11-28. Every phase met its acceptance line, measured at 428 by 926 in a phone context (touch, scale 3); results below. Pictures: `_screenshots/24` to `36`.
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2); KOL packages stay npm, pinned exact; no KOL tickets for editor work (2026-10-08); never restyle a KOL part with CSS from outside (no rule on a `.kol-*` class); Tailwind first; names he states are binding (the parts keep the names drawn: `MobileScreen`, `MobileTabBar`, …); the words on each screen are the words drawn, verbatim; retire to `_tmp/`, never delete; the desktop screens do not change; pictures for him go in `_screenshots/` as PNG, numbered from 24, and nothing already there is moved; Figma is read, never written; nothing is deployed and the remote database is not touched.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright in a phone context (428 by 926, touch, scale 3) against the line and his words. A number passing is not passing: each screen is also looked at beside its frame before it is called done.

**Source (read 2026-11-28, file `◇ style-kolbox--kol-ds-ui`, `SgfHBi22F7tYO7GHIorUbv`):**
- `149:27241`, the breakpoint sheet "mobile 428 for phone": one `MobileScreen` at 428 by 926, the file browser as kolbox draws it.
- `149:27986`, "Mobile views", twelve screens on three sheets. Start (`244:29626`): Log in, Recents with the Got it card, Recents empty, Recents list. Browse (`244:29709`): Search, Activity, Mirror, Settings. File (`244:29763`): File view, File view with menu, Comments sheet, Page picker.
- The numbers, from the frames: screen 428 by 926; status bar 47 (the phone's own, not drawn in code); `MobileTabBar` 386 by 62, 21 from each side and 21 from the bottom, four tabs (Recents, Search, Activity, Mirror), the lit tab a dark pill with an accent label; `MobileLargeTitle` 41 tall, 22 from the left; `MobileFileRow` 396 by 64, 16 from the left, one every 81; `Avatar` 20, top right; the round plus `IconButtonMobile` 44, bottom right above the bar; `SearchFieldMobile` 388 by 44; `MobileFileCard` 162 wide, 12 apart, in a row that scrolls sideways; `MenuMobile` 250 wide, each `MenuItemMobile` 44 tall; `MobileTitlePill` and `MobileActionsPill` 96 by 44; `BottomRail` full width with a 36 by 6 `RailGrabber`; `ButtonMobile` 350 by 44; `MobileAnnouncementCard` 344 by 505.

**Where fxr stands (read 2026-11-28):**
- `src/editor/pages/Home.jsx` has no phone handling. A phone gets the desktop page: `HomeRail` stacked over the browser, "Recents" twice (`_screenshots/23-phone-home.png`).
- `src/editor/app/PhoneNav.jsx` draws KOL's `AppFloatNav variant="kolbox"` with ten rows; the frames draw four tabs.
- None of the `Mobile*` parts exist in `src/` or in the installed KOL packages.
- Phone controls are KOL parts stretched to 44 by the block "THE PHONE SIZE" in `src/editor/kolbox.css` (about line 294).
- A design opened on a phone hits `src/editor/app/GateNarrow.jsx` ("Needs a window at least 1024 wide"); the frames draw a view-only file view.

**The twelve screens, and what is behind each in fxr:**

| Frame | Phase | Behind it |
|---|---|---|
| Recents list | 3.1 | Home's files |
| Recents empty | 3.1 | Home with no files |
| Recents with the Got it card | 3.2 | Nothing: shown once, as drawn |
| Search | 4.1 | Home's search, Drafts, Starred, folders |
| Activity | 5.1 | Nothing: the screen as drawn |
| Mirror | 5.2 | Nothing: the screen as drawn |
| Settings | 6.1 | fxr's Settings |
| Log in | 6.2 | fxr's sign-in |
| File view | 7.1 | A design's pages, view only |
| File view with menu | 7.2 | The rows as drawn |
| Page picker | 7.2 | The design's pages |
| Comments sheet | 7.3 | Nothing: the sheet as drawn |

---

## W1 — fxr has no phone parts

### 1.1 — The parts — ✅ built 2026-11-28
- The cause of all of it: a phone gets desktop parts squeezed or stretched, because no phone parts exist in code. They are built in `src/editor/mobile/`, one file a part, named as drawn, Tailwind inline, on kolbox's own tokens, measured from the frames.
- The parts: `MobileScreen`, `MobileTabBar`, `MobileLargeTitle`, `MobileFileRow`, `MobileFileCard`, `MobileSectionHeader`, `SearchFieldMobile`, `MobileEmptyState`, `ButtonMobile`, `IconButtonMobile`, `MenuMobile` with `MenuItemMobile` and `MenuSeparatorMobile`, `MobileNavBar`, `MobileProfileRow`, `MobilePlanRow`, `MobileSettingsRow`, `MobileAnnouncementCard`, `MobileIllustration`, `MobileCaption`, `MobileFilter`, `MobileDivider`, `MobileNotification`, `MobileTitlePill`, `MobileActionsPill`, `MobileCanvasContent`, `TooltipMobile`, `MenuPagePicker`, `MobileDim`, `BottomRail` with `RailGrabber` and `RailTitle`.
- A page of the parts at `#/dev/mobile` (dev server only), one of each.
- **Acceptance:** at 428 by 926 each part's box on `#/dev/mobile` equals its frame's within 1 px (the numbers in Source); 0 selectors containing `.kol-` in `src/editor/mobile/`; 0 new rules in `src/editor/kolbox.css`; every pressable part is at least 44 by 44.

### 1.2 — The stretch rule leaves these screens — ✅ built 2026-11-28
- Once the screens stand, the block "THE PHONE SIZE" in `src/editor/kolbox.css` no longer reaches them. The Randomiser's and Labs' phone screens keep it (they are not in these frames).
- **Acceptance:** on each of the twelve screens at 428 wide the block's selectors match 0 elements; the Randomiser's phone controls measure as before (44).

## W2 — The bar

### 2.1 — The bar as drawn — ✅ built 2026-11-28
- Under 768 `PhoneNav` draws `MobileTabBar` with the four tabs drawn: Recents, Search, Activity, Mirror. The chromes still own their bottom edge. The old ten rows go to `_tmp/2026-11-28-phone-nav/`.
- **Acceptance:** at 428 by 926 the bar is 386 by 62, 21 from each side and from the bottom; it holds 4 tabs with the 4 labels drawn; exactly 1 is lit and it is the screen shown; each tab opens its screen in 1 tap; the last row of a list scrolls clear of the bar (its bottom is above the bar's top).

## W3 — Recents

### 3.1 — The list and the empty screen — ✅ built 2026-11-28
- Under 768 Home draws a phone screen of its own: the avatar top right, the large title "Recents", then the files as `MobileFileRow` (cover, the kind's glyph and the name, the folder beneath, the star when starred), newest first. `HomeRail`, the top bar and the filter row are not drawn.
- A tap opens the file: a design in the file view (W7), every other kind in its own screen as today. A long press opens `MenuMobile` with the verbs Home's right-click has today (Rename, Duplicate, Move to, Star, Delete), on the same calls.
- The round plus opens Create with today's rows. The avatar opens Settings (6.1), or Log in (6.2) when signed out.
- No files: `MobileEmptyState`, the folder glyph, "No files found" and its line, as drawn.
- At 768 and wider Home is what it is today.
- **Acceptance:** at 428 by 926 `#/home` shows 0 `HomeRail`; the text "Recents" appears once; rows are 396 by 64, 16 from the left, one every 81; the row count equals Recents' count on the desktop for the same library; a tap opens the file in 1 tap; each of the five long-press verbs changes the library as its desktop twin does (each checked once); the plus is 44 by 44 and each Create row makes its file; an empty library shows "No files found" and 0 rows; at 1440 by 900 a screenshot of `#/home` differs from one taken before this phase by 0 pixels.

### 3.2 — The Got it card — ✅ built 2026-11-28
- `MobileAnnouncementCard` over Recents on a phone's first visit, with the picture box, the title, the line and the button as drawn. Got it closes it and it does not come back (one stored flag).
- **Acceptance:** a fresh browser at 428 by 926 shows the card, 344 by 505, with the title and the line drawn, word for word; a tap on Got it leaves 0 cards; after a reload there are 0 cards.

## W4 — Search

### 4.1 — The search tab — ✅ built 2026-11-28
- The large title "Search", `SearchFieldMobile` ("Find files or folders"), then three groups as drawn: Drafts and Starred, each a sideways row of `MobileFileCard`, and "Your folders" as rows with their stars.
- Typing lists the files and folders whose names match, as rows, in place of the groups. A group's title opens that place as a list.
- **Acceptance:** at 428 by 926 the field is 388 by 44; cards are 162 wide and 12 apart; the Drafts row holds the same files as Drafts on the desktop, Starred the same as the rail's Starred, the folders the same as All folders; typing 3 letters of a file's name leaves exactly the files and folders whose names contain them; clearing the field brings the three groups back.

## W5 — The two tabs with nothing behind them

### 5.1 — Activity — ✅ built 2026-11-28
- The screen as drawn: the large title "Activity", `MobileFilter` (All, Unread), the divider, then `MobileNotification` rows from a list. fxr has no notifications, so the list is empty and the screen shows the title and the filter over an empty ground; the row part is on `#/dev/mobile` with the drawn example.
- **Acceptance:** at 428 by 926 the Activity tab opens a screen with the title "Activity" once, the two filter labels drawn, and 0 rows; a tap on Unread lights it and leaves 0 rows; 0 console errors.

### 5.2 — Mirror — ✅ built 2026-11-28
- The screen as drawn: the large title "Mirror" and `MobileEmptyState` with the glyph, "Select a frame or component" and its line, word for word.
- **Acceptance:** at 428 by 926 the Mirror tab opens a screen with the title "Mirror" once and the empty state's two texts drawn, centred within 1 px; 0 console errors.

## W6 — Settings and Log in

### 6.1 — Settings — ✅ built 2026-11-28
- Under 768 Settings is a full screen: `MobileNavBar` with the title "Settings" and Done, `MobileProfileRow` (the account, or Not signed in), then fxr's own sections and rows as `MobileSectionHeader` and `MobileSettingsRow`, in the desktop Settings' order, the account's rows last as drawn.
- Every row the desktop Settings has is here; none is added and none is dropped.
- **Acceptance:** at 428 by 926 the count of rows equals the desktop Settings' count; changing each kind of control once (a toggle, a choice, a text field) changes the same stored setting as on the desktop; Done returns to the screen Settings was opened from in 1 tap; every row is at least 44 tall.

### 6.2 — Log in — ✅ built 2026-11-28
- The screen as drawn: the round button top right, `MobileIllustration` (the picture box, 312 by 330), `MobileCaption`, the filled `ButtonMobile`, the plain one, and the link, with the words drawn.
- Wired to what fxr has: the filled button opens fxr's sign-in, the plain one its sign-up, the link the sign-in's own help if it has one, else nothing.
- A signed-out phone still opens Recents on the browser's own files; the avatar opens this screen.
- **Acceptance:** signed out at 428 by 926 a tap on the avatar opens the screen; the filled button is 350 by 44; it opens fxr's sign-in in 1 tap; signing in with the local test account returns to Recents with the avatar showing the account's initial; 0 console errors.

## W7 — A design opened on a phone

### 7.1 — The file view — ✅ built 2026-11-28
- A design opened under 768 shows the file view in place of the "Needs a window at least 1024 wide" card: the open page's artboards on the stage, drawn by the editor's own renderer, pan with one finger and zoom with two, nothing selects and nothing edits. No rails, no menu bar, no tool dock.
- Over it as drawn: the back `IconButtonMobile` (to Recents), `MobileTitlePill` (the file's name over the page's name), `MobileActionsPill` (comments, more), the round `IconButtonMobile` bottom right, and `TooltipMobile` with the drawn words on a first visit.
- "Open the editor anyway" stays reachable from the menu, so the old way in is not lost.
- **Acceptance:** at 428 by 926 a design opens with 0 gate cards, 0 rails and 0 tool docks; the stage shows the same artboard count as the desktop editor for that file and page; a tap on a layer selects 0 layers; a one-finger drag moves the view and a pinch changes the zoom (the stage transform changes), the file's saved data byte-equal before and after; back returns to Recents in 1 tap; both pills are 96 by 44.

### 7.2 — The menu and the page picker — ✅ built 2026-11-28
- More opens `MenuMobile` with the five rows drawn (Copy link, Share link, Invite, Hide comments, View prototypes) plus "Open the editor anyway". Copy link copies the file's address, Share link opens the phone's share sheet on it, Invite opens Settings' Invites, View prototypes opens the file in `/output`; Hide comments has nothing behind it and closes the menu.
- The title pill opens `MenuPagePicker`: the file's name, then its pages, the open one ticked; a tap shows that page.
- **Acceptance:** the menu is 250 wide with rows 44 tall and the drawn labels word for word; Copy link puts the file's address on the clipboard; the picker lists as many pages as the desktop editor does for the file; picking another page changes the artboards shown and the pill's second line.

### 7.3 — The comments sheet — ✅ built 2026-11-28
- The comments button opens `BottomRail` over `MobileDim`: the grabber, the title "Comments", and `MobileEmptyState` with "No comments in this page" and its line, word for word. fxr has no comments, so it is always the empty sheet. A drag down or a tap on the dim closes it.
- **Acceptance:** at 428 by 926 the sheet is 428 wide, its top 71 under the status bar's foot as drawn, the grabber 36 by 6; the two texts match the frame; a tap on the dim leaves 0 sheets; 0 console errors.

---

## W8 — Picking an app on a phone
*"when I get to fxr in mobile, can I get some sort of carousel to select between the apps?"*, *"https://demos.gsap.com/demo/infinite-card-slider/ could do something like this"* (2026-11-28). Not in the frames; built from their parts.

### 8.1 — The app carousel — ✅ built 2026-11-28
- **Moved 2026-11-28, his ruling** (*"this shouldnt be standard presentation! just the loading/landing"*, *"this wouldnt have the rail.. its a loading intro"*): the carousel is the landing only, `#/home/start`, what a phone opens fxr on, alone on the ground with no title and no tab bar (`src/editor/mobile/screens/ScreenLanding.jsx`). It is off Recents. The desk has it as a demo at `#/dev/splash`, over the whole window with no left rail. Measured: a bare address on a phone lands on `#/home/start` with 0 tab bars; Recents has 0 carousels and 14 rows; on a desk the bare address still opens `#/home` with 0 carousels.
- **Also 2026-11-28, from his review of the pictures:** Settings' controls are phone parts (`MobileSwitch`, `MobileChoice`, 44 high, the choice opening `MenuMobile`), handed to the desk's own rows through `PhoneControls`, 0 KOL controls left on the screen; the title pill grows with the name to 219; Mirror's glyph is 61 in its 61 box (it was 90, cut by the box); the Got it card is the tips card.
- As first built: on Recents, between the large title and the file list: a row of cards that loops without an end, one per app, in the left rail's order and with its labels and icons (File, Labs, Morph, Randomiser, Monitor, Write). The centre card is full size; its neighbours are smaller and dimmer, as in the reference.
- A card is the Got it card's own parts: the picture box (that app's cover, a still) and the title, the app's label. No line and no button: fxr has no words for them.
- Moved by a sideways finger drag only, with a throw and a snap to the centre card. It is the reference's looping timeline with its playhead on the drag; the page scroll does not drive it, so the file list scrolls as before.
- A tap on the centre card opens that app; a tap on a side card brings it to the centre. File opens the Designs list, since a phone views designs and does not edit them (W7).
- Built on `gsap` and its Draggable, which the repo has. No new package.
- **Acceptance:** at 428 by 926 the row holds the 6 labels of the rail, word for word; at rest exactly 1 card is centred within 1 px of the screen's centre at scale 1, and a card stands on each side of it; a sideways drag of 100 px and a release settles on the next card within 600 ms; 6 swipes one way return to the first card, and after each of 12 swipes a card stands on both sides (no gap, no end); an up or down drag starting on the row scrolls the page and moves the row 0 px; a tap on the centre card opens its app in 1 tap; a tap on a side card centres it and opens nothing; with reduced motion on, a release settles with no throw; 0 new entries in `package.json`; on a 30 fps recording of 6 swipes, watched frame by frame, no card jumps or blinks at the loop's seam.

---

## Order
1.1 → 2.1 → 3.1 → 3.2 → 4.1 → 5.1 → 5.2 → 6.1 → 6.2 → 7.1 → 7.2 → 7.3 → 1.2 → 8.1.

---

## Results (measured 2026-11-28)
- **1.1** 34 parts in `src/editor/mobile/`, one a file, all on `#/dev/mobile` (31 specimens). Boxes: MobileScreen 428×926, MobileTabBar 386×62 at 21/21/21, MobileLargeTitle 41 tall, MobileFileRow 396×64, Avatar 20, IconButtonMobile 44×44 (four), SearchFieldMobile 388×44, MobileFileCard 162, MenuMobile 250 with rows 44, both pills 96×44, BottomRail 428 wide at 118 (71 under the status bar), RailGrabber 36×6, ButtonMobile 350×44, MobileAnnouncementCard 344×505, MobileIllustration 312×330. `.kol-` selectors in the folder: 0. New rules in `kolbox.css`: 0 (the stretch block's four body selectors gained `[data-mobile-screen]`). Pressables under 44: 0.
- **1.2** The stretch block's selectors match 0 elements on all twelve screens and the carousel picture; the Randomiser's phone controls measure 44 (`--kol-kolbox-ctl` 44px).
- **2.1** Bar 386×62, 21 from each side and the bottom; 4 tabs, labels Recents, Search, Activity, Mirror; 1 lit, the screen shown, each 1 tap; last row's foot 822 above the bar's top 843.
- **3.1** No HomeRail; "Recents" once; rows 396×64, 16 in, every 81; 14 rows = desktop Recents 14; a design opens in 1 tap; Rename, Duplicate (15), Move to (new folder), Star, Delete (back to 14) each changed the library; plus 44×44; New file, motion, patch, document each made 1 file and opened it (#/editor, #/labs, #/monitor/…, #/write/…), New folder made one, Open file opened the chooser; empty library: "No files found", 0 rows; desktop 1440×900 `#/home` before and after: 0 px different.
- **3.2** Fresh browser: card 344×505 at 42, 166, words as drawn; Got it leaves 0; after reload 0.
- **4.1** Field 388×44; cards 162, 12 apart; Drafts row = desktop Drafts (17 = 17, same names); Starred = rail Starred (3, same order); folders = All folders (2); "tud" left exactly the 4 names holding it; clearing brought the 3 groups back.
- **5.1** "Activity" once, All and Unread, 0 rows; Unread lit, 0 rows; 0 console errors.
- **5.2** "Mirror" once, both texts as drawn, centred within 0.01 px; 0 console errors.
- **6.1** 13 rows = desktop Settings' 13 (signed in); toggle (Clip to frame), choice (Loop length 8 s) and text field (Name) each wrote the desktop's own setting or account; Done back to Recents in 1 tap; every row 44 tall at least.
- **6.2** Signed out, the avatar opens Log in; filled button 350×44; it opens fxr's sign-in in 1 tap; the local test account returns to Recents with the avatar's initial "W"; Sign up opens the sign-up side; 0 console errors.
- **7.1** 0 gate cards, 0 rails, 0 tool docks; artboards 2 = desktop editor's 2 on the same file and page; a tap selects 0; one-finger drag and pinch both changed the stage transform; saved library byte-equal across them; back to Recents in 1 tap; pills 96×44.
- **7.2** Menu 250 wide, rows 44, labels as drawn plus Open the editor anyway; Copy link put `…?open=<id>#/editor` on the clipboard; picker lists 2 pages = desktop's 2; Page 2 changed artboards (2 → 1) and the pill's line ("Page 2").
- **7.3** Sheet 428 wide, top 71 under the status bar, grabber 36×6, both texts as drawn; a tap on the dim leaves 0 sheets; 0 console errors.
- **8.1** 6 labels as the rail's (File, Labs, Morph, Randomiser, Monitor, Write); at rest 1 card centred at scale 1 (200 wide) with a card each side; a 100 px drag settled on the next card in 394 ms; 6 swipes returned to the first; after each of 12 swipes a card on both sides; an up drag on the row scrolled the page 276 px and moved the row 0 px; centre tap opened its app; side tap centred it, nothing opened; reduced motion: the release snapped, no throw (with motion the same fling threw on); `package.json` 0 new entries; 6 swipes at 30 fps (`_tmp/2026-11-28-plan63/carousel-6-swipes-30fps.mp4`, 235 frames) watched frame by frame, and per animation frame (489): 0 jumps, 0 blinks, largest step 13 px.
- Gates: `pnpm build` green; 27 of 27 `*.check.mjs` pass.
