# Plan — the phone has no design

**Raised:** 2026-12-02, the user, on the deploy of plans 79 and 80, from his phone. Points verbatim: *"its still off, what is the problem? you see it?"*, *"same here whats going on? have you no point of reference?"*, *"white border bug on the right here as well?"*, *"we are doing something wrong, what can we do to fix this broken process? I think we might need to design in figma ?"*, *"yes but do you need kol-ds-ui to be published?"*, then *"ok wrap to /p"*. Screenshots: `~/Downloads/Screenshot 2026-12-02 at 21.24.33.png`, `21.25.32.png`, `21.26.24.png`.
**Status:** W0 and W1 built — 2026-12-02. Open: W2 (his edits of the 8 frames), then W3.
**Shape:** W › phase › list.
**Laws carried:** plan 78's laws whole (the kol-figma protocol, measured from the code, never by eye; Figma work on kol-figma-agents in the background; screens as instances of a slotted layout master; never publish, his click; a part fxr owns is a master in `fxr--kol`, a part from KOL an instance from `❖ library--kol-ds-ui`). His edited frame is the spec, never a regenerated one; an approved frame is built as drawn, nothing added. The desk is untouched. User-facing text copied verbatim. Nothing deleted, retired to `_local/retired/`.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; at 428 by 926 (his phone) and 390 by 844, the built screen and its approved frame side by side, read by the agent and saved to `_local/screenshots/` for him.

## Why plans 79 and 80 missed

There was no picture of the phone to build to. Each round folded the desk layout down and closed on numbers (controls ≥ 44, one overlay, cards counted) at 390 wide; his phone is 428 by 926 and nothing was ever looked at against a target. The defects he found are what that leaves:

| Screen | What is wrong, 2026-12-02 |
|---|---|
| Landing | the card is a screenshot of a whole phone screen inside the phone, its tab bar floating mid-picture over a cut row; the card fills 72% and leaves dead bands above and below |
| Labs start | the picker is a box floating on the desk layout, not the screen; each row's second glyph sits after the label, not at the row's end; the bottom third is empty; the grey stage shows before anything is picked; a blue sliver pokes out at the right edge |
| Labs running | a 1 px light line down the stage's right edge; Export runs to the screen edge, no margin |

## W0 — The phone's code holds still

### 0.1 — No phone patches until a frame is approved — ✅ built 2026-12-02
- No change to a phone screen's code until W2 approves its frame. A bug outside the phone is fixed as usual.
- **Acceptance:** no phone layout change lands between this plan's start and W2's ruling on that screen.

## W1 — The phone drawn in fxr--kol

### 1.1 — The phone's masters — ✅ built 2026-12-02
- A Phone page in `fxr--kol` (uaSKxmR49yOgWg9c3fTwpi) with masters for fxr's phone parts, measured from `vite preview` at 428 by 926: `MobileScreen`, `ButtonMobile` (its four variants), the tab bar, the file row, the phone rail, the transport, a field row, the steppers. KOL parts stay instances from the library; the DS publish is not needed.
- **Acceptance:** every master's key boxes within ±4 px of the DOM at 428 by 926; `scripts/audit.js` green on the page.

### 1.2 — One frame per screen, at 428 by 926 — ✅ built 2026-12-02
- Frames: landing, Recents, the view-only file, Labs start, Labs running (Generate, Style, Animation), the media picker, the desk-only card, the output preview. Each is a proposal drawn from the masters: the phone's own layout, not the desk folded, answering every row of the table above.
- **Acceptance:** 8 frames, each 428 by 926, each an instance of the phone layout master; 0 placed-by-hand chrome; every defect row above has a frame where it is visibly gone.

## W2 — His ruling — TALK

### 2.1 — He edits the frames
- He moves, cuts and changes the frames in Figma. What he leaves is the spec; nothing in this W is decided for him.
- **Acceptance:** his word on each of the 8 frames.

## W3 — The phone built to its frames

### 3.1 — The phone's screens are their own layouts
- Each approved frame is built as drawn: the phone screen's own layout under 768, not the desk's shell squeezed. One cause, so one phase; each screen is an acceptance line.
- **Acceptance:** at 428 by 926 and 390 by 844, for each of the 8 screens, key boxes within ±4 px of the frame (scaled by width at 390); 0 elements past the screen edge; 0 controls under 44; 0 console errors; at 1440 the desk is pixel-unchanged against a shot taken before W3.

## Order
0.1 now → 1.1 → 1.2 → 2.1 (his) → 3.1.

## Results — 2026-12-02

- **0.1:** no phone code touched.
- **1.1:** new masters in section "Phone, proposed (plan 81)" (`153:6812`, `02　Panels`): LabsStartRow, AppFloatNav bar, PhoneRail, MediaPickerRow. Stretched to 428: HomePhone, MobileCanvasContent, MobileAnnouncementCard (app), LabsStage (the canvas scales; no right-edge line). New local text style `fxr/phone/ui` (16/20 Inter Medium), the library having no phone size. Audit 0 errors, 0 unlinked instances.
- **1.2:** section "Proposed, 428" (`151:1342`, `07　Phone`): landing `151:1344`, Recents `151:1401`, file `151:1432`, Labs start `151:1463`, Labs running `151:1494`, media `151:1525`, desk-only `151:1556`, output `151:1587`. PNGs `_local/tmp/045-working-pictures/007-plan81-landing.png` to `014-plan81-output.png`.
- **Design calls for his ruling (W2):** landing cards fill the height and show artwork, not a phone still; the Labs picker is the screen, six rows sharing the height, second glyph at the row's end; Labs running is a top bar, the stage, a one-row transport docked under it, then the rail; desk-only has the place's name as a large title, buttons at the foot; media is full screen, 56 high rows; Output's close is KOL's CloseButton (lg), not the code's round button. The phone top bar is drawn from its parts (AccountMenu, SplitButton, Export), since RightRailTop's controls cannot be 44 without a phone size in the library.
