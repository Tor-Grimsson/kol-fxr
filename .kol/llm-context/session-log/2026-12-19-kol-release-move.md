# Session: fxr moved to the 2026-12-19 KOL release

**Date:** 2026-12-19
**Agent:** Grim (Claude Opus 5.5)
**Summary:** KolRelease1217-fxr closed: fxr is on kol-component 0.458.0, kol-shell 0.175.0, kol-theme 0.298.0 and kol-hardware 0.13.7; two tickets filed back to KOL and both returned the same day.

## Changes Made

### Files Modified
- `package.json` — kol-theme 0.298.0, kol-component 0.458.0, kol-framework 0.90.0, kol-shell 0.175.0, kol-hardware 0.13.7, kol-icons 0.83.0, kol-folio 0.15.0, kol-brand 0.4.0.
- 22 files under `src/` — KOL controls' `size="sm"` is `"xs"` (FieldPair, Input, Button, Dropdown, Stepper, SearchInput); RailHeader and the panel Knob keep `sm`.
- `src/editor/params/controlSize.js` — the rail's size defaults to `xs`; `stripClamp` reads `xs`.
- Buttons in 22 files — `tone` is `variant` (primary to secondary, inverted to primary, the old page-ground secondary to ghost); `src/editor/app/LabsStartPicker.jsx` Row takes `variant`.
- `src/typelab/LayersPanel.jsx` — the eye is Toggle (was IconToggle); `src/editor/controls.jsx` drops the unused ViewToggle wrapper; `src/editor/kolbox.css` sources Toggle.
- `src/tooltips.check.mjs`, `scripts/controls.audit.mjs` — name Toggle and ToggleGroup.
- `lobby/` — KolRelease1217-fxr to `done/`; receipts HardwareButtonTone and BrowseViewSwitchLook filed and closed.

### Features Added/Removed
- Home's grid and list switch is KOL's joined icon group (ToggleGroup `icons`, via BrowseControls), as the user asked.

## Current State

### Working
- All 55 checks and the docs check green. Home, Editor, Labs, Type, Tuner, Monitor, Morph and Randomiser looked at in light and dark (`_local/tmp/064-kol-release-move/`); no KOL warnings in the console. Switch picture: `_local/screenshots/112-browse-view-switch-after.png`.

### Known Issues
- The eleven tickets from plans 105 and 106 are now in the packages, but their checks in the app were not run.

## Next Steps
1. Check 106's 3.2 and 6.1 and 105's 2.7 and 4.3 in the app, then close those receipts.
2. Swap fxr's own phone parts for KOL's (105 W8), which unparks the Tuner on a phone (W6); then his iPhone check and plan 103's W6 and 7.2.
