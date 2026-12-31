# Plan 124: KOL's five answers in, fxr's overrides out

**Raised:** 2026-12-31, after plans 122 and 123. Points verbatim:
> ok I think all of the tickets are back

> yes do you need a plan tho?

**Status:** BUILT 2026-12-31.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2: KOL owns every part fxr draws. Old files go to `_local/retired/`, never deleted. No user-facing text changes. Docs corrected in the same change. No new ticket to KOL without his yes on that one.
**How a phase closes:** on its measurable acceptance line. One browser look, dark, desktop and phone, when the plan closes. `pnpm docs:check` once, then.

The five tickets came back closed on kol-component 0.485.0, kol-theme 0.319.0, kol-shell 0.195.0 and kol-folio 0.25.0. Each receipt in `lobby/outbox/` names what is owed here. KOL's full answers are in `kol-ds-ui/.kol/llm-context/lobby-history/done/<ticket>.md`.

## W1: The bump

### 1.1: Four packages
- kol-component 0.485.0, kol-theme 0.319.0, kol-shell 0.195.0, kol-folio 0.25.0, exact pins.
- KOL's warning: every text field is 16 on 20 on a phone now, the fields between arrows too.
- Acceptance: `pnpm outdated "@kolkrabbi/*"` lists none of the four, and the app starts with no error in the console.

## W2: The overrides out

Each phase reads KOL's answer and the real prop in `node_modules` first. A prop that is not there as the answer says is not guessed at: the override stays and the phase says so.

### 2.1: The dashed line and box (`DashedLineAndBoxWhileDrawing`)
- The line tool preview is `PathNodeOverlay drawing dashed pointMark="round"`. The box while a layer is dragged out is `SelectionOverlay variant="area" dashed`. Both in `src/editor/compose/CanvasArea.jsx`.
- Acceptance: `CanvasArea.jsx` holds no `strokeDasharray` and no `1px dashed` for those two, and both still draw dashed.

### 2.2: The five props (`FivePropsFxrSetsByHand`)
- Preview hides the frame's edge and label by `frameGuides={false}` (or `CanvasFrame guides={false}`). The rule in `src/editor/styles/kol-editor.css` goes.
- `FieldPair columns="own"` in place of `--kol-kolbox-row-cols` in `properties/Typography.jsx` and `properties/Sections.jsx`.
- `TabsRow fill` in `src/fx/FxScreen.jsx`; the `px`, `gap` and `bg-transparent!` overrides go. The touch rule in `src/editor/ui/RightRail.jsx` goes, since KOL's right rail fills its tabs.
- `LabeledControlSection line={false}` and `PopoverEffect footBleed` in `src/typelab/TunePopover.jsx`; the negative margins and `before:hidden` go.
- `TypeInfoNib` in place of `src/typelab/InkBar.jsx`'s own box, key and number field.
- Stays: the 1 px clip on the canvas edge (`labs/Stage.jsx`, `Randomiser.jsx`, `OutputView.jsx`), which KOL did not answer. And Pages 8, Layers 0 in `kolbox.css`, unless KOL's answer covers it.
- Acceptance: none of the overrides named above is left in `src/`, and each place measures within 2 px of before.

### 2.3: The Preview window (`PreviewWindowFromOutput`)
- `src/editor/play/WindowPreview.jsx` becomes `ModalDialog movable blocking={false}` with an `Output` inside, as the JSX in KOL's resolution. Its four head buttons and their words stay.
- Acceptance: `WindowPreview.jsx` has no window, head or drag code of its own; the window opens, drags by its head, and a press beside it reaches the canvas.

### 2.4: The phone rules (`PhoneSizesFxrStillSets`)
- Out of `src/editor/kolbox.css` and `src/editor/phone/phone.css`: the rules KOL now draws (2, 5, 6, 7, 8, 17, 20, 23 to 28) and the ones it says were not needed (1, 4, 9 to 16, 18, 19, 22). Rule 26 goes on this same bump, or the steps move 8 twice.
- `data-phone-bars-hidden` in place of `data-phone-look` in `labs/Stage.jsx` and `WorkRandomiser.jsx`.
- `transport={false}` on Morph's phone timeline.
- Stays: rules 3 and 21.
- Acceptance: the two files hold only rules 3 and 21 of the 28, and at 390 by 844 no control on Home, Editor, Labs, Morph, Media and Settings is under 44 high or cut at the edge.

### 2.5: kol-folio (`FolioReaderClassesTwice`)
- Nothing but the bump. KOL names one open thing on its side: a figure caption in Folio takes 15 px line height.
- Acceptance: Write's page and the reader show their text as before the bump.

## W3: Closing
- One look, dark: Editor (line tool, drag out, Preview window, text layer rows), FX's tabs, Type's Tune popover and Ink bar, then the six phone screens.
- The old files go to `_local/retired/`, one folder, with its `INDEX.md` row.
- Docs corrected where they name what changed: `17-phone/`, `01-frame/`, `04-editor/`, and the count doc's "After the read" table.
- The five receipts' remainders are done; `lobby/INDEX.md` says so. `lobby/inbox/OwnUiStillInFxr.md` is his to close.

## What was built, 2026-12-31

- 1.1: the four packages are on 0.485.0, 0.319.0, 0.195.0 and 0.25.0. The app starts with no error on eleven screens.
- 2.1: the line tool's preview and the box before a frame is made are KOL's, dashed. Seen: the line's dash is `6 4`, the box's edge is dashed.
- 2.2: `frameGuides={!preview}`; `columns="own"` on the three text rows, and on a fill row while the timeline is open; `TabsRow fill` on FX's six tabs, none cut; the right rail's touch rule is out; `PopoverEffect footBleed`; `TypeInfoNib` in the Ink bar.
- 2.2, left: the Tune popover still hides its sections' line, because they are KOL's RailTweaks' own and it takes no `line`. Pages 8 and Layers 0 stay in `kolbox.css`. The canvas edge clip stays.
- 2.3: the Preview window is KOL's. Its four buttons and their words are the same. Its bottom corners are round now, where fxr's were square.
- 2.4: `kolbox.css` 198 to 133 lines, `phone.css` to one rule. Both hold only rules 3 and 21. `data-phone-bars-hidden` is written; Morph's phone timeline passes `transport={false}`.
- 2.5: nothing but the bump.
- The look: Editor, FX, Type, then Home, Editor, Labs, Morph, Media on a phone. Every field on the phone is 16. Pictures in `_local/tmp/214-plan-124/look/`.
- Not seen: the Ink bar and the Tune popover (both need a letter picked in Type), preview mode's frame, the Randomiser's Hide UI, a hold on the picture in Labs.
- Old files: `_local/retired/212-plan-124-overrides/`. Docs corrected in `17-phone/`, `01-frame/07` and the count doc. `pnpm docs:check` passes.

## Waiting

- Nothing.

## Order

1.1 first. Then 2.5, 2.1, 2.2, 2.3, and 2.4 last, since the phone is the largest and the one with a breaking change. Then W3.
