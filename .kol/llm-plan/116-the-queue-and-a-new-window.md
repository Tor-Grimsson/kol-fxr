# Plan 116 — The queue, and a New window with presets

**Raised:** 2026-12-21, his look at New LYR. Points verbatim: "why does LYR demand file name? before work? its rude", "even so it shouldnt ask for a size", "should we not rather have a modal with presets for our features?"; Affinity pictures in the conversation.
**Status:** closed 2026-12-21. kol-component 0.462.0 carries `WindowNew`; fxr is off the link. Open: 1.4 parked.
**Shape:** W › phase › list.
**Laws carried:** the DS owns every part fxr draws (ARCHITECTURE §2): the window is a KOL part, built in kol-ds-ui. Never delete. His copy verbatim.
**How a phase closes:** on its measurable acceptance line. One browser look when the plan closes, light and dark.

## W1 — The queue

### 1.1 — Close MenuPartsAndPickers-fxr — ✅ built 2026-12-21
- Already met in code: `src/editor/controls.jsx` imports `MenuDropdown`, and fills open KOL's `PopoverPaint`, which is PickerFill; canvas handles are `ObjectControlGradient` (plan 115).
- Left: read the dev console, then close the ticket.
- Acceptance: 0 `Dropdown` warnings across Home, Editor, Labs, Tuner, Type, Monitor.

### 1.2 — kol-folio 0.18.1 — ✅ built 2026-12-21
- Bump exact. Acceptance: `pnpm outdated` lists no `@kolkrabbi/*`.

### 1.3 — Home's view switch (BrowseControlsViewIcons) — ✅ built 2026-12-21
- The bump is done; the look rides the closing look. Acceptance: the switch is the joined icon pair in light and dark.

### 1.4 — Figma remainders — PARKED: Figma work, its own run on his word
- The TreeRow rule the receipt names (`kolbox.css:553`) is gone; the file is 434 lines. What is left is the 8 drawing fixes and the checker, for kol-figma-agent.

## W2 — New without a demand

### 2.1 — New LYR opens straight away — ✅ built 2026-12-21
- `createLyr` in `src/editor/pages/Home.jsx` drops the prompt: the newest LYR file's size (trashed ones not counted), 1080 × 1080 the first time. Size changes after that in File › Document size, as now.
- Acceptance: New LYR to an open Editor with 0 dialogs.

### 2.2 — KOL's `WindowNew`, in kol-ds-ui — ✅ built 2026-12-21, kol-component 0.462.0
- Affinity's shape on KOL parts, a sibling of `WindowNewSlide`: search, preset tiles in groups, a detail column (width, height, orientation, transparent ground), Save to My presets, Create.
- Pixels only for now; units and DPI wait for print export.
- Enter or a double-click creates; Escape closes. Ticket to kol-ds-ui, built through the link.
- Acceptance: fxr imports `WindowNew` from published kol-component.

### 2.3 — fxr's presets and the door — ✅ built 2026-12-21
- Groups: Social, Screen, Print (A3, A4, A5), Video, My presets; My presets under one key, added to the storage map doc.
- Opens from the plus beside Drafts and Cmd+N, kinds down the left (Design, LYR, Labs). FX is left out: its size follows its source. The Create menu's rows keep opening straight away.
- Acceptance: a saved preset is listed after a reload; a Design or LYR file's size equals the size shown; a Labs file opens at the shown aspect.
- Review 2026-12-21 (four findings, fixed): Labs lists its aspects only; ⌘N is the Mac app's, guarded against fields and open windows; trashed LYR files do not set the next size; Transparent on Labs is ticket WindowNewPerKind.

### 2.4 — Docs — ✅ built 2026-12-21
- Home, LYR and the storage map. Acceptance: `pnpm docs:check` ok.
