# Plan 117 — What the KOL library has for fxr's screens

**Raised:** 2026-12-21, his words: "you wouldnt build anything almost in figma, you would just gather componets? and it would be helpful for you to collect what you need, what you have and dont have, then ask for those things".
**Status:** BUILT 2026-12-21 (1.1 to 3.1): 18 screens read, 98 parts (42 have, 22 missing a variant, 34 don't have), ticket `FigmaLibraryForFxrScreens` filed to kol-ds-ui. 3.2 parked.
**Shape:** W › phase › list.
**Laws carried:** the code is the truth and Figma follows it (plan 92). The KOL library (n48kE2bJtrFjl7wxst30xH) is read, never written, from here. Nothing is built in Figma in this plan. Never delete.
**How a phase closes:** on its measurable acceptance line. No browser look: the result is a list and a ticket.

## W1 — What each screen needs

### 1.1 — The parts of every screen, from the running app — ✅ built 2026-12-21
- Screens: the 12 in `spaces.js`, plus LYR, Settings and the New window.
- Plan 96's `bill.mjs`, pointed at today's screens: every KOL part React draws, with the props it is given, so variants and sizes are read, not guessed.
- What fxr's engines draw (canvases, the generative stage, covers) is marked "picture": a flat image in Figma, never a component.
- Acceptance: 15 lists; every row is a KOL part with its props and a count, or "picture".

## W2 — Have and don't have

### 2.1 — Read the library once — ✅ built 2026-12-21
- kol-figma-agent, read only, in the background: each component set's name, variants and properties, to one JSON file.
- Acceptance: the JSON's set count equals the library's published component count.

### 2.2 — Match — ✅ built 2026-12-21
- Each row gets one of three marks: have, have but missing the variant or prop the code uses, don't have.
- Acceptance: 0 rows unmarked, in `_local/tmp/NNN-plan-117/have-and-need.md`, grouped by screen with one total at the top.

## W3 — Ask for it

### 3.1 — One ticket to kol-ds-ui — ✅ built 2026-12-21
- Only the two missing marks, most-used first, each with its screens, its count and the props the code passes.
- Acceptance: the ticket in kol-ds-ui's inbox, a row in both ledgers, a receipt here.

### 3.2 — Build the screens in Figma — PARKED: a later plan, on his word, once the ticket returns
