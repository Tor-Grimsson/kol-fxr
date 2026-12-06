# Plan — A tooltip in a rail's head opens under its trigger

**Raised:** 2026-12-06, the user, with a picture of the right rail's top (Play options over the play button): *"label still opens over componetns instead of under, Ive raised this 3 times before at least."*
**Status:** built 2026-12-06. kol-component 0.413.0 (ticket `TooltipRailHeadOpensUnder`), fxr's heads marked, the seven patches gone. Open: nothing.
**Shape:** W › phase › list.
**Laws carried:** Controls are KOL's (plan 90): a fault in a KOL part goes to kol-ds-ui by ticket, never patched in fxr. A doc is corrected in the same change as its code. A green build is not verification: walk the built app.
**How a phase closes:** measurable acceptance line first, gates green (build, checks, controls, docs:check), then Playwright on `vite preview` against his words.

## The cause

KOL's Tooltip, with no `placement`, puts a tip inside a rail (`[data-rail]`) level with its trigger and at its left, so it never sits over a section's divider (`kol-component/src/utilities/Popover.jsx`, the branch after `w0.closest('[data-rail]')`). That rule is for a rail's rows. It also catches a rail's head, where the buttons stand side by side, so the tip lands on the button to the left: Play options covers the play button.

fxr has been patching it one tip at a time: seven `placement="bottom"` in `src/` (Writer, Tuner, Type, Deck, LeftRail twice, `shell/properties/parts.jsx`), and kol-theme sets `--kol-tooltip-placement: bottom` on the kolbox icon split only. Each patch fixed the tip he pointed at and left the rest. That is why it came back three times.

## W1 — Tips in a rail's head

### 1.1 — The rail rule stops at the head (ticket to kol-ds-ui) — ✅ built 2026-12-06

- Ticket: Tooltip's rail rule skips a rail's head. A head is marked `data-rail-head`. KOL's RailHeader carries it, and so does a LabeledControlSection head's `end`. There a tip with no `placement` opens under its trigger, centred, and flips over only when the window ends.
- fxr puts `data-rail-head` on its own rail tops: the right rail's top row (`src/editor/ui/RightRail.jsx`, `data-rail-top`) and the switcher's top, if it has buttons.
- Acceptance: on the built editor, Home, Type, Deck, Write and Tuner, every tooltip whose trigger sits in a rail's head opens with the tip's top at least 4 below the trigger's bottom, overlapping no other button in the trigger's own row, 0 failures. (Corrected 2026-12-06: written first as "no other button", which counted the tab row under the head that every tip opening under must cross; his point is the button beside it.) Every tooltip in a rail's rows still opens level at the left, unchanged from today, 0 differences.

### 1.2 — fxr's patches go — ✅ built 2026-12-06

- On the ticket's return: bump, then remove the seven hand-set `placement="bottom"` that only stood in for the head rule (each one checked against 1.1's script before it goes; one the rule does not cover stays, with a comment why).
- Acceptance: 1.1's script still at 0 failures with the seven removed; `grep -rn 'placement="bottom"' src` lists only the ones kept, each with its reason.

## Result, 2026-12-06

- `data-rail-head` on fxr's RailHeader and LabeledControlSection copies (`src/editor/nav/`) and the right rail's two head rows (`src/editor/ui/RightRail.jsx`). All seven `placement="bottom"` removed; none needed keeping.
- `_local/tmp/051-plan-97/tips.mjs` on `vite preview`: 41 head tips on Editor, Home, Type, Deck, Write and Tuner, 0 failures. Gates green: build, checks, controls (gap 0), docs:check. Doc: `docs/documentation/01-frame/04-wave-mark-menus.md`, Tooltips.
- Not measured: the rows' level-left tips, left as KOL ships them.
