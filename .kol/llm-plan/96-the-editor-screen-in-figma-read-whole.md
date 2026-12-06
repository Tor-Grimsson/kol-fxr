# Plan — Figma screens take their parts from the code, and a script checks them

**Raised:** 2026-12-05, the user, looking at the fxr Figma file after plan 95 was called done. First eight single finds, then the point this plan answers:

> *"listen Im just trying to understand how this is happening? you have the code, and you are building from code? so I dont get the drift? I trace f..e components you are using, and they are trashed? there is no button called 'Button kolbox' its just button with kolbox variant. but you are linking tl this [picture 19] on a page called _trash.. so your whole operation is flawed, I dont think individual fixes treat that symptom."*

The eight finds, verbatim, are the test cases of W3 and not phases of their own:

1. *"weird, thats way more ten a pixel or 2 which i can live with.. why is it differnt?"* (the editor's frame trigger, 67 wide in Figma, 73 built).
2. *"you are also using 'hash' icon which is wrong, why are you not using 'frame'? from the FUCKING DESIGN SET?"*
3. *"this one is also outdated we made a collapse icon ???"* (the Layers head's button, picture 11).
4. *"chevron is rediculously big?? why?"* (the file-name button "Poster draft", picture 12).
5. *"this is from code, this is figma, look at the differ3nce"* (the tool dock, pictures 13 to 15).
6. *"also you have just haphazarly put the same opacity on everything. but thats not how the code works."* (the Layers rows, picture 16).
7. *"this is juust fucked, why are we usingn so many different divider border settings?"* (the Export overlay, picture 17).
8. *"export button?? wttf. its a bug"* (the Export overlay's button, picture 18).

His pictures 11 to 19 are in `_local/tmp/049-plan-96-references/`.

**Status:** ✅ CLOSED 2026-12-06 on his word. All nine screens (editor-frame, editor-export, home, home-menu, home-search, all-folders, trash, deck, type) read 0 on `_local/tmp/050-plan-96/check.mjs`: wrong set, retired, props, icons, colours, hand opacity and not found all 0. The only lines left are boxes on Type (5) and Deck (4) where Inter sets wider than the code's font, which he accepted. The library tickets (`FigmaLibraryGapsFxrScreens`, `FigmaAvatarTagButtonCatchUp`, `FigmaLibraryGapsSecondPass`, `FigmaLibraryGapsFinalPass`, `FigmaLibraryAfterFinalPass`) are closed; no more are filed for this. Type's RailHeader subtitle row is an fxr override (no left pad, centred) the library still lacks. 5.1 stays parked. Log: `session-log/2026-12-06-plan-96-figma-screens-read-zero.md`.
**Shape:** W › phase › list.
**Laws carried:** The code is the only source. Which part, which icon and which colour stand on a Figma screen is read from the built app by script and checked by script; no agent picks one by look. Every instance on a screen links to a live, published master whose name and properties are the code component's (Button with `kolbox`, never "Button kolbox"). A gap in a master is fixed in the library and published (his click), never covered on the screen. All 24 KOL Figma laws; Figma work runs on the Figma agent in the background. He can live with a pixel or two; past 2px is a miss.
**How a phase closes:** the acceptance line first; a script reads the number; the Figma capture is laid over the built capture and looked at; the file's audit is clean on the touched roots.

## How it happened

The screens were not built from the code. They were built by an agent that measured boxes in the built app and then chose library parts to fill those boxes. Three things followed:

- **Nothing says which master a code component is.** The agent finds parts by searching the library, and the search still returns the sets retired on 2026-12-02 ("Button kolbox", "Slider kolbox", the section `_kolbox masters (2026-12-02)` on `_trash`). The code-to-Figma files in kol-ds-ui say the same wrong thing: 36 of the 335 in `figma/` are still named for a retired set (`ButtonKolbox.figma.js`, `InputKolbox.figma.js`, `FieldPairKolbox.figma.js`). Plan 95's own reports named it and I passed over it: *"About 20 mains that were never published stay as they were"*, *"a Button kolbox"*.
- **Nothing checks what an instance links to.** The audit asks whether an instance is linked, not whether its master is alive. A link into `_trash` passes.
- **Done was a count of boxes.** A retired master of the right size, the wrong icon in a 16 box and a hand-set strength all pass a box count.

So each round fixed the masters the agent happened to trip on, and you published four times into screens that were partly not using those masters at all.

## Review, 2026-12-05: what the first draft got wrong, and what this needs

- **The generator does not exist.** The first draft leaned on kol-ds-ui's `spec.py` and `build.js`. They are not on disk any more. A script that turns any built screen into Figma layout is a tool of its own, days of work with an open end (turning arbitrary page layout into auto layout). It is parked (W5). The cause is treated without it: the agent still lays the screen out, but it no longer chooses parts, and a script, not a box count, says whether the screen is right.
- **The map is nearly free.** 332 of kol-ds-ui's 335 code-to-Figma files carry the same three header lines (`url`, `source`, `component`), so component name to library set is read from them by script. Props to variant properties needs no table either: the laws already require a master's property names to be the code's props, so they are matched by name and every mismatch is printed.
- **The component and its props are read from React, not guessed from class names.** The built page knows which component drew each element and with which props. No stamping in kol-ds-ui is needed.
- **Publishes are batched.** Plan 95 cost four publishes because each gap was found only after the last one landed. Here every gap is found before anything is drawn (2.2), fixed in one library pass, and published once.
- **Needed from him:** one publish of the library after 2.2 (a second only if 3.1 finds a gap 2.2 could not see), and nothing else until 3.1 passes. No review rounds: the checks in "How a phase closes" stand in for his eye, and the laid-over pictures are kept for him to open if he wants.
- **Needed from other repos, by ticket, neither blocks fxr:** kol-ds-ui folds its 36 retired-name files into their components (until then the map skips them and is checked against the library directly); dotfiles adds the audit error for a link into `_trash`.
- **Order and size:** W1 (read only, short), 2.1 and 2.2 (two scripts and one read of the library, no drawing), his publish, 3.1 (one screen, the proof), then 3.2 and 3.3 screen by screen in the background. It does not hold up work in the code.

## W1 — What the screens are linked to today

### 1.1 — The count — ✅ built 2026-12-06

- 11431 instances: 5425 live published, 1746 retired (`_Button kolbox` 507 the most), 4260 unpublished (all on fxr's own Frame and Panels pages). `_local/tmp/050-plan-96/1.1-count.md`.

- Read only. For every instance in the fxr file, its master's set name, the page that set lives on in the library, and whether that set is published.
- Acceptance: one list per screen with three numbers: instances on a live published master, instances on a retired or `_trash` master, instances on an unpublished master. The list names every retired set still in use and how many instances use it.

## W2 — The parts list, before anything is drawn

### 2.1 — The bill of parts, read from the built app — ✅ built 2026-12-06

- Read from the dev server (names unminified), seven screens: `bill.mjs <screen>`, `map.mjs` (291 components, 36 kolbox files skipped), `join.mjs`. The editor's bill lists `frame` on the Layers row and the dock, `collapse-layers` on the Layers head, and Crop at 0.4.

- Cause: nothing told the agent which part stands where, so it chose.
- A script opens each screen in the built app at 1440 by 900 and walks React's own tree: for every KOL component on the screen, its name, its props, its box, and for every icon its name; for every text and icon, its colour with its alpha. One file per screen in `_local/tmp/`.
- A second script reads kol-ds-ui's code-to-Figma headers into component name to library set, skipping the 36 retired-name files.
- Acceptance: every KOL component in a screen's bill has exactly one library set; the bill for "Editor, frame selected" lists `frame` on the Layers row and the dock, `collapse-layers` on the Layers head, and Crop's dimmed colour (finds 2, 3, 5, 6 are visible in the bill itself).

### 2.2 — Every gap in the library, found at once — ✅ list built 2026-12-06, the fix is kol-ds-ui's

- 37 gaps across seven screens (`_local/tmp/050-plan-96/2.2-gaps.md`), filed as `FigmaLibraryGapsFxrScreens`. kolbox is a variable mode, not a property.

- Cause: gaps were found one publish at a time.
- Read only. For every component and prop combination in every screen's bill, the library set is checked: is it live and published, does it have a variant property of that name with that value, does the icon exist by name.
- Everything missing is one list, fixed in one library pass, each fix proven in the library file against the bill's numbers before it is handed over. The sets under `_kolbox masters (2026-12-02)` are `_`-named so they leave the published library in the same publish.
- Acceptance: the gap list run again after the library pass is empty; a search of the library for "Button kolbox" returns only `_`-named sets. Then his one publish.

## W3 — The screens, built from the bill and checked by script

### 3.1 — The checker, proven on the editor screen (finds 1 to 6) — first draw 2026-12-06, FAILS

- First draw, after his publish: screen `317:4374` in section `317:4373`; plan 95's `280:1533` is on `_trash`. All 164 instances are live and published, none on `_trash`, audit 0 errors. `check.mjs` (its pairing fixed to need box overlap): 128 parts, wrong set 3, retired 0, props 6, icons 1, colours 4, hand opacity 1 (Crop's disabled variant), boxes over 2px 28, not found 86.
- Cause: the library masters still differ from the code where the screen drifts. Some of the 37 gaps landed otherwise than asked (TreeRow's tree rows are 32, the code's 24). Some were never in the ticket: RailSwitcher and MenuTrigger have no live set, RailHeader's title can't hold its split button, ColorInputRow has no slot for its actions, and LabeledControlSection's head is 24 where the code's is 40. Every wrong height pushes the parts below it out of place.

- Cause: done was a box count.
- The Figma agent lays out "Editor, frame selected" new, in its own section. It places each part by its key from the bill and never by search; a part with no row stops the work and is named. The screen plan 95 drew moves to the file's `_trash`.
- A checker script reads the Figma screen back (each instance's set, its variant properties, its icon, its resolved colours, its box) and joins it to the bill, part by part. The agent's own report is not the result; the checker's output is.
- The Figma screen is exported and laid over the built capture, and the two are compared region by region (text aside, where Figma and the browser set type a pixel or two apart).
- Acceptance, all read by the checker:
  - instances whose set is not the bill's, 0, and instances on a `_trash` or unpublished master, 0;
  - variant properties that differ from the bill's props, 0;
  - icons whose name differs, 0 (finds 2, 3, 5);
  - colours whose value or alpha differs by more than 0.02, 0, and layers with a hand-set opacity, 0 (find 6; Crop in find 5);
  - boxes off by more than 2px, 0, text widths aside (find 1 the frame trigger, find 4 the file-name chevron, find 5 the dock).

### 3.1b — What the library still lacks, found and sent back once — ✅ built 2026-12-06

- Of the 37 gaps and 3 catch-up items: 26 landed, 8 landed differently, 6 not done (`_local/tmp/050-plan-96/3.1b-landing.md`). Library causes and two missing `figma/` files filed as `FigmaLibraryGapsSecondPass`. Drawing causes, for 3.1c: the dock's two 17 group gaps, the four 16 by 16 buttons, ToggleCheckbox stretched to 240, AccountMenu's name "Account", no override on the Dropdown caret, MenuTrigger from its own set. The checker's 0.4 opacity flag on Crop is the disabled master's own.

- Read only: the Figma agent checks every line of `2.2-gaps.md` and every 3.1 miss against the published library. Each gets one of three answers: landed as asked, landed differently (with the library's number against the bill's), or not done.
- Every miss that isn't "landed as asked" goes back to kol-ds-ui as ONE ticket, with the bill's numbers and the checker line beside each. He publishes once.
- Acceptance: the list has a row for each of the 37 gaps and each 3.1 miss, none unanswered; the ticket covers every row that isn't "landed as asked".

### 3.1c — The editor screen redrawn and checked — second draw 2026-12-06, closer, not met

- **Third draw, 2026-12-06** (after `FigmaLibraryGapsThirdPass`), checker with colour alpha read and the code's hover-only parts left out: 123 parts, wrong set 0, retired 0, props 1, icons 0, colours 3, hand opacity 0, boxes over 2px 16, not found 2. Audit 0 errors.
- Left by the library: ButtonSplit sm ghost's chevron is a 16 #b2b2b2 icon-only Button, where the code has a 12 white iconLeft (law 9); TreeRow's lead puts the glyph at +26, the code's +20, and won't take an override; LayerRow's trailing slot sits 6 in, the code's 2; ColorInputRow doesn't nest a FieldPair; MenuTrigger has no nested Button; the section head's end buttons are #b2b2b2, the code's white, without the code's 4 gap.
- Left by fxr's code, to set as overrides: the file name's ButtonSplit `-ml-1.5` and its label's type.

- After `FigmaLibraryGapsSecondPass`'s publish: `check.mjs` (icon aliases now read from kol-icons): wrong set 0, retired 0, props 1, icons 0, colours 19, hand opacity 4 (the allowed eye and lock overrides), boxes over 2px 42, not found 13. Audit 0 errors.
- Left by the library: icon tones (switcher glyphs, the lit file glyph, section action glyphs, Input leading glyphs: 19), TreeRow has no tree and active together, MenuTrigger's chevron a bare glyph and 67 wide against 73.3, Dropdown sm 53 against 56.8 and filled, ColorInputRow does not nest FieldPair, RailSwitcher's foot row 8 low.
- Left by fxr's own copies: LabeledControlSection and LayerRow in `src/editor/nav/` pad the rows 8 and 4 more than KOL's (body `pr-2`, list `px-2 pt-1`), and RailHeader's `px-[5px]`, `mt-1 mr-2`: most of the 42 boxes and 13 not found. These are fxr's code on top of KOL's parts, so they are drawn as instance overrides, like the three before.

- After that publish, the Figma agent redraws `317:4374` in place from the bill, and `check.mjs` reads it.
- Acceptance: the five numbers of 3.1 are 0, and not found is 0 except for the parts the code draws at opacity 0 (hover only), each named.

### 3.2 and 3.3 — all screens in one pass — drawn 2026-12-06, his word: "collect other issues in the same ticket"

- Eight more screens drawn (Editor Export `339:4293`, Home `347:8720`, Main menu `350:11219`, Search `351:8847`, All folders `353:9999`, Trash `354:8967`, Deck `355:4460`, Type `358:4462`), plan 95's drawings on `_trash`. 597 checker lines over nine screens: library 386 (31 items), drawing 50 (8 fixes), follows 149, checker 12 (fixed: a slot reads as true). One ticket, `FigmaLibraryGapsAllScreens`. fxr's drawing fixes made 2026-12-06. Type's SectionSplit is fxr's own part, so it is a local master on Panels (`365:9540`), not a KOL one. The checker counts it as unpublished; that one line is expected. Type's bottom sits 17 low under RailHeader's 105 against 88, which is in the ticket. Open: the publish, one redraw, checker per screen.

- **Redraw on the library after `FigmaLibraryGapsAllScreens`, 2026-12-06: not met.** Not found per screen: editor-frame 2, editor-export 8, home 32, home-menu 42, home-search 40, all-folders 19, trash 3, deck 10, type 81. Audit 0 errors. The agent calls several misses library ones that kol-ds-ui says it landed (ButtonSplit iconLeft, MenuHead and PopoverPanel in kolbox, the stacked LabeledControl at 44). Check those against the published library before any ticket.

### 3.2 — The Export overlay (finds 7 and 8)

- The same bill and checker on the editor with the Export overlay open.
- Acceptance: the five numbers of 3.1 are 0; the overlay's rules are one set with the built rule's weight and colour; the Export button's icon is in the button's own slot.

### 3.3 — Every other screen

- Home's five screens and the deck head from plan 95, then the editor's other states, Deck and Type, each rebuilt from its bill into its own section, the old drawing moved to `_trash`.
- Acceptance: the five numbers of 3.1 are 0 on every screen; W1's count run again gives 0 instances on a retired or unpublished master in the whole file.

## W4 — Plan 95 is corrected

### 4.1 — Its Figma step is not done — ✅ built 2026-12-05

- Plan 95's status and its 4.1 now say the screens were composed by hand, partly on retired masters, and point here.

## W5 — Later

### 5.1 — A screen generated whole by script — PARKED: a tool of its own, and W3 treats the cause without it

- If 3.3 shows the agent's layout still drifts under the checker, the layout too is produced by script from the built page. It would be KOL's tool, not fxr's, and is raised as a ticket then.
