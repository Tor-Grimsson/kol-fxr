# Plan — the phone, second pass from his iPhone

**Raised:** 2026-12-17, his message after using plan 102 on his iPhone, five pictures (`/Users/kolkrabbi/Downloads/fxr mobile-2/IMG_3297–3300.PNG` and a fifth of the Colour Modes window). Points verbatim:
- P1 *"why does one button move the view frame? it was always 2 which is better because its deliberate"*
- P2 *"there is clipping on top. where image should just go under"* (IMG_3298)
- P3 *"this view put me in a lock because I coludnt push the overlay back down. it refused to go down and it doesnt have 'done' which would have closed it … simpler fix is just to allow to sswipe this down"* (IMG_3297, the catalog)
- P4 *"this view is too big for mobile and hasnt had any mobile treatment, I think in those cases either a simplifeid version or just dont show the option or say, 'you need desktop for this'"* (IMG_3299, Colour Modes)
- P5 *"very strange sliders wrapped in containers for whatever reason, I dont get it"* (IMG_3300)
- P6 *"crazy mismatch, too big buttons, some round other not, small text, weird small icons, small input vs big sliders, tiny chevrons, misaligned chevrons … ui all over the place"* (fifth picture)
- P7 *"transport could be laid out better"*
- P8 *"there comes a border on the view frame, not sure why bottom and right like a 0blurred shaddow or smth"*
- P9 *"I dont find the random buttons, I wonder if it should be easier to jump back and forth from labs to randomiser because its the same thing?"*
- P10 *"instead of or along with dropdown a chevron icon button or something to click through dropdown optiosn would be helpful, its not so nice to open close open close ddropdown"*
- P11 *"finger interaction (thats why also you want two finger touch to move) so one finger can interact with the videos? it could be a parametric control on touch or whatever? I actually see sometimes its there. maybe it could be improved?"*
- P12, same day, on the draft: *"sure, but can you plan for even more improvements? component review and whatever super ai llm can improve"* ("sure" rules W4 as proposed)
- P13, same day: *"make suggestions and add to /p"*
- P14, same day, on tilt, landscape and W8: *"I like it, I would put some behind settings. but agreed. lets do it."*

**Whose is what:** W1 to W4 answer his points. Phases marked **(mine)** are the agent's suggestions; W8 is all mine, ruled yes by P14.

**Status:** W1 to W5 built 2026-12-17, measured in Chrome under touch emulation at 390 by 844 (the picture's edge at six widths), light and dark. Open: W6, 7.2 to 7.4, W8 (all ruled yes by P14, nothing built) and W9, his iPhone. Kept: the dropdowns in Line Swell's and Kinetic's panels have no arrows, the panels are KOL's.
**Shape:** W › phase › list.
**Laws carried:** plan 102's ruling holds (fxr's phone parts are a deliberate fork of ARCHITECTURE §2; ticketing back is his word). Rail, never sheet or drawer. Never touch user-facing text. Docs `docs/documentation/17-phone/` and `20-navigation/` corrected in the same change as the code.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording. Touch is checked under emulation; his iPhone is the last word (W9).
**Order:** W1 to W5 (built), then 8.0, 8.3, 8.4, 8.1, 8.2, 8.5, 8.7, then 6.1, 6.2, 7.2, then 6.3 and 8.6, then 7.3, 8.8 and 7.4. W9 runs beside them: what his pictures show goes first.
**Reviewed:** 2026-12-17 against the code (Fable 5.2); causes corrected in 1.2, 1.3, 2.1, 3.1, 4.1, 5.1; 5.2, 5.4 and 7.1 dropped.

---

## W1 — The stage (P1, P2, P8, P11)

### 1.1 — Two fingers move the picture, one finger is the piece's (P1, P11) — ✅ built 2026-12-17
- Cause: `Stage.jsx`'s `t.one` pans on one finger whenever the piece does not claim it (`ownsOneFinger()`), so a stray thumb moves the frame. The Randomiser never did this (`pages/Randomiser.jsx`, two fingers only), which is the "always 2" he remembers.
- One finger never pans. It goes to the piece as its pointer (`transport.setStagePointer`), on every piece that reads one; a piece that reads none ignores it.
- Two fingers pan and zoom; double tap still resets.

**Acceptance:** under touch emulation a one-finger drag on the stage leaves `pan` at its start value on every screen; a two-finger drag moves it; on a Penrose piece a one-finger drag reaches the piece's pointer.

### 1.2 — The picture goes under the top bar (P2) — ✅ built 2026-12-17
- Cause: the stage already runs behind the bar; `PhoneTop` is a solid `bg-surface-primary` band over it, so a moved picture is cut at the bar's foot.
- The band goes clear. The name, the steps, Export and More each sit on their own round ground of the page colour at 90 %, and the picture shows between and around them.
- `paintStatusBar` (`phone.js`) reads the element at the top edge and walks up its parents, so with a clear bar it must still find the stage's page colour. iOS paints the strip behind the clock itself, so the picture stops at the clock.

**Acceptance:** with the picture moved 200 up, its pixels are read between the bar's controls; over an all-white picture the name and its second line read at 4.5 or more; the status bar's colour equals the page's.

### 1.3 — No edge on the picture (P8) — ✅ built 2026-12-17
- Likely cause: KOL's `CanvasFrame` paints the canvas fill behind the piece, and the piece's canvas ends a fraction of a pixel short on the right and bottom, so the light fill shows as a line there. Confirm by setting the fill to red.
- Fix on the phone's box: round its width and height to whole device pixels, so the piece covers the fill.

**Acceptance:** with the fill set to red, no red pixel is read at any edge of the picture at widths 375, 390, 393, 402, 428 and 430, at scale 3.

### 1.4 — One finger plays any piece, not only the ones that read a pointer (P11) — ✅ built 2026-12-17
- His "parametric control on touch": on a piece that reads no pointer, a one-finger drag moves two of its settings, X across and Y up, its first two sliders by default.
- The finger writes plain values, as dragging the two sliders would, in one undo step. It is not a Mouse binding: that source reads the window, and an export holds it still.
- Which two is set in the rail (a "Touch" row: X, Y, off), kept per piece in the file.
- The two values show at the finger while it is down.

**Acceptance:** on Obstacle flow under touch emulation a one-finger drag across the picture moves the X setting from its low to its high end; lifting leaves both values; one Undo puts both back; `pan` does not change.

### 1.5 — Hold to look (P2, P8) (mine) — ✅ built 2026-12-17
- A still hold (500 ms, under 6 px) on the stage hides the top bar, the rail and the bar until the finger lifts. A finger that moves is 1.4's.
- On a piece that reads the press itself (Penrose), the hold works outside the picture only.

**Acceptance:** during the hold nothing of the top bar, rail or bar is drawn; on lift each is back in its last place; a drag that starts within the 500 ms never hides them.

## W2 — The rail lets go (P3, P7)

### 2.1 — Every rail content swipes down (P3) — ✅ built 2026-12-17
- Cause: `PhoneRail` holds the rail at full while the catalog is set and a drag writes only the stored rest, so it springs back; nothing but Done or a pick clears the catalog.
- Cause of the missing Done: it is a row inside the scrolling list (`PhoneCatalog`), so it scrolled off the top, as in IMG_3297; with the list scrolled, the swipe on the list is off too.
- The catalog's title row with Done (and All, inside a section) stays put above the list.
- A swipe down on the handle, the head row or the title row closes the catalog at any scroll; on the list it does so from the top. The rail goes back to its stored rest.
- With no piece on the stage it closes too, to an empty stage with "Choose a piece" in the top bar (`(picker || !layer)` in `pages/Labs.jsx` holds it open today).

**Acceptance:** on Labs and Morph, with the list scrolled to its end, Done is on screen and a swipe down on the handle, the head row and the title row each close the catalog; the same on an empty stage.

### 2.2 — The transport row laid out (P7) — ✅ built 2026-12-17
- One row in a fixed order: Play, the loop chip, Undo, Redo on the left; Roll on the right. Every control 44 high on one baseline, one shape (round), one icon size.
- The gap between them is one value; Roll is the only filled control.

**Acceptance:** every control in the head is 44 by 44 or 44 high, their centres share one y, their icons measure one size, and the gaps between them differ by 1 or less.

## W3 — One control size on the phone (P5, P6, P10, P4)

### 3.1 — One size table for the rail and its windows (P5, P6) — ✅ built 2026-12-17
- Cause of the boxes: the theme's slider field (`--kol-slider-field`, `kol-components-atoms.css:458`) painted over the phone's 44 high touch area. On the phone the field is clear and the 44 stays as touch area only.
- Cause of the mismatch: KOL's parts take their phone height but keep desk insides (a 22 high value box, 12 chevrons, 13 type in buttons), beside fxr's own 44 round buttons.
- One table, as variables in `phone.css`: a control 44 high, a list row 48, type 16, a small label 14, icon 20, chevron 16 centred, one radius for fields and one (full) for buttons. Export and Roll take the same shape.
- fxr's own phone parts (`Tap`, the loop chip, Roll, the catalog's rows) read the table too, and their `!` size overrides go.

**Acceptance:** a script over the rail on Labs and Morph at 390 reads every button, field and dropdown at 44, every list row at 48, type in {14, 16}, icons at 20, chevrons at 16 within 1 px of their control's centre line, radii in two values, and every slider's ground clear; no `!` size override is left in `src/editor/phone/`.

### 3.2 — Step through a dropdown without opening it (P10) — ✅ built 2026-12-17
- Every dropdown in the rail gets a pair of chevrons (previous, next) beside it that move to the next option and wrap.
- The dropdown still opens a menu on a tap.

**Acceptance:** on a dropdown with three or more options, a tap on next changes the value to the following option and the picture redraws; the pair sits on the dropdown's centre line.

### 3.3 — Fine control on a slider (P6) (mine) — ✅ built 2026-12-17
- Sliding the finger up off the track while dragging slows the value (half at 40 px, a tenth at 120 px), with the speed shown beside it. The browser's own range input cannot do this, so the drag is fxr's on the phone.
- The value is already a field that takes typing; it gets the number keyboard.

**Acceptance:** with the finger 120 px above the track, moving it the track's width moves the value a tenth of the range (±2 %); the value's field has `inputmode="decimal"`.

### 3.4 — Desk-only windows are not offered on the phone (P4) — ✅ built 2026-12-17
- Color Modes is not offered under 768: its triangle button in the rail (`labs/Generative.jsx:210`) and its catalog row (`labs/catalog.js`) are left out. The palette dropdown and Roll beside it stay.
- Every other window a phone can open is opened once at 390; one that does not fit is left out the same way.
- A list of what is left out is kept in `docs/documentation/17-phone/`, so the gap is known.

**Acceptance:** under 768 nothing in the rail, the catalog, More or search opens Color Modes; every window still offered is whole at 390; the doc lists every window left out.

## W4 — Labs and the Randomiser are one place (P9) — the idea ruled yes 2026-12-17

### 4.1 — The Randomiser is a tab in Labs' rail — ✅ built 2026-12-17
- Cause: the Randomiser's only doors are a row at the foot of the catalog and one in More, and it is a separate screen with its own stage, its own panel (KOL's `RailRandomiser`) and no saved draft, so a switch between the two would lose the piece and its settings.
- On a phone Labs' tabs become Generate, Style, Animation and Randomiser. The fourth holds the rolls as large buttons: everything, the preset, and each group of settings. Same stage, same piece, one tap each way.
- It sits in the tabs because the top bar and the head row are full at 390: a fifth control would cut "Obstacle flow" short.
- On a phone the Randomiser's address and its row in More open Labs on that tab, and the catalog's row goes. The desk's Randomiser is untouched.
- He ruled the idea yes as a switch between two screens; his go on the plan (2026-12-17) took it as one screen.

**Acceptance:** from Generate one tap shows the rolls and one tap returns, with the piece's settings equal before and after; every roll the Randomiser's panel offers for a loop is in the tab; the Randomiser's address on a phone opens Labs on that tab.

## W5 — The component review (P12)

What a read of `src/editor/phone/`, `labs/Stage.jsx`, `labs/Params.jsx` and `pages/Labs.jsx` found. Each item is a defect in fxr's phone parts, fixed here.

### 5.1 — One phone test, read live — ✅ built 2026-12-17
- `pages/Labs.jsx:88` freezes `isPhone` when the screen opens, beside the live `usePhone()`, so after a rotate or a resize the catalog follows the old answer. `pages/Morph.jsx:152` reads its timeline's start the same way. Both read `usePhone()`.

**Acceptance:** neither file calls `matchMedia`; a window taken under 768 and back shows the phone layout with its catalog on an empty stage, and the desk layout without it.

### 5.2 — Sizes from one place — DROPPED: the same cause as 3.1, folded into it

### 5.3 — Roll's press is safe — ✅ built 2026-12-17
- `RollTap` rolls on `pointerup` even when the finger slid off the button, and the long press gives no sign it is coming. A roll fires only when the finger lifts on the button; a hold shows a fill that grows over the 450 ms.

**Acceptance:** a press that ends 40 px outside Roll rolls nothing; at 225 ms into a hold the fill is half drawn.

### 5.4 — The status bar's watcher sleeps — DROPPED: it watches `<html>` alone, and a slider drag writes nothing there

## W6 — Keeping what you make (P12)

### 6.1 — The last rolls as a strip (mine)
- Every Roll keeps the state it replaced; a row under the tabs (at half and whole) shows the last 8 as small stills, tap to go back to one. Undo stays for single steps.

**Acceptance:** after 10 rolls the strip holds 8 thumbnails; a tap on the third restores that roll's settings exactly (a deep equal on the layer's params).

### 6.2 — Keep a setting out of Roll (mine)
- A long press on a setting's label pins it: a pin glyph shows and Roll leaves it alone. Kept on the piece, in the file; Roll skips it as it skips the schema's `noRandom` settings.

**Acceptance:** with Line count pinned at 56, 20 rolls leave it at 56.

### 6.3 — Export goes straight to the phone's share sheet (mine)
- A PNG ends in `navigator.share({ files })` (Save to Photos, AirDrop, Messages) where the browser can share files; elsewhere the download as now.
- Video needs MP4 (H.264) first: the browser's export writes WebM only (`shell/export/render.js`, `webmSink`), which Photos does not take. MP4 joins the formats and is the phone's default.
- The share sheet opens only on a tap, and a render outlasts the tap on Export, so a finished render shows a Share button.

**Acceptance:** under a stub where `navigator.canShare({ files })` is true, a tap on Share calls `navigator.share` with one PNG or one MP4 and downloads nothing; a 4 s loop exported as MP4 plays and runs 4 s ±0.1 s; the MP4 saves to Photos on his iPhone.

## W7 — The phone as an instrument (P12)

### 7.1 — Pause when not seen (mine) — DROPPED: the browser already stops drawing a hidden page, and nobody has measured the rail drag as slow

### 7.2 — Keep the screen awake while playing (mine)
- While a piece plays, a Wake Lock holds the screen on; it lets go on pause or when the page hides.

**Acceptance:** `navigator.wakeLock.request('screen')` is called on Play and the sentinel released on Pause.

### 7.3 — Tilt as a source (mine, P14) — behind a setting, off
- Tilt X and Tilt Y join the bind sources (`params/sources.js`, `registerSource`), listed only on a phone with the Tilt switch on (8.0). 0 is -30°, 1 is +30°, measured from how the phone was held when the switch went on.
- iOS gives motion only after a yes to its own question, asked from a tap: the switch is that tap. A no puts the switch back off.
- A file bound to Tilt opens anywhere: with no tilt the source rests at the middle.

**Acceptance:** with Tilt X bound to Radius, an emulated turn from -30° to +30° moves Radius from its low to its high end; with the switch off no sensor listener is attached and the sources are not listed; on a desk the bound file draws Radius at its middle.

### 7.4 — Landscape (mine, P14) — no setting, it follows the phone
- Turned sideways, the rail stands on the right edge and its three rests become widths; the picture takes the left. The top bar's controls sit over the picture.
- A phone on its side is wider than 768, so the phone test (`usePhone`) also takes a touch window under 500 high; every reader of it follows.

**Acceptance:** under touch emulation at 844 by 390 the rail is on the right, 40 % wide at half, and the whole picture is drawn left of it at its ratio; turning back gives the portrait layout with the same piece and the same rest; a 1024 by 768 tablet keeps the desk layout.

## W8 — More suggestions (P13, mine; ruled yes by P14)

### 8.0 — A Phone section in Settings (P14)
- One section, drawn in the phone's Settings only, kept with the app's other settings (`lib/appSettings.js`).

| Row | Starts | Turns on |
|---|---|---|
| Tilt | Off | 7.3 |
| Shake to roll | Off | 8.8 |
| Finger taps | On | 8.1 |
| Open where you left | On | 8.7 |

- The rest has no row: it adds something to see, or a gesture that does nothing by accident.

**Acceptance:** the four rows show in Settings at 390 and not on a desk; each keeps its value over a reload; with a row off its gesture does nothing.

### 8.1 — Two-finger tap undoes, three-finger tap redoes
- A quick tap with two fingers on the stage is Undo, three is Redo. The stage already takes two fingers for its pan and zoom, so a tap is told by its time and travel.

**Acceptance:** under touch emulation a two-finger tap (down and up within 250 ms, under 10 px of travel) undoes once, a three-finger tap redoes once, and neither pans or zooms; a two-finger pan never undoes.

### 8.2 — Hold Undo to compare
- A hold on Undo (450 ms, the fill Roll has) shows the state before the last change for as long as it is held; lift returns to now. A tap undoes, as today.

**Acceptance:** during the hold the stage draws the previous history entry; on lift it draws the current one, and the undo and redo counts are unchanged.

### 8.3 — The catalog shows the pieces, not only their names
- Each row that opens a piece carries a small still of it at its defaults, drawn when the row comes into view and kept for the session. Effects show the effect on the sample picture.
- Starred and Recent (the last 8 presets opened) stand above the sections when they have rows. A search field in the head finds families and presets by name.
- Drawing is the risk: a still is drawn one at a time, never while the list is scrolling.

**Acceptance:** every row that opens a piece has an image 40 high within 2 s of showing; a scroll of the longest section keeps every frame under 50 ms; Starred and Recent are first when they have rows; typing "flow" leaves only rows whose name or family contains it.

### 8.4 — Star from the top bar
- A star inside the name's ground stars the preset (KOL's `--kol-status-starred`), feeding 8.3's Starred. Stars are kept on files today (`files/places.js`), so presets get a list of their own in the app's settings.

**Acceptance:** a tap on the star adds the preset to Starred and fills the glyph, a second removes it, both hold over a reload; at 375 wide the name keeps at least 80 px.

### 8.5 — Swipe the name to step presets
- A sideways swipe on the name steps to the previous or next preset; a tap still opens the catalog. The arrows go, and their 88 px go to the name and the star.

**Acceptance:** a 60 px swipe left on the name lands on the preset the next arrow gave, a swipe right on the previous, and neither opens the catalog.

### 8.6 — Record a performance
- A Record button in the rail's head records the stage live, the finger's play included; a second press stops it. It ends on 6.3's Share button.
- The recording is the browser's own (`MediaRecorder`). First step: read which format his iPhone gives, MP4 is expected; if so this does not wait for 6.3's MP4.
- A piece drawn as vectors has no canvas to record, so its frames come from the export's renderer.

**Acceptance:** a 5 s recording of Flow and one of a type piece each give one file of 5 s ±0.2 s at the stage's ratio; a one-finger drag made while recording is seen in it.

### 8.7 — Open where you left
- The home-screen app opens on the screen, piece and rail rest of the last visit. The piece comes back from Labs' own draft (`LABS_DRAFT_KEY`), with no question asked.
- An address with something after it (a file, a preset, an invite) always wins.

**Acceptance:** after closing on Labs with Flow at half, a fresh load of `/` shows Labs, Flow, half, its settings equal; with the switch off it opens Home; `/#/home/designs` opens Designs either way.

### 8.8 — Shake to roll — behind a setting, off
- A shake rolls as the Roll button's tap does. It shares 7.3's question to iOS.

**Acceptance:** with the switch on, two emulated peaks over 15 m/s² within 500 ms roll once, and no second roll comes for 1 s; with it off no sensor listener is attached.

## W9 — His iPhone (P1–P14)

### 9.1 — He uses it from the home-screen app
- Fix what his pictures show; each point above gets a yes or a picture.

**Acceptance:** each of P1–P14 has his yes or a follow-up phase.
