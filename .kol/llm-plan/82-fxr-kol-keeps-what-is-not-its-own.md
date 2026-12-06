# Plan — fxr--kol keeps what is not its own

**Raised:** 2026-12-02, the user, looking through `fxr--kol` (uaSKxmR49yOgWg9c3fTwpi). Points verbatim: *"whats going on wiht the labels? did you just forget to point them correctly? and is every page componetns page? i see no component page title?"*, *"I also see a bunch of irrational variables? where are they coming from? is it anything that wasnt already decided by ds?"*, then on the collections *"clt"*, *"doc"*, *"fxr"*, *"rack"*, *"doc obviously should live in util file right?"*, *"so if you wrap to plan"*.
**Status:** W1, 2.3, 2.4 built; 3.1 built bar three unstyled library texts — 2026-12-02. 2.1 and 2.2 wait on kol-ds-ui's `LibraryKolboxBehindCode` (added to 2026-12-02). Open: those two, and his calls on the audit's remaining errors (W1 results).
**Shape:** W › phase › list.
**Laws carried:** plan 78's laws whole (the kol-figma protocol and its LAW, measured from the code, never by eye; Figma work on kol-figma-agents, the lead briefs; never publish, his click). fxr's line (plan 64, `src/ownership.check.mjs`): a part fxr takes from KOL is an instance or variable from `❖ library--kol-ds-ui`, a doc part from `❖ library--util`, and only what fxr owns lives in `fxr--kol`. One agent in the file at a time. Nothing deleted outright: a local variable or style leaves only once every use is relinked, and nothing in the KOL or util libraries is changed from here (a gap there is a lobby ticket).
**How a phase closes:** measurable acceptance line first; the protocol's `scripts/audit.js` green on every page; a picture of the result in `_local/screenshots/`, looked at by the agent before it reports.

## What there is, read 2026-12-02

| Collection | Holds | Whose |
|---|---|---|
| `ctl` | 14 hardware colours (`hw-cap`, `led-red`, `cable`…) | KOL's: kol-hardware's `--kol-ctl-*` tokens, copied in locally |
| `doc` | `annotation` #9437FF, `section` white 10% | util's: doc colours, copied in locally |
| `fxr` | 4 accent colours (Figma's blue, the selected tile) and `account/picture`, Dark and Light | fxr's own, from `src/editor/kolbox.css` |
| `rack` | `pad-end`, `head-pad-end`, `row-h` 416 / 138.67, modes 3U and 1U | fxr's own, Monitor's; 138.67 is the code's 416 / 3 (`src/monitor/modules/utility/eurorack.js:13`) |
| Text styles | 30 local `fxr/…` styles (plan 78 closed with 10) | not checked against the library since |

## W1 — The parts pages read as the library's do

### 1.1 — Every label points at what it names — ✅ built 2026-12-02
- On `01　Frame` and `02　Panels`, every component set's doc frame has one util annotation per variant value, over the column or row it names, placed as `❖ library--kol-ds-ui` places them. The tab set's lone `state` pill on the set's edge is the case he found.
- **Acceptance:** 0 annotations pointing at empty space or sitting on a set's edge; every variant value of every set on both pages labelled once.

### 1.2 — Every page has its title — ✅ built 2026-12-02, as the library does it
- Each parts page, and each screens page, carries the page title the KOL library's pages carry, from `❖ library--util`, with the page's name.
- **Acceptance:** 9 of 9 pages (2 parts, 7 screens) titled as the library's pages are; 0 local copies of a util part.

## W2 — Only fxr's own variables live in fxr--kol

### 2.1 — `doc` from util
- Every use of `doc/annotation` and `doc/section` relinks to util's own doc colours; a colour util lacks is ticketed to util, not kept here. Then the local `doc` collection goes.
- **Acceptance:** 0 nodes bound to the local `doc` collection; the collection removed; 0 doc colours in fxr--kol.

### 2.2 — `ctl` from the KOL library
- Every `ctl/*` use relinks to the library's own hardware colours. Where the library lacks them, a lobby ticket to kol-ds-ui puts them in the library, and the local copy stays only until that lands.
- **Acceptance:** either 0 nodes bound to the local `ctl` collection and the collection removed, or a filed ticket naming each missing token and the local collection marked as waiting on it.

### 2.3 — The rack's 1U is a whole number — ✅ built 2026-12-02
- 1U is 139 in the code (`eurorack.js`) and in `rack/row-h`, so neither side carries 138.67.
- **Acceptance:** `rack/row-h` 1U = 139; the code's 1U row 139 high at `#/monitor`, measured; the rack at 3U unchanged.

### 2.4 — `fxr` holds what fxr owns — ✅ built 2026-12-02
- The `fxr` collection is checked against `src/editor/kolbox.css` and the code that draws the account picture; a value with no source in the code goes.
- **Acceptance:** every `fxr` variable named to its line in the code, both modes matching.

## W3 — Only fxr's own text styles live in fxr--kol

### 3.1 — Each local style earns its place
- Each of the 30 local text styles is checked against the library's: one the library has is relinked to it and the local one goes; one the library lacks stays, named to the code it copies.
- **Acceptance:** 0 local styles that duplicate a library style; every remaining local style named to its line in the code; 0 unstyled text in the file.

## Order
1.1 and 1.2 (running) → 2.1 → 2.2 → 2.3 → 2.4 → 3.1.

## Results — W1, 2026-12-02

- **1.1:** 89 doc frames on `01　Frame` (17) and `02　Panels` (72), 36 sets, laid out as the KOL library's Atoms pages (`1531:3056`, `1570:11143`): one util Annotation per value, columns above pointing down, rows to the left ending on the set's edge; a set of three properties puts its two-value one on the rows. Single components carry no label, as in the library. 121 labels, 0 overlapping, 0 spilling. Tab set: `rest`, `hover`, `lit` over the columns, `home: false`, `home: true` on the rows (`_local/tmp/045-working-pictures/015-plan78-tabs-labels.png`).
- **1.2:** the library has no page-level title and util has no title part; it names the page in each doc frame's Header breadcrumb ("Atoms / Button"). Ours read "fxr / Parts / Frame"; all 89 now read "<page> / <component>" ("Frame / FileTab"). The library has no screens pages, so `2:7` to `2:13` are as they were.
- **Audit, not 0, for his call:** 0 errors in doc frames. Inside masters: AppFloatNav's 8 variants each hold one ToolRail (LAW 15's allowed case; the audit only exempts RailFloat and FloatModule); RailSwitcher `Spaces` and Table `Rows` at gap 0, as the code has them; TreeRow's active fill is `kolbox/field`, as the code, where LAW 16 asks `fg/12`. AppFloatNav bar's clip turned on (02 Panels at 3 errors). The audit script crashes on a master from a library; it was run from a patched copy.

## Results — W2 and W3

- **2.1, blocked on util:** util has `doc/annotation` (#9437FF) and `doc/section` (white 10%) with our values, but its `doc` collection is hidden from publishing, so neither can be linked. Util ticket: publish (unhide) the doc collection. The local `doc` stays, each variable described as waiting on it; nothing removed.
- **2.2, waiting on a kol-ds-ui ticket:** `ctl/ab-white` relinked to the library's `color/ab-white` and removed. The library has none of the 13 others, so they stay local, each described as waiting (values from kol-theme `kol-components-controls.css`): `hw-cap` ab-black 90%, `hw-well` ab-black 95%, `hw-shade` ab-black 40%, `hw-cap-edge` ab-white 16%, `hw-on-cap` ab-white 72%, `hw-case` #141414, `cable` #f59e0b, `led-red` #e74c3c, `led-green` #2ecc71, `led-yellow` #f1c40f, `led-blue` #3b82f6, `signal-input` #4ade80, `cv-attenuate` #497DA2 (all `--kol-ctl-*`). `--kol-ctl-hw-rail` is a gradient Figma does not carry.
- **2.3:** `rack/row-h` 1U = 139, 3U = 416. `RackRow` masters and the 04 Monitor rack lay out with no child overflow. Live `#/monitor` measured: 24 rows at 139, 29 at 416.
- **2.4:** all 5 `fxr` variables named to `src/editor/kolbox.css:273-284` and `src/editor/nav/AccountMenu.jsx:17`, both modes matching.
- **3.1, not closed:** relinked to the library and removed: `fxr/ui` (to `ui/T7`), `fxr/mobile/callout-semibold`, `fxr/mobile/footnote-semibold`, `fxr/mobile/empty-compact`, `fxr/write-row`, `fxr/write-caption`. 27 kept (24 originals plus `fxr/value`, `fxr/carousel-title`, `fxr/crumb` for text that was unstyled), each described with its code line; `fxr/rack/helper-8` equals only the library's retired `_old/mono/utility/8`, so it stays. Open: unstyled text inside library masters, KOL `Avatar` label (ticket kol-ds-ui) and util `Cover` text (ticket util). The 0.6 and 0.8 scaled carousel cards report no style although their source text is styled; that is how Figma reports scaled instances. Several kept Write and rack styles (`write-ruler`, `write-source`, `write-page`, `write-sample`, `helper-6*`, `mono-9`, `helper-8-loose`, `help`, `ui-strong`, `mono-medium`) still name the drawing, not a code line; no code line was found for them.
- **Audit**, every page, from a patched copy in the scratchpad (the original crashes on library masters; Parts pages counted as master pages): 0 unstyled text and 0 raw colours outside instances. Errors, all from before W2: AppFloatNav's 8 variants each wrap one ToolRail, RailSwitcher `Spaces` and Table `Rows` at gap 0, TreeRow active filled `kolbox/field`, as W1 reported, and `_WindowVersions` in `_trash` wraps a ModalShell.
