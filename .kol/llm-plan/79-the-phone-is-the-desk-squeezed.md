# Plan — the phone is the desk squeezed

**Raised:** 2026-12-02, the user, from the deployed app on his phone; shots in `~/Library/Mobile Documents/com~apple~CloudDocs/Workbox/mobile/ref-mobile-2/` (IMG_3226 to IMG_3236). Points verbatim: *"so there is major disconnect. 1. it doesnt use the height correctly, 2. everything is using very small controls 3. everything is overlaying weirdly 4. media folder is incomplete, it doesnt follow the folder structure 5.-6. is doesnt highlight or show preview 7-8. again not using space correctly 9. cant exist preview 10. restore 'new file' doesnt have a button bg. 11. preset only has left right chevron not type and category, why?"*; then, on where the app opens: *"and what about the logic, when you open the app where should you end up? I know we did this gsap excerice, but maybe its not the move?"*, agreed with the lead's proposal the same day: *"yes"*.
**Status:** BUILT — 2026-12-02, W0 to W3, under a goal loop. Open: his look on the phone. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the Editor is this repo's source (ARCHITECTURE §2); KOL packages from npm, pinned exact, no local DS shims (a DS gap is a kol-ds-ui ticket); the rail renders at one size group from `ControlSizeContext` (`src/editor/params/controlSize.js`), never a `size` literal; the Labs start picker on a phone is his ruling of 2026-11-18 and stays, only its stacking changes; the landing as the home-screen app's first screen (his ruling 2026-11-28) is replaced by W0, on his word 2026-12-02; user-facing text copied verbatim; a green build is not proof, the built bundle is walked; nothing deleted, retired to `_local/retired/`.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 390 by 844 (touch, dark) against the acceptance line and his shots; motion on a recording.

## What there is, read 2026-12-02

| | |
|---|---|
| The phone's Labs | The desk's kolbox rail (`src/editor/labs/`) stacked under a fixed-size canvas, with the desk's floating transport dock over the canvas's foot (IMG_3228, 3232, 3233, 3236) |
| The pickers | Labs start picker (`src/editor/app/LabsStartPicker.jsx`), the Media sheet, the media browser and the Restore prompt each open as a card over the canvas and the dock, and over each other (IMG_3227, 3228, 3229, 3235) |
| The media browser | The desk's column browser in a modal at phone width: no thumbnails, no lit row for the picked file, the third column's size breaks onto two lines (IMG_3229 to 3231) |
| Preset stack | `src/editor/labs/Generative.jsx:55-70`: Preset is a `DropdownStepper` with its label above; Type and Category are plain `Dropdown`s with the label beside. No ruling asked for the split (P11) |
| Landing | The home carousel card floats mid-screen with the height unused (IMG_3226) |

## W0 — The app opens on a showcase, not on his work

### 0.1 — Opening the app lands on Recents — ✅ built 2026-12-02
- A launch on a phone (home-screen app or the bare address) opens Recents with the tab bar, newest file first; one tap reopens a file, + creates.
- The carousel landing shows only on a phone's first visit; it stays reachable (the main menu's Landing), it is no longer the door. Decided while building: not "when signed out", since a phone is signed out by default and would never leave the carousel; not "no files", since the 14 examples are seeded.
- The "Restore your last canvas?" prompt does not open on a phone. Decided while building: the draft is taken back without asking (as Restore), since New file would throw unsaved work away.
- **Acceptance:** at 390 by 844 with files in the library, a fresh load of `/` and of the home-screen start URL draws Recents (tab bar visible, 0 carousel cards); with an empty library and no prior visit it draws the carousel; tapping the first Recents row opens that file with 0 Restore prompts; 0 console errors.

## W1 — The phone runs the desk's layout (P1, P2, P3, P7, P8)

### 1.1 — Labs takes the phone's height — ✅ built 2026-12-02
- On a phone the canvas grows to the height left over by the controls; the transport sits in the column, not floating over the canvas's foot; the dead band above the tabs goes.
- **Acceptance:** at 390 by 844, the canvas, transport and controls together fill the viewport height with 0 px of unused band over 8 px between them; the transport's box and the canvas's box do not overlap; the tabs' top is ≤ 16 px under the header row.

### 1.2 — Controls at the phone's size — ✅ built 2026-12-02
- The rail under 768 takes the touch size group, so every row, field, tab and button is a phone target.
- **Acceptance:** at 390, every interactive control in Labs (Generate, Effect, Morph) is ≥ 44 px tall; field text ≥ 16 px; 0 `size` literals added (`grep`).

### 1.3 — One layer over the canvas at a time — ✅ built 2026-12-02
- The start picker, the Media sheet and the media browser open one at a time over a dim; opening one closes or hides the one under it.
- **Acceptance:** at 390, after each open in the flow (new Labs file → picker → Effects → Media → From library), exactly 1 overlay box is visible and 0 overlay boxes intersect another.

### 1.4 — The landing uses the height — ✅ built 2026-12-02
- The carousel card (first visit and signed out, after W0) takes the height between the header and the footer row.
- **Acceptance:** at 390 by 844, the card's height is ≥ 70 % of the viewport and its centre within 16 px of the space between header and footer.

## W2 — The media browser is the desk's columns (P4, P5, P6)

### 2.1 — Folders as the store holds them — ✅ built 2026-12-02
- Read first why the top level shows 8 folders and 0 files where the desk's Media screen shows the store's tree; the phone lists the same folders and files as the desk for each store.
- **Acceptance:** for R2 and both B2 stores, the phone's top-level folder and file names equal the desk Media screen's (0 missing), and a folder opens to the same children.

### 2.2 — One level at a time, with pictures and a lit pick — ✅ built 2026-12-02
- Under 768 the browser drills down one level per screen (back in the path), rows show a thumbnail, the picked file's row is lit, and a picked image shows a preview before Use.
- **Acceptance:** at 390, one column visible; every image row has a loaded thumbnail (`naturalWidth > 0`); the picked row's background differs from rest; a preview box of the picked file is visible; 0 text wraps in a row (each row one line high).

## W3 — The small breaks (P9, P10, P11)

### 3.1 — Full-screen output has a way out (P9) — ✅ built 2026-12-02
- The full-screen preview gets a close a thumb can reach, and the back gesture leaves it too.
- **Acceptance:** at 390, a close control ≥ 44 px is visible on the preview; tapping it returns to Labs with the same file, 0 console errors.

### 3.2 — New file is a button (P10) — ✅ built 2026-12-02
- "New file" in the Restore prompt takes the secondary button's background, beside Restore's primary. On the desk only after W0; the phone no longer shows the prompt.
- **Acceptance:** at 1440, the "New file" button's computed background is not transparent and matches the DS secondary button's.

### 3.3 — Type and Category step like Preset (P11) — ✅ built 2026-12-02
- Type and Category take the same `DropdownStepper` as Preset, and the three labels sit the same way.
- **Acceptance:** in `Generative.jsx` all three are `DropdownStepper`; on desk and phone, the ‹ › on Type steps to the next type, on Category to the next category; the three labels share one x.

## Order
0.1 → 3.2 → 3.3 → 3.1 → 1.2 → 1.1 → 1.3 → 1.4 → 2.1 → 2.2.

## Results — 2026-12-02 (built bundle on `vite preview`, 390 by 844 touch dark, and 1440 by 900; 0 console errors throughout)

- **0.1** A fresh phone draws `#/home/start`, the next load `#/home`: Recents, 14 rows, the tab bar, 0 carousels. The first row opens the file with 0 Restore prompts; `#/labs` with a draft takes it back without asking. A desk still opens the landing. `KolboxView.jsx` (`fxr.phone.opened`), `compose/state.jsx`.
- **3.2** Filed `ConfirmCancelHasNoGround` to kol-ds-ui; back the same day in kol-component 0.395.0 (cancel is tone secondary), pinned with kol-theme 0.240.0. At 1440 "New file" draws `rgb(255 255 255 / 0.06)`, not transparent.
- **3.3** Type, Category and Preset are `DropdownStepper`s in `Generative.jsx` and `Kinetic.jsx`, labels at x 16 on all three; Next type stepped Scanline to Pattern.
- **3.1** On a phone Preview opens `/output?back=%23%2Flabs` in place (the file view's Device the same); the close is 44 and goes back to `/#/labs` with the rails. `OutputView.jsx`, `useComposeFile.js`, `ScreenFile.jsx`.
- **1.1** Canvas 0 to 302, transport 302 to 422 in the column, rails 422 to 844: 0 px unused, 0 overlap. No empty rail header on a phone (`RightRail.jsx`); the transport leaves out Output so it keeps two rows (`labs/Transport.jsx`); `EditorShell.jsx`.
- **1.2** Every control in Labs (picker, Generate, Effect) at 44 or more, 0 under; rail and picker text 16 (was 11). Two causes: a kolbox Button renders `.kol-btn` alone, so the phone min-height missed it; and kol-theme 0.240.0 resolves the UI text on the root, so it is set there (`kolbox.css`). The desk stays 11.
- **1.3** One overlay box at each step: picker, media card, media browser, picker on Effects after Use, then 0.
- **1.4** The landing card is 608 of 844 (72 %), its centre on the centre between the top row (99) and the bottom row (792).
- **2.1** The picker reads the same `listMedia` as the Media screen; R2's root is 8 folders and 0 files in both. What looked incomplete was the columns view at 390: the root column scrolled off the left.
- **2.2** One level a screen with Back; kol-alien's 59 rows each 56 high, one line, the visible pictures loaded; the pick lit (accent tint 16 %), a 22 % high preview of it; the window 820 of 844.
- Gates: `pnpm build`, `pnpm checks`, `pnpm docs:check` (131) green. Pictures: `_local/tmp/045-working-pictures/001` to `006`.
