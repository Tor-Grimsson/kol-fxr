# Plan 122: fxr's own UI goes to KOL

**Raised:** 2026-12-31, ticket `lobby/inbox/OwnUiStillInFxr.md`, and his words the same day. Points verbatim:
> thats crazy, why do you have a css here for kolbox? what does it have that DS doesnt ship?
>
> fxr uses its own size type and shadows? phone and bla? thats nuts, do they differ from DS?
>
> is it breaking to get this bullshit on DS?
>
> well I guess plan it

**Status:** BUILT 2026-12-31. Open: one of KOL's files still loads twice (2.1), and KOL's answer to 3.1. Old sheets: `_local/retired/208-kolbox-css-before-plan-122/`.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2: KOL owns every part fxr draws, fxr owns the engines. A part KOL lacks is a ticket to kol-ds-ui, never a local copy. Retired files go to `_local/retired/`, nothing is deleted. No label or copy changes.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks.

## What was read

From greps and a reading of the five sheets, 2026-12-31. The full count is the later plan's.

| What | Found |
|---|---|
| fxr's names in `src/editor/kolbox.css` | 33 utility names checked, 27 used by no `.jsx` or `.js` in fxr or KOL. Used: `text-label` 7, `text-help` 15, `text-meta` 4, `text-value` 1, `h-control` 2, `rounded-control` 2, and three widths read as variables |
| KOL's own version | `.kol-ui-help` 11 on 15, `.kol-ui-meta` 10 on 14, `.kol-ui-label`, `.kol-ui-value`, `.kol-ui-document` and the rest already ship in `kol-type-ui-classes.css` |
| A clash | `text-meta` is a colour in KOL and a 10px size in fxr. KOL's parts use it (TimelineDock, RailHeader, MediaLibrary, ContentCard), so fxr's name can shrink them |
| The theme | loaded twice: whole by `src/index.lib.css`, and file by file by `src/editor/kolbox.css`, with about 95 hand-kept lines that point Tailwind at KOL files |
| Phone rules | about 80 lines in `kolbox.css` and all of `phone.css`. KOL has a phone switch of its own, `data-density="phone"`, that sets the same 44 and 16 |

## W1: fxr's names out

### 1.1: The names nothing uses: ✅ 2026-12-31
- Take the 27 unused names out of the sheet: the window, rail and timeline sizes, the two shadows, the radii, and the title, section, document, brand, row and rail title steps.
- `--spacing-pane`, `--spacing-rail` and `--spacing-modal` are read as variables in a few places. Those read KOL's `--kol-rail-docked-w` and `--kol-modal-w`; 320 for the pane is written where it is used.
- Acceptance: a grep of `src/` finds none of the names, and the built sheet has none of their classes.

### 1.2: The names in use become KOL's: ✅ 2026-12-31
- Cause: fxr kept a second name for a step KOL ships, and one of them means something else in KOL.
- `text-help`, `text-label`, `text-meta` and `text-value` become `.kol-ui-help`, `.kol-ui-label`, `.kol-ui-meta` and `.kol-ui-value`. `h-control` and `rounded-control` become KOL's height and radius variables.
- KOL's own parts then draw their small text at KOL's size. Some of it grows from 10 to 12; that is KOL's look, not a fault.
- Acceptance: no size name is defined in fxr, and a `kol-helper-12 text-meta` label in Media measures 12px.

## W2: The theme loads once

### 2.1: One sheet, KOL's own list: built 2026-12-31, one file short
- Cause: two sheets each load the theme, and the second names every KOL file by hand, so a new KOL part draws without its classes until someone adds a line.
- One sheet loads Tailwind, the theme and KOL's own list (`kol-sources.css`). fxr's `@source` lines for KOL packages go; the line for fxr's own `src/` and kol-folio's stay.
- After 1.2, so KOL's classes are not made under fxr's names.
- The Inter and JetBrains Mono `@font-face` blocks stay if KOL's point elsewhere: exports embed the font from the same address as the page.
- Acceptance: no `@source` line names a file in kol-component, kol-shell or kol-framework, each `kol-theme` file is loaded once, and on Home, Editor, Labs, Type, Write and Settings the computed font size, height, padding and colour of every element is the same before and after.
- Read: Home, Editor, Labs, Type, Write and Settings have no difference, at 1440 and at 390. In Media the foot text went from 10 to 11 and 12, KOL's size. The text and colour styles popover went from 320 to KOL's 240, seen open and empty, nothing cut.
- Not met: `kol-type-reader-classes.css` loads twice, because `kol-folio.css` imports it too. That is kol-folio's to change.

## W3: The phone

His ruling 2026-12-31: "I think you ticket DS about the phone switch, you just tell them the status and how it is, and they will fix it". fxr builds nothing here; KOL fixes it.

### 3.1: One ticket to kol-ds-ui, the phone as it stands: ✅ filed 2026-12-31, `PhoneSizesFxrStillSets`, 28 rules
- Cause: KOL's touch sizes stand aside on the phone's own screens, so fxr wrote them again for menus, windows, list rows, fields and the Randomiser's transport.
- The ticket states what is there: every phone rule in `src/editor/kolbox.css` (about 80 lines) and `src/editor/phone/phone.css`, each with the KOL part it reaches into, what it sets and the screen it shows on.
- It also says KOL has a phone switch of its own (`data-density="phone"`). Corrected on filing: fxr's screens mostly do get it, through KOL's `PhoneNav`, `PhonePage`, `MobileWork`, `PhoneTopBar` and `PhoneRail`; the Editor opened on a phone and a touch tablet held flat do not. So several fxr rules repeat KOL's values and two differ (nav rows in windows 44 against KOL's 48; fields beside a button 44 high with 16 text against KOL's 32 with 14). Four rules match no element. How to fix it is KOL's call.
- Acceptance: every phone rule in the two sheets has a line in the ticket, and the ticket is in kol-ds-ui's inbox.

## Not in this plan

His ruling 2026-12-31: the hand-drawn parts come after, in a plan of their own. The ticket `OwnUiStillInFxr` stays open until then.

- The full count of every `.jsx` and rule, marked engine, KOL has it, or KOL lacks it.
- Seen so far, drawn by hand: the bordered box of a pattern rule (`modes/pattern/RuleRow.jsx`), the Preview window (`play/WindowPreview.jsx`), the text style's field (`properties/Typography.jsx`), the values under a finger in Labs (`labs/Stage.jsx`).
- Seen so far, used by nothing: the hover tip rules in `styles/kol-editor.css` (`data-kol-tip`), the phone menu's edge in `kolbox.css` (`data-menu-mobile`), the old Files window (`library/FilesDialogHost.jsx`, `FilesDialog.jsx`).

## What stays fxr's

- The canvas's own behaviour: tool cursors, the eyedropper, the rotate cursor, preview mode, hold to look, what the screen lets you select.
- The engines, and the drawing of layers, slides, letters and simulations.

## Waiting

- kol-folio to stop importing `kol-type-reader-classes.css`; filed 2026-12-31 as `FolioReaderClassesTwice`.
- KOL's answer to 3.1's ticket: when it ships, fxr bumps and retires its phone rules.

## Order

3.1 first, so KOL can start. Then 1.1, 1.2, 2.1.
